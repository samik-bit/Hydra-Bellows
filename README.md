# G1320: Hydra Bellows

**Genre:** Resource Management / Indirect-Rebound Physics Strategy  
**Platform:** Single-Screen 2D HTML5 Canvas + Vanilla JavaScript  
**Difficulty:** Medium  

## Overview
Set inside **braided delta aqueducts**, **Hydra Bellows** challenges players to compress air bladders feeding **confluent-canal bellows arrays** and sustain forge temperatures across **linked hearths** using **only indirect rebounds off angled bumper walls**, while steering clear of **silted floodgate locks**.

## Core Mechanics
- **Compress-Driven Air Bladders:** Hold Mouse/Space to compress an air bladder, converting hydraulic aqueduct flow into pressurized air packets. Over-compressing triggers safety venting; managing dual bladders lets one recharge while you fire with the other.
- **Indirect Rebounds Only:** Linked forge hearths are shielded by direct-draft intake baffles. Direct shots bounce harmlessly off the hood—only air pulses that have **rebounded off at least one angled bumper wall** (`1x+`) ignite and feed the hearths.
- **Confluent-Canal Boosters:** Directing a rebounded air pulse through confluent-canal nozzle junctions amplifies its thermal payload and velocity.
- **Linked Hearths:** Hearths share heat through bronze thermal siphon pipes. Letting any hearth drop to `0%` extinguishes the forge network; keeping all hearths above the sustain threshold fills the Forge Equilibrium timer.
- **Silted Floodgate Locks:** Static and cyclic hydraulic floodgates obstruct channels. Hitting a silted lock clogs the pulse, causing hydraulic backpressure and draining bladder reserve.

## 5 Playable Levels
1. **Level 1 — Calm Confluence (Guided Starter):** Calm aqueduct section, dual linked hearths, guided bounce trajectory, and one static floodgate lock.
2. **Level 2 — Split-Lane Bifurcation:** Dual-target split-lane challenge with tighter thermal decay and alternating floodgate locks.
3. **Level 3 — Tri-Hearth Eddy:** Three linked hearths, confluent booster junctions, and rotatable brass vane bumpers.
4. **Level 4 — Silt Surge Cascade:** Four linked hearths in a dense lattice with cyclic silt tides and multi-bounce thermal bonuses.
5. **Level 5 — The Grand Hydra Furnace:** Full delta aqueduct masterwork with four synchronized hearths, shifting floodgates, and heat-surge waves.

## Controls
- **Mouse Move / `W` `S` or `↑` `↓`:** Aim bellows nozzle angle
- **Hold Left Click / `Space`:** Compress active air bladder; release to fire pressurized pulse
- **`Q` / `E` or `Tab`:** Switch active bellows bladder (when dual bladders are unlocked)
- **`A` / `D` or Right Click:** Rotate controllable brass vane bumpers (Levels 3–5)
- **`R`:** Instant level restart
- **`M`:** Toggle procedural Web Audio sound
- **`P` / `Esc`:** Pause / Level Select

## Running Locally
Open `index.html` directly in any modern browser, or serve via a local static server:
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080`.

## Validation & Engineering Log
Run the geometry and indirect-rebound reachability validator across all 5 levels:
```bash
python tests/validate_levels.py
```
See [PHASES.md](PHASES.md) for the complete 20-phase, 40-commit engineering log.
