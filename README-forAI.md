# README for AI agents

A map of this repository, so that you can open the right file without reading all of them. It holds facts, not instructions. People should read [README.md](README.md).

## Facts

- Blueprint is a static website that turns a script or a node graph into command block builds for Minecraft: Java Edition 1.4.2 to 26.4.1 (96 releases). It checks commands per version, rewrites them between versions, simulates the build and exports it. It has no server part and does not cover Bedrock Edition.
- Repository and package name: `command-blueprint`. Site: <https://mrhakan.github.io/command-blueprint/>. Default branch: `master`.
- Plain JavaScript modules, no dependencies, no build step. Node.js 20.11 or newer for the local server, tests and tools. The 3D views need WebGL 2.
- `data/` is about 200 kB compressed, plus 270 kB for the sounds, which load when someone opens them.
- `package.json` says MIT. There is no `LICENSE` file. The Buckshot Roulette example contains a model under BDL BY-NC (no commercial use).
- CI: `.github/workflows/pages.yml` runs `npm test` on pull requests and on `master`, then publishes `master` to GitHub Pages.

## Parts

| Part | Code |
| --- | --- |
| Start of the page, the one `project` object every view is painted from, routing | `index.html`, `ui/app.js`, `styles/app.css` |
| Script page | `ui/editor.js`, `ui/suggest.js`, `ui/drawing.js`, `ui/output.js`; format in `core/script.js` |
| Graph page | `ui/graph-view.js`; cards and their commands in `core/graph.js`; `core/logic.js` writes If and Execute as |
| Play page | `ui/play.js`, `ui/show.js`; the simulated world in `core/sim/` |
| Screen page | `ui/screen.js`, `ui/font.js`; commands in `core/screen.js` |
| Codex page | `ui/codex.js`, `ui/viewer.js`, `ui/stage.js`, `ui/sound.js`; texts and scenes in `core/book/` |
| Learn page | `ui/learn.js`; the lessons in `ui/lessons.js` |
| Tools page | `ui/tools.js`, `ui/nbt.js`; the list of tools and references in `ui/links.js` |
| Version scale | `ui/ruler.js`; trying a build in all releases in `core/weigh.js`, for long builds in `ui/weigh-worker.js` |
| Engine | `core/`, entry point `core/index.js` |

`core/` never touches the page, so the tests and tools run it in Node. Nearly every file starts with a comment that says what it is for.

## Where to change what

| Task | Files |
| --- | --- |
| A difference between Minecraft versions | `core/versions.js`. Other modules ask it instead of comparing version strings |
| How an argument is read, checked and completed | `core/args.js`; the command as a whole in `core/commands.js` |
| A rule for rewriting commands between versions | `core/convert.js` |
| A card of the graph | `NODES` and `compile()` in `core/graph.js` |
| Where blocks are placed | `core/layout.js` |
| The one-command and its parts | `core/onecommand.js` |
| Data pack, `.nbt` and schematic files | `core/files.js`, `core/nbt.js`, `core/pack.js` |
| Reading a one-command back into a script | `core/importer.js` |
| A command the Play page can't run yet | `core/sim/commands.js`; the order of a tick in `core/sim/world.js` |
| An example | `ui/examples.js`; graphs as files in `data/examples/` |
| A lesson | `ui/lessons.js`; the format is described at its top |
| Share links | `core/share.js` packs them, `fromShare()` in `ui/app.js` reads them |

## Generated files

| File | Written by |
| --- | --- |
| `data/*.json` except `data/screen.json` | `npm run data` |
| `tools/data/legacy.json` | `tools/data/extract-legacy.mjs`, from about 800 MB of old game jars. A normal update does not need it |
| `data/3d/models.json`, `data/3d/entities.json`, `data/3d/pose/`, `data/screen.json`, `assets/3d/sheet.png`, `assets/3d/moving.png`, `assets/3d/skin/`, `assets/screen/` | `tools/previews/build.mjs` |
| `data/3d/motion/`, `data/3d/motion.json`, `assets/3d/particles.png` | `tools/previews/motion.mjs` |
| `data/3d/biome/`, `data/3d/structure/` | `tools/previews/scenes.mjs` |
| `data/examples/buckshot-roulette.json` | `tools/buckshot.mjs`, from the files of buckshotmc |
| `tests/verdicts.json` | `tools/ingame/verdicts.mjs`, which asks the game about every line of `tests/corpus.txt` |

`tools/data/experiments.json` is kept by hand, from what `tools/ingame/experiments.mjs` prints.

## Pictures before words

The page shows a picture wherever one says it, and a word only where none does. New buttons, badges and hints get a picture from `ui/icons.js` and a name through `tool()`, `mean()`, `flip()` or `wear()` in `ui/dom.js`. The name shows up when the picture is pointed at and is read out by screen readers. `tests/icons.test.js` fails when a list has an entry without a picture, or a picture is missing.

## Commands

```sh
npm start        # http://localhost:3000, another port with PORT=3917
npm test         # 119 tests, about 12 seconds, no network
```

