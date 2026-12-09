import Phaser from "phaser";
import { createTextures, Tex } from "../assets/textures";
import { currentRun, dispatch, RUN_KEY, startRun } from "../run/runRegistry";
import { TILE, VIEW_H, VIEW_W } from "../view";
import { kibbleSpots, STREET_TILES_W, streetLayout } from "./streetLayout";
import { CLIMBABLE_TILES, StreetTile } from "./streetTiles";

const GRAVITY = 700;
const WALK_SPEED = 90;
const JUMP_SPEED = 280;
const JUMP_CUT_SPEED = 90; // releasing jump early caps the rise here: tap = short hop
const CLIMB_SPEED = 60;
const WALL_JUMP_PUSH = 110; // sideways speed away from the wall
const WALL_JUMP_LOCK_MS = 180; // input cannot cancel the push right after leaving a wall
const LEDGE_HOP_SPEED = 170; // small hop that lifts the Cat over the top edge of a wall

// "walk" rather than "run": Run is the glossary term for a play-through.
const Anim = { idle: "cat-idle", walk: "cat-walk", jump: "cat-jump-anim", climb: "cat-climb" } as const;

type Keys = Record<"left" | "right" | "up" | "down" | "jump", Phaser.Input.Keyboard.Key[]>;

// What the player is doing this physics step.
type Input = { dir: number; vertical: number; jumpPressed: boolean; jumpHeld: boolean; onGround: boolean; time: number };

export class StreetScene extends Phaser.Scene {
  private cat!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private map!: Phaser.Tilemaps.Tilemap;
  private keys!: Keys;
  private physicsTimeMs = 0; // advanced once per physics step
  private jumping = false; // only a jump's rise is cut on release, not other upward pushes
  private climbSide: -1 | 0 | 1 = 0; // side of the wall the Cat holds: -1 left, 1 right, 0 not climbing
  private steerLockUntil = 0;
  private lockedVx = 0; // sideways speed held while steering is locked
  private far!: Phaser.GameObjects.TileSprite;
  private near!: Phaser.GameObjects.TileSprite;

  constructor() {
    super("street");
  }

  create(): void {
    // A restarted scene reuses this object, so per-play state is reset here, not in field initialisers.
    this.physicsTimeMs = 0;
    this.jumping = false;
    this.climbSide = 0;
    this.steerLockUntil = 0;
    this.lockedVx = 0;
    createTextures(this);
    this.createAnimations();
    const street = streetLayout();

    const worldW = STREET_TILES_W * TILE;
    this.physics.world.setBounds(0, 0, worldW, VIEW_H + TILE * 4);
    this.cameras.main.setBounds(0, 0, worldW, VIEW_H).setRoundPixels(true);

    this.add.image(250, 34, Tex.moon).setScrollFactor(0.05);
    this.far = this.add.tileSprite(0, VIEW_H - 120, VIEW_W, 120, Tex.skylineFar).setOrigin(0).setScrollFactor(0);
    this.near = this.add.tileSprite(0, VIEW_H - 100 - TILE, VIEW_W, 100, Tex.skylineNear).setOrigin(0).setScrollFactor(0);

    const map = this.make.tilemap({ data: street.tiles, tileWidth: TILE, tileHeight: TILE });
    const tileset = map.addTilesetImage(Tex.streetTiles);
    if (!tileset) throw new Error("street: tileset missing");
    const layer = map.createLayer(0, tileset);
    if (!layer) throw new Error("street: tile layer missing");
    layer.setCollisionByExclusion([StreetTile.empty]);
    this.map = map;

    const goal = this.physics.add.staticImage(street.goal.x, street.goal.y, Tex.goal);

    this.cat = this.physics.add.sprite(street.spawn.x, street.spawn.y, Tex.catIdle[0]);
    this.cat.body.setGravityY(GRAVITY).setSize(10, 13).setOffset(3, 3); // centred and covers the head, so flipping keeps the hitbox under the drawn cat
    this.cat.setCollideWorldBounds(true);
    this.physics.add.collider(this.cat, layer);
    this.cameras.main.startFollow(this.cat, true, 0.12, 0.12);

    const kibble = this.physics.add.staticGroup();
    for (const [x, y] of kibbleSpots(street.tiles)) kibble.create(x, y, Tex.kibble);
    this.physics.add.overlap(this.cat, kibble, (_cat, k) => {
      (k as Phaser.Physics.Arcade.Sprite).disableBody(true, true);
      dispatch(this, { type: "kibbleCollected" });
    });
    this.physics.add.overlap(this.cat, goal, () => dispatch(this, { type: "goalReached" }));

    // shortcut: the Run starts with the first Street zone; ticket #7 moves it to the title screen.
    if (!this.registry.has(RUN_KEY)) startRun(this);
    if (!this.scene.isActive("hud")) this.scene.launch("hud");

    const kb = this.input.keyboard;
    if (!kb) throw new Error("street: keyboard input unavailable");
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      left: [kb.addKey(K.LEFT), kb.addKey(K.A)],
      right: [kb.addKey(K.RIGHT), kb.addKey(K.D)],
      up: [kb.addKey(K.UP), kb.addKey(K.W)],
      down: [kb.addKey(K.DOWN), kb.addKey(K.S)],
      jump: [kb.addKey(K.SPACE)],
    };

