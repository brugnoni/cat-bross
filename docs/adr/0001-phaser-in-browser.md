# Phaser in the browser, built with Vite

The game runs in the browser on Phaser (version 4, the current major), bundled with Vite and tested with Vitest. The browser needs no install to play or share, and Phaser ships arcade physics for platformers; Godot (more tooling, needs install and export) and Pygame (desktop only) were the alternatives. Moving engines later means rewriting the scenes, so pure game rules (hearts, lives, kibble) stay in plain modules that do not import Phaser.
