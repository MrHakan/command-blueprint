# Where the previews and sounds come from

Back to the [README](../README.md).

## How the game preview works

`core/sim` is a small world that runs command blocks tick by tick: which block runs when, selectors, scores, storage, entity data, displays, effects. It needs no page, so the tests play whole games in it. `ui/show.js` draws that world with WebGL and `ui/play.js` lets you walk in it.

It is not Minecraft. There is flat ground, two players and what your build makes. Mobs do not think, and there is no redstone beyond buttons, levers and redstone blocks. A command it cannot do is named below the picture instead of being skipped quietly. `playtest.mjs` plays 1,700 ticks of the Buckshot Roulette example in the real game and in the preview and compares the scores of every tick and the place of every block display.

When nobody looks at the preview it stops, and after 20 seconds it gives its graphics memory back. The game itself is kept, so it goes on when you return.

## Where the 3D previews come from

Everything is taken from Minecraft 26.4.1 itself, once, by the tools in `tools/previews/`:

- Blocks and items use the game's model files and textures.
- Mobs, chests, banners and the like have no model files. `Dump.java` starts the game's own renderers without a window and writes down the shapes they draw.
- Biomes and structures are real: a server grew the world and placed the structures, and a piece of it was cut out.
- Particles move as in the game. `DumpMotion.java` runs the command shown in the codex with the game's own particle code and writes down every picture it draws. Walking, sneaking and hitting are recorded the same way.

What happens in the animated scenes is written by hand in `core/book/`, after reading what the game does. Falls, jumps, armor and explosions use its numbers. Some things are shortened so that a scene fits into a few seconds: crops grow faster, and long distances are written next to a player instead of walked.

Older names lead to today's model, so `wool 14` in 1.12 shows red wool. Looks that changed over the years, such as the textures before 1.14, are not kept: every version shows today's.

## Where the sounds come from

The sound files are not part of this site. When you press play, your browser gets the file from Mojang's own server, `resources.download.minecraft.net`, where the launcher gets it too. Nothing is loaded from there before that. `data/sounds.json` only knows which sound plays which files in which version.

Most sounds were renamed in 1.9 and 1.13. Old and new names were matched by the files they share, so **Other names** in the codex and the version converter know that `mob.zombie.say` is `entity.zombie.ambient`.

Safari plays these files (Ogg Vorbis) only in newer versions.