    // The Cat's logic runs once per physics step, right after collisions (flags can still carry over on multi-step frames, see onGround).
    // Running it from update() instead ties it to the monitor's refresh rate (see #16).
    // The physics plugin drops its world reference on shutdown, so keep our own to unsubscribe.
    const world = this.physics.world;
    const onStep = (delta: number) => this.step(delta);
    world.on(Phaser.Physics.Arcade.Events.WORLD_STEP, onStep);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => world.off(Phaser.Physics.Arcade.Events.WORLD_STEP, onStep));
  }

  update(): void {
    const scrollX = this.cameras.main.scrollX;
    this.far.tilePositionX = scrollX * 0.2;
    this.near.tilePositionX = scrollX * 0.5;
  }

  private step(delta: number): void {
    this.physicsTimeMs += delta * 1000;
    const body = this.cat.body;
    if (currentRun(this).status !== "playing") {
      body.setVelocity(0, 0).setAllowGravity(false);
      this.cat.anims.play(Anim.idle, true);
      return;
    }

    const held = (k: keyof Keys) => this.keys[k].some((key) => key.isDown);
    const input: Input = {
      dir: (held("right") ? 1 : 0) - (held("left") ? 1 : 0),
      vertical: (held("down") ? 1 : 0) - (held("up") ? 1 : 0),
      // Read the press every step so a press made midair is consumed, not replayed on landing.
      jumpPressed: this.keys.jump.some((k) => Phaser.Input.Keyboard.JustDown(k)),
      jumpHeld: held("jump"),
      // Arcade resets blocked.* once per frame, not per step: on a frame with two steps the flag is stale right
      // after a jump, so a body moving up is never on the ground.
      onGround: body.blocked.down && body.velocity.y >= 0,
      time: this.physicsTimeMs,
    };

    if (this.climbSide !== 0) this.climb(input);
    else this.move(input);
  }

  private move({ dir, jumpPressed, jumpHeld, onGround, time }: Input): void {
    const body = this.cat.body;
    // Re-apply the locked push every step: a wall collision zeroes it, and the ledge hop must keep pushing once clear.
    if (time < this.steerLockUntil) body.setVelocityX(this.lockedVx);
    else {
      body.setVelocityX(dir * WALK_SPEED);
      if (dir !== 0) this.cat.setFlipX(dir < 0);
    }

    if (onGround) this.jumping = false;
    if (onGround && jumpPressed) {
      body.setVelocityY(-JUMP_SPEED);
      this.jumping = true;
    }
    if (this.jumping && !jumpHeld && body.velocity.y < -JUMP_CUT_SPEED) body.setVelocityY(-JUMP_CUT_SPEED);

    // Pushing toward a climbable wall while airborne grabs it.
    const side = Math.sign(dir) as -1 | 0 | 1;
    if (!onGround && side !== 0 && this.climbableBeside(side)) {
      this.climbSide = side;
      this.jumping = false;
      body.setAllowGravity(false).setVelocity(0, 0);
      this.cat.setFlipX(side < 0);
      this.cat.anims.play(Anim.climb);
      this.cat.anims.pause();
      return;
    }

    if (!onGround) this.cat.anims.play(Anim.jump, true);
    else {
      const pushingWall = (dir > 0 && body.blocked.right) || (dir < 0 && body.blocked.left);
      this.cat.anims.play(dir === 0 || pushingWall ? Anim.idle : Anim.walk, true);
    }
  }

  private climb({ dir, vertical, jumpPressed, onGround, time }: Input): void {
    const body = this.cat.body;
    const side = this.climbSide as -1 | 1; // climb() only runs while a wall is held

    if (jumpPressed) {
      // Wall jump: push away from the wall and briefly ignore steering back into it.
      this.letGo(-side * WALL_JUMP_PUSH, -JUMP_SPEED, time);
      this.cat.setFlipX(side > 0);
      this.jumping = true;
      return;
    }
    if (dir === -side || (onGround && vertical > 0)) return this.letGo(0, 0, time);
    if (!this.climbableBeside(side)) {
      // Climbed past the top edge: hop up and over onto the roof, even if only Up is held.
      this.letGo(side * WALK_SPEED, -LEDGE_HOP_SPEED, time);
      return;
    }

    body.setVelocity(side * 10, vertical * CLIMB_SPEED); // a slight push keeps the Cat against the wall
    if (vertical !== 0) this.cat.anims.play(Anim.climb, true);
    else this.cat.anims.pause();
  }

  // Leaves the wall with the given velocity; steering stays locked briefly so the push is not cancelled at once.
  private letGo(vx: number, vy: number, time: number): void {
    this.climbSide = 0;
    this.cat.body.setAllowGravity(true).setVelocity(vx, vy);
    if (vx !== 0) {
      this.steerLockUntil = time + WALL_JUMP_LOCK_MS;
      this.lockedVx = vx;
    }
  }

  // A climbable tile right beside the Cat's body, near the top of the body, on the given side.
  private climbableBeside(side: -1 | 1): boolean {
    const body = this.cat.body;
    const x = side > 0 ? body.right + 1 : body.left - 1;
    const tile = this.map.getTileAtWorldXY(x, body.top + 4);
    return tile !== null && CLIMBABLE_TILES.includes(tile.index);
  }

  private createAnimations(): void {
    if (this.anims.exists(Anim.idle)) return;
    this.anims.create({ key: Anim.idle, frames: Tex.catIdle.map((key) => ({ key })), frameRate: 2, repeat: -1 });
    this.anims.create({ key: Anim.walk, frames: Tex.catWalk.map((key) => ({ key })), frameRate: 12, repeat: -1 });
    this.anims.create({ key: Anim.jump, frames: [{ key: Tex.catJump }] });
    this.anims.create({ key: Anim.climb, frames: Tex.catClimb.map((key) => ({ key })), frameRate: 8, repeat: -1 });
  }
}
