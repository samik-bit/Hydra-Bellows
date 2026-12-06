# G1320: Hydra Bellows — 20-Phase / 40-Commit Engineering Log

This document records the 20-phase, 40-commit build progression of **G1320: Hydra Bellows**, a single-screen 2D HTML5 Canvas resource-management and indirect-rebound physics game.

## Phase & Commit Breakdown

| Phase | Focus | Commit 1 | Commit 2 |
| --- | --- | --- | --- |
| **01** | Project Scaffolding & Core Constants | Initialize repo & `README.md` | Add `js/constants.js` & `js/utils.js` |
| **02** | Canvas Viewport & Visual Theme | Create `index.html` single-screen shell | Add `css/styles.css` bronze/ember theme |
| **03** | Geometry, Raycast & Reflection | Implement segment collision & reflection | Add multi-bounce aim trajectory predictor |
| **04** | Braided Delta Aqueduct & Conduits | Build `AqueductChannel` flow geometry | Add `ConfluentJunction` & `ThermalLink` |
| **05** | Compress-Driven Air Bladders | Implement `AirBladder` compression & recharge | Add `BellowsArray` dual-bladder switching |
| **06** | Air Pulse & Indirect Rebound Rule | Build `AirPulse` motion & bounce counter | Enforce `bounces >= 1` & confluent boost |
| **07** | Angled Bumper Walls & Vanes | Add stone & brass `BumperWall` bumpers | Add rotatable `A/D` brass vane bumpers |
| **08** | Linked Forge Hearths & Network | Implement `ForgeHearth` decay & baffles | Add `HearthNetwork` thermal siphon links |
| **09** | Silted Floodgate Locks | Implement `SiltedFloodgate` clog penalty | Add cyclic & patrol floodgate schedules |
| **10** | Particle FX & Procedural Audio | Build `ParticleSystem` sparks & rings | Build `SoundEngine` Web Audio synthesizer |
| **11** | 2D Aqueduct & Bellows Renderer | Render delta channels, siphons, & rings | Render bellows, aim arc, walls, hearths, locks |
| **12** | HUD Telemetry & Game Engine | Build `HudController` meters & pips | Implement `GameEngine` loop & collisions |
| **13** | Level 1: Calm Confluence | Design guided dual-hearth starter stage | Add starter guide callouts & tuning |
| **14** | Level 2: Split-Lane Bifurcation | Design split-lane dual-target layout | Add alternating floodgates & tighter decay |
| **15** | Level 3: Tri-Hearth Eddy | Design 3-hearth confluent booster layout | Integrate rotatable vanes & 3-way siphons |
| **16** | Level 4: Silt Surge Cascade | Design 4-hearth lattice & dual bladders | Tune cyclic silt surges & multi-bounce play |
| **17** | Level 5: Grand Hydra Furnace | Design 5-hearth masterwork pentad layout | Add heat-surge waves & `LevelRegistry` |
| **18** | Menus, Restart & Persistence | Wire Level Select, Win/Lose, & `R` restart | Add `localStorage` grade & streak saves |
| **19** | Verification & Geometry Polish | Add `tests/validate_levels.py` validator | Refine Level 3–5 rebound reachability |
| **20** | Documentation & Release | Document 20-phase roadmap in `PHASES.md` | Add pre-game Rules/Steps briefing, sequential stage locks, minimal HUD & v1.0.0 release |

## Verification Summary
- `python tests/validate_levels.py`: verifies all 21 script tags in `index.html` exist on disk and confirms every hearth across Levels 1–5 has valid indirect-rebound ray paths from the bellows nozzle.
- Live Browser Check: verified zero JS console/page errors, all 5 stage cards, Stage 01 compression + indirect rebound firing, `R` instant restart, and Stage 05 five-hearth rendering.
