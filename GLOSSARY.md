# Cat Bross

A 2D pixel-art platformer played in the browser: a black cat with yellow eyes crosses a city at night under a full moon, over rooftops and through sewers, collecting items level by level.

## Language

**Cat**:
The player character: a black cat with yellow eyes.
_Avoid_: player, hero, kitten

**Level**:
One playable stage, played from left to right, that ends at its **Goal**. It holds one **Street zone** and one or more **Sewer zones**.
_Avoid_: stage, world, map

**Run**:
One play-through from the title screen to game over or level complete. Holds the **Cat**'s **Hearts**, **Lives** and collected items.
_Avoid_: session, save, game state

**Street zone**:
The part of a **Level** above ground: street, sidewalks and rooftops under the full moon.
_Avoid_: overworld, city zone

**Sewer zone**:
A separate underground area of a **Level**, entered and left through **Manholes**. Has **Rats** and **Water**.
_Avoid_: underground, dungeon

**Manhole**:
A cover in the **Street zone** that moves the **Cat** into a **Sewer zone** (or back out) when the player presses down on it.
_Avoid_: pipe, door, entrance

**Water**:
Sewer water that takes a whole **Life** on touch.
_Avoid_: pit, hazard

**Goal**:
The lit window at the end of a **Level**. Reaching it completes the **Level**.
_Avoid_: finish, exit, flag

**Checkpoint**:
A streetlamp halfway through a **Level** that lights up when the **Cat** passes it. After losing a **Life**, the **Cat** restarts there.
_Avoid_: save point

**Heart**:
One unit of health. The **Cat** has 3 per **Life**; each hit takes one.
_Avoid_: HP, health point

**Life**:
One try. The **Cat** starts with 7. Losing all **Hearts** or touching **Water** loses one; losing the last one is game over.
_Avoid_: try, continue

**Kibble**:
The common collectible, a pet-food pellet. Every 100 gives one extra **Life**.
_Avoid_: coin, money, pienso

**Tuna can**:
A collectible that restores one **Heart**.
_Avoid_: health pack, sardine can

**Yarn ball**:
The rare collectible. Three are hidden in each **Level**.
_Avoid_: secret, star

**Catnip**:
The power-up. For 8 seconds the **Cat** runs faster, jumps higher and takes no damage.
_Avoid_: star, boost

**Swipe**:
The **Cat**'s claw attack, on its own key. Defeats **Rats** and **Pigeons**.
_Avoid_: attack, scratch

**Stomp**:
Defeating an enemy by landing on it from above.
_Avoid_: jump attack

**Rat**:
The enemy of the **Sewer zone**. Defeated by **Stomp** or **Swipe**.

**Pigeon**:
An enemy on the rooftops that dives at the **Cat**. Defeated by **Stomp** or **Swipe**.

**Dog**:
An enemy that patrols the sidewalk. It cannot be defeated, only avoided.

**HUD**:
The fixed overlay showing **Hearts**, **Lives**, **Kibble** and **Yarn balls** found (x/3).
