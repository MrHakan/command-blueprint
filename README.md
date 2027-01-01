<div align="center">

<img src="assets/minecraft-id/minecraft_command_block.png" width="80" alt="">

# Blueprint

Build command block machines for Minecraft: Java Edition in your browser.<br>
Works for all 96 releases that have command blocks, from 1.4.2 to 26.4.1.

### [▶ Open Blueprint](https://mrhakan.github.io/command-blueprint/)

</div>

![The Graph page: a boss fight as connected cards, the finished build in 3D beside it, and the command to copy](docs/images/graph.png)

## Quick start

1. [Open Blueprint](https://mrhakan.github.io/command-blueprint/) and pick your Minecraft version on the scale at the top.
2. Press **Examples** and choose one, or write your own commands. The drawing shows what will be built.
3. Press **Copy the command**. In the game, paste it into an impulse command block on open ground and power it. It builds everything.

There is nothing to install and no account. Your build stays in your browser, and **Copy a link to this build** puts all of it into a link.

**Good to know**

- The buttons are pictures. Point at one, or hold a finger on it, to see its name.
- A long build comes in parts. Use **Copy part 1**, then part 2, and so on.
- Minecraft 1.7.10 and older can't build from a single command. You get the steps or a schematic file instead.
- The scale is green where your build works and red where it doesn't. To move a build to another version, pick that version and press **Rewrite it**. You see every change and the reason for it.

## Script

Write one command per line. Mistakes are marked as you type, and you are told *when* something changed, for example "mace was added in 1.21". You can take the build into the game as a command, a data pack or a structure file.

![The Script page: a small script on the left, the row of command blocks it makes on the right](docs/images/script.png)

[Guide to the script and the graph](docs/script.md)

## Graph

The same build as cards that you connect, as in the picture at the top. A card says what should happen, and Blueprint writes it in the words of your version. One graph can work for 1.8 and for today.

## Play

Try your build without starting the game. Walk around, press the buttons, fight the boss, or switch between two players. It is a small imitation of Minecraft, and it tells you when it can't run a command.

![The Play page: the boss of the example The Hollow King, with his title, boss bar and a warning on screen](docs/images/play.png)

## Screen

Type and colour titles, boss bars, scoreboards, chat messages, signs, items and books right on a picture of the game. One click puts them into your build.

![The Screen page: a title, a boss bar, a scoreboard and a chat message being edited on a picture of the game](docs/images/screen.png)

## Codex

Look up any item, block, mob, effect, sound or command: which versions have it, what it looks like in 3D and how to write it. Particles, game rules and attributes have small animated scenes, and sounds can be played.

![The Codex page of the crafter: a 3D model, its block states and the command for it](docs/images/codex.png)

[Where the models, scenes and sounds come from](docs/previews.md)

## Learn and Tools

30 short lessons, from the three kinds of command blocks to raycasts. The tools help with selectors, `/execute`, scoreboards, gradient text, numbers, NBT files and data packs. NBT files are opened in your browser and not uploaded.

| Learn | Tools |
| --- | --- |
| ![A lesson about raycasts with its files and commands](docs/images/learn.png) | ![An execute command explained part by part](docs/images/tools.png) |

[Everything each page can do](docs/features.md)

## Help and code

- Something is wrong or missing? [Open an issue](https://github.com/MrHakan/command-blueprint/issues).
- Want to run or change it yourself? With [Node.js](https://nodejs.org) 20.11 or newer, `npm start` opens it on `http://localhost:3000`. The map of the code is in [README-forAI.md](README-forAI.md).

## Credits

The script format and the original Command Block Assembler are by **GalSergey**: [Patreon](https://www.patreon.com/GalSergey), [data packs](https://modrinth.com/user/GalSergey).

The Buckshot Roulette example is **buckshotmc** by [KenzoNight](https://github.com/KenzoNight), used with permission. Its table and shotgun are animated from [Buckshot Roulette Table](https://block-display.com/bd/31623) by **xXgidroXx**, under [BDL BY-NC](https://block-display.com/bdl-licenses), so that example may not be used commercially. Buckshot Roulette itself is a game by Mike Klubnika.

Version data comes from Mojang's own reports, collected by [misode/mcmeta](https://github.com/misode/mcmeta), and from [PrismarineJS/minecraft-data](https://github.com/PrismarineJS/minecraft-data) for the oldest releases. Many lessons follow answers from the wiki of [r/MinecraftCommands](https://minecraftcommands.github.io/wiki/), written anew here, and the order of a tick was worked out by [misode](https://gist.github.com/misode/77ee37217a69a3c74032679d8084d6c6). Fonts: Departure Mono, Barlow and Commit Mono, under the Open Font License.

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
