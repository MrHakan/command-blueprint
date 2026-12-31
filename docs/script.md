# The script and the graph

How to write a build, and what the cards of the graph promise. Back to the [README](../README.md).

## The script

```mcfunction
# In chat
scoreboard objectives add rnd dummy

# Manual Roll
[sign] | Press for a | random result
[polished_blackstone_button] execute store result score #roll rnd run random value 1..5
execute if score #roll rnd matches 5 run say Jackpot!
```

A heading starts a section. Everything below it belongs to that section.

| Heading | Runs |
| --- | --- |
| `# In chat` | once, without a command block. This is also what happens before the first heading |
| `# Setup` | once, as soon as it is placed |
| `# Controller` or `# Command block` | every tick |
| `# Manual` | when you power it |
| `# Event name` | when another section calls it (1.9 and up) |

You can write a name after the heading. Other lines that start with `#` are notes. Each blank line before a heading leaves one more block of space.

Modifiers go in front of a command:

- `[RUA]`, `[CCA]`, `[IUN]`… set the block: **R**epeating, **C**hain or **I**mpulse, then **C**onditional or **U**nconditional, then **A**lways active or **N**eeds redstone.
- `[button]`, `[lever]`, `[birch_button]`… put one on top of the block.
- `[sign] one | two` on the line above hangs a sign on the front. `[birch_sign]` and the other woods work too.
- `[red_wool]` on the first command makes a pad where a redstone block sets the chain off.

An event is a repeating block that waits, with a chain behind it. `{name}` in a command stands for the position of its first block, wherever the build is placed. So `data merge block {name} {auto:1b}` starts it, and `{auto:0b}` as its last command makes it run only once. On the graph an event is a card, and the lines between events follow these commands.

`@s` at the start of a command becomes `@p`, because a command block is nobody. Inside `/execute` it is left alone.

## Logic in the graph

These rules hold whatever the commands on the cards do to the world:

- **If** asks its question once and writes the answer down. Either Yes runs or No runs, never both, even if a command in Yes changes the answer. **After** follows in both cases. If both branches lead to the same card, that card runs once.
- **Execute as** picks its targets once. Every command in Do goes to the same ones, so a random mob stays the same mob.
- Inside Execute as, an If gets its own answer for each target.
- **Only if the command before it worked** looks at the command card right before it on the same line. Inside Execute as it looks at that same target (1.13 and up; before that, at whether it worked for anyone).
- **Repeat** and **Set variable** are settled while the script is written. A variable set in Yes does not exist in No. Use a score for anything that changes while the game runs.

A card that never runs, or that the chosen version cannot do properly, says so on the card. If works from 1.9, inside Execute as from 1.13. Execute as works from 1.8.

To keep these promises the script uses scoreboard objectives called `bp_if1`, `bp_ok1` and so on, and tags called `bp_as1` and `bp_at1`. The objectives are created for you, and the tags are removed again.

## How it gets built in each version

| Versions | Method | One command | Data pack | Files |
| --- | --- | --- | --- | --- |
| 1.9 and up | Chain and repeating command blocks | yes | 1.12 and up | `.nbt`, `.schem` or `.schematic` |
| 1.8 | Fill clock: a row of blocks under redstone that `/fill` keeps renewing | yes | | `.schematic` |
| 1.7.2 to 1.7.10 | Relay: a redstone block that hops from command to command | steps only | | `.schematic` |
| 1.4.2 to 1.6.4 | Command blocks you wire yourself | steps only | | `.schematic` |