### When a new Minecraft version comes out

```sh
npm run data     # downloads the reports into .cache/data and rebuilds data/
npm test
```

The new version then appears on the scale. If the game changed how it stores things, that goes into `core/versions.js`. Some releases list blocks, items and mobs that they refuse unless the world was made with an experiment. `node tools/ingame/experiments.mjs --accept-eula <version>` asks a server which ones.

### Checking against the real game

```sh
node tools/ingame/gametest.mjs 26.4.1                    # builds, buttons, structures, data packs, spawn eggs
node tools/ingame/verdicts.mjs 26.4.1                    # does our checker agree with the game's?
node tools/ingame/learntest.mjs 26.4.1                   # does it read every lesson and tool, and do the lessons work?
node tools/ingame/playtest.mjs 26.4.1                    # does a whole match go the same way on the Play page?
node tools/ingame/signtest.mjs 26.4.1                    # do signs and a button come out the same on the Play page?
node tools/ingame/servertest.mjs 1.7.2                   # the same builds in an ordinary server
node tools/ingame/towers.mjs --accept-eula 1.12.2        # one-commands of many sizes on cluttered ground
node tools/ingame/logictest.mjs --accept-eula 1.20.4     # random graphs: does the game do what the cards say?
node tools/ingame/picktest.mjs --accept-eula 1.8.9       # does Execute as keep its targets?
node tools/ingame/screentest.mjs --accept-eula 1.16.5    # does the game take what the Screen page writes?
node tools/ingame/booktest.mjs --accept-eula 1.21.4      # does it take the commands for particles, rules and attributes?
```

- The first four use the test server that comes with 1.21.5 and newer. It has no licence prompt.
- The others start an ordinary server. From 1.7.10 on it needs `--accept-eula`, which means agreeing to the [Minecraft EULA](https://aka.ms/MinecraftEULA). That is the user's decision.
- Each version needs the Java it was made for, on `PATH` or in `JAVA`.

### Making the previews again

Needs the client jar of the newest version with its libraries, Java 25, and the worlds from `worlds.mjs`.

```sh
node tools/previews/build.mjs <unpacked client jar> --specials special.json
java -cp "client.jar:libs/*" tools/previews/Dump.java dump.json special.json
node tools/previews/build.mjs <unpacked client jar> dump.json
node tools/previews/motion.mjs recipes recipes.json
java -cp "client.jar:libs/*" tools/previews/DumpMotion.java recipes.json motion.json <unpacked client jar>/assets/minecraft
node tools/previews/motion.mjs build <unpacked client jar> motion.json
node tools/previews/worlds.mjs --accept-eula biomes          # and again with: structures
node tools/previews/scenes.mjs biomes <unpacked client jar>  # and again with: structures
```

## Rules the code depends on

- An example or a lesson names the versions it works in. The tests fail if it works in more or in fewer.
- What a version or the Play page can't do is reported to the user, never skipped quietly. This holds for the checker, the converter, the cards and the simulator.
- The promises of If, Execute as and "Only if the command before it worked" are listed at the top of `core/logic.js` and for users in `docs/script.md`. `tests/logic.test.js` checks them.
- The particle commands in `core/book/particles.js` are the ones that were recorded from the game. After changing one, its recording in `data/3d/motion/` no longer matches.
- The content security policy in `index.html` allows only the site's own files, plus sounds from `resources.download.minecraft.net`. Scripts, fonts or data from another host are blocked.
- `cba.html` and `blueprint.html` only redirect addresses of the old site.

## Releases

There are none. Every push to `master` that passes the tests is published. The `publish` job copies a fixed list of files and folders, so a new top-level folder the site needs has to be added there. `docs/` is not published.

## Traps

- 3D views stop while the tab is hidden (`document.hidden` in `ui/viewer.js`). In an automated browser the Play page stays black until the tab is brought to the front.
- `window.blueprint` holds the running parts of the page (`project`, `graph`, `play`, `show()`), which is the quickest way to drive it from a script: `blueprint.show('codex', 'block/crafter')`.
- `tools/ingame/server.mjs` deletes the folder of that version in `.cache/servers/` each time it starts.
- Mojang's reports leave the structures out of 1.21 and 1.21.1. `tools/data/build.mjs` fills them in from 1.21.2.
- A one-command may have 32,500 characters (`LIMIT` in `core/onecommand.js`). Longer builds are split into parts.
- Links from the old site (`?share=…`) can't be opened, because their server is gone. New links carry the whole build after `#p=`.
- `tools/data/fetch.mjs` downloads with `curl`, not with `fetch()`, because of proxy and certificate settings.

## Documentation style

- `README.md` is for players: short, everyday words, one picture per page of the site. The details for users are in `docs/features.md`, `docs/script.md` and `docs/previews.md`. Everything about the code is here. `AGENTS.md` only points to this file, because many agents load it by themselves in every session.
- Pictures are real screenshots in `docs/images/`, 1440×900 at double density, scaled to 1600 pixels wide, taken in the blue theme.
