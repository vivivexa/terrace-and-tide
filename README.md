# Terrace & Tide — The Cliffside Garden

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vivivexa/terrace-and-tide/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vivivexa/terrace-and-tide/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A 28-day gardening year on three stone terraces above the sea. Plant six
original crops, keep the soil dark with water, let the bees pollinate the
flowering beds, sell your harvest at the market boat, and earn your stars
at the Solstice Feast. This entry was built for the
[best-gardening-game-20261201-2200 bounty](https://make.fun/bounty/best-gardening-game-20261201-2200)
on make.fun.

## How to play

- **Enter** — start the game / begin the next day
- **WASD / arrow keys** — walk the terraces
- **Click a bed** — walk there and tend it: plant the selected seed in an
  empty bed, water a thirsty crop, or harvest a sparkling ripe bed
- **1–6** — choose which seed to plant (or click a seed packet)
- **E** — tend the nearest bed
- **F** — carry the basket to the market boat and sell everything
- **B** — open the boat shop (seeds, big watering can, auto sluice,
  extra beehive, greenhouse glass, compost)
- **C** — work compost into the nearest growing bed
- **G** — open or close the irrigation sluice
- **P** — pause

## The garden year

Four seasons of seven days each. Every crop has a favourite season where
it grows faster and sells for more: Sunmelon and Honeywheat love summer,
Tidebean and Starberry love spring, Emberpepper loves autumn, and
Frostplum ripens in winter under greenhouse glass. Soil moisture carries
overnight, rain fills the reservoir, and the stone channels water the
lower terraces while the sluice is open. The boat posts an order each
day — deliver it for a bonus. After day 28 the Solstice Feast scores
your coins and total harvest.

## Run it locally

```
node serve.ts --port 8091
```

Then open <http://localhost:8091>. The game is plain static files in
`game/` — no build step, no network, no external assets.

Deterministic screenshot staging: `?shot=spring|summer|autumn|winter&seed=7`
freezes the garden mid-watering with beds at every growth stage.

## Layout

`game/src/` holds one module per concern: `seasons.js`, `crops.js`,
`soil-and-water.js`, `irrigation.js`, `gardener.js`,
`bees-and-butterflies.js`, `market-boat.js`, `render-terraces.js`,
`render-crops.js`, `hud-calendar.js`, `hud-tray.js`, `input.js`,
`audio.js`, `shots.js`, `random.js`, and `main.js` tying them together.
