import Phaser from "phaser";
import { createTextures, Tex, TILE, VIEW_H, VIEW_W } from "../assets/textures";
import { dispatch, RUN_KEY, startRun } from "../run/runRegistry";

const STREET_TILES_W = 120; // 1920 px, six screens wide
const STREET_TILES_H = Math.ceil(VIEW_H / TILE); // 12 rows; the lowest row sits partly below the 180 px view

const GRAVITY = 700;
const WALK_SPEED = 90;
const JUMP_SPEED = 280;
const JUMP_CUT_SPEED = 90; // releasing jump early caps the rise here: tap = short hop

// shortcut: placeholder ground with a few steps to test jumping; ticket #4 replaces it with the real Street zone layout.
function streetTiles(): number[][] {
  const rows = Array.from({ length: STREET_TILES_H }, () => Array<number>(STREET_TILES_W).fill(-1));
  const ground = STREET_TILES_H - 2;
  rows[ground].fill(0);
  rows[ground + 1].fill(0);
  for (const [x, h] of [[14, 1], [22, 2], [23, 2], [40, 1], [41, 2], [42, 3], [70, 2], [90, 1]])
    for (let y = ground - h; y < ground; y++) rows[y][x] = 0;
  return rows;
}

// shortcut: Kibble in a few rows along the placeholder ground; ticket #4 places it with the real layout.
// Each spot sits above the highest solid tile in its column, so none ends up inside a step.
function kibbleSpots(tiles: number[][]): [number, number][] {
  const spots: [number, number][] = [];
  for (let x = 80; x < STREET_TILES_W * TILE - 40; x += 24) {
    // A Kibble is 6 px wide, so check both columns its edges fall in.
    const cols = [Math.floor((x - 3) / TILE), Math.floor((x + 2) / TILE)];
    const top = tiles.findIndex((row) => cols.some((c) => row[c] !== -1)) * TILE;
    spots.push([x, top - (x % 96 === 8 ? 40 : 8)]);
  }
  return spots;
}

// "walk" rather than "run": Run is the glossary term for a play-through.
const Anim = { idle: "cat-idle", walk: "cat-walk", jump: "cat-jump-anim" } as const;

export class StreetScene extends Phaser.Scene {
  private cat!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private keys!: {
    left: Phaser.Input.Keyboard.Key[];
    right: Phaser.Input.Keyboard.Key[];
    jump: Phaser.Input.Keyboard.Key[];
  };
  private lastX = 0;
  private jumping = false; // only a jump's rise is cut on release, not other upward pushes
  private far!: Phaser.GameObjects.TileSprite;
  private near!: Phaser.GameObjects.TileSprite;

  constructor() {
    super("street");
  }

  create(): void {
    createTextures(this);
    this.createAnimations();

    const worldW = STREET_TILES_W * TILE;
    this.physics.world.setBounds(0, 0, worldW, VIEW_H + TILE * 4);
    this.cameras.main.setBounds(0, 0, worldW, VIEW_H).setRoundPixels(true);

    this.add.image(250, 34, Tex.moon).setScrollFactor(0.05);
    this.far = this.add.tileSprite(0, VIEW_H - 120, VIEW_W, 120, Tex.skylineFar).setOrigin(0).setScrollFactor(0);
    this.near = this.add.tileSprite(0, VIEW_H - 100 - TILE, VIEW_W, 100, Tex.skylineNear).setOrigin(0).setScrollFactor(0);

    const tileData = streetTiles();
    const map = this.make.tilemap({ data: tileData, tileWidth: TILE, tileHeight: TILE });
    const tiles = map.addTilesetImage(Tex.ground);
    if (!tiles) throw new Error("street: ground tileset missing");
    const layer = map.createLayer(0, tiles);
    if (!layer) throw new Error("street: ground layer missing");
    layer.setCollisionByExclusion([-1]);

    this.cat = this.physics.add.sprite(40, VIEW_H - TILE * 3, Tex.catIdle[0]);
    this.cat.body.setGravityY(GRAVITY).setSize(10, 13).setOffset(3, 3); // centred and covers the head, so flipping keeps the hitbox under the drawn cat
    this.cat.setCollideWorldBounds(true);
    this.physics.add.collider(this.cat, layer);
    this.cameras.main.startFollow(this.cat, true, 0.12, 0.12);

    const kibble = this.physics.add.staticGroup();
    for (const [x, y] of kibbleSpots(tileData)) kibble.create(x, y, Tex.kibble);
    this.physics.add.overlap(this.cat, kibble, (_cat, k) => {
      (k as Phaser.Physics.Arcade.Sprite).disableBody(true, true);
      dispatch(this, { type: "kibbleCollected" });
    });

    // shortcut: the Run starts with the first Street zone; ticket #7 moves it to the title screen.
    if (!this.registry.has(RUN_KEY)) startRun(this);
    if (!this.scene.isActive("hud")) this.scene.launch("hud");

    const kb = this.input.keyboard;
    if (!kb) throw new Error("street: keyboard input unavailable");
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      left: [kb.addKey(K.LEFT), kb.addKey(K.A)],
      right: [kb.addKey(K.RIGHT), kb.addKey(K.D)],
      jump: [kb.addKey(K.SPACE)],
    };
  }

  update(): void {
    const down = (ks: Phaser.Input.Keyboard.Key[]) => ks.some((k) => k.isDown);
    const body = this.cat.body;
    const onGround = body.blocked.down;

    const dir = (down(this.keys.right) ? 1 : 0) - (down(this.keys.left) ? 1 : 0);
    body.setVelocityX(dir * WALK_SPEED);
    if (dir !== 0) this.cat.setFlipX(dir < 0);

    // Read the press every frame so a press made midair is consumed, not replayed on landing.
    const jumpPressed = this.keys.jump.some((k) => Phaser.Input.Keyboard.JustDown(k));
    if (onGround) this.jumping = false;
    if (onGround && jumpPressed) {
      body.setVelocityY(-JUMP_SPEED);
      this.jumping = true;
    }
    if (this.jumping && !down(this.keys.jump) && body.velocity.y < -JUMP_CUT_SPEED) body.setVelocityY(-JUMP_CUT_SPEED);

    if (!onGround) this.cat.anims.play(Anim.jump, true);
    else {
      // blocked.* is already reset when update() runs, so no movement since last frame means the Cat is pushing a wall.
      const pushingWall = dir !== 0 && this.cat.x === this.lastX;
      this.cat.anims.play(dir === 0 || pushingWall ? Anim.idle : Anim.walk, true);
    }

    this.lastX = this.cat.x;
    const scrollX = this.cameras.main.scrollX;
    this.far.tilePositionX = scrollX * 0.2;
    this.near.tilePositionX = scrollX * 0.5;
  }

  private createAnimations(): void {
    if (this.anims.exists(Anim.idle)) return;
    this.anims.create({ key: Anim.idle, frames: Tex.catIdle.map((key) => ({ key })), frameRate: 2, repeat: -1 });
    this.anims.create({ key: Anim.walk, frames: Tex.catWalk.map((key) => ({ key })), frameRate: 12, repeat: -1 });
    this.anims.create({ key: Anim.jump, frames: [{ key: Tex.catJump }] });
  }
}
