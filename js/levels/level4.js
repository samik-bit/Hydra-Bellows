(function (HB) {
  'use strict';

  HB.Levels = HB.Levels || {};
  HB.Levels.level4 = {
    id: 4,
    title: 'Silt Surge Cascade',
    subtitle: '4-Hearth Lattice & Dual Bladders',
    description: 'Manage dual air bladders across a dense four-hearth delta lattice while cyclic silt locks surge through the main canals.',
    guideText: 'Switch between Bladders A & B (Q/E/Tab) so one recharges while you fire! Multi-bounces grant bonus heat.',
    sustainTarget: 32,
    previewBounces: 3,
    linkRate: 0.24,
    bellows: {
      x: 108,
      y: 320,
      initialAngle: -0.5,
      bladders: [
        { id: 'A', label: 'Port Bladder A', initialReserve: 100, rechargeRate: 20, compressRate: 64 },
        { id: 'B', label: 'Starboard Bladder B', initialReserve: 100, rechargeRate: 20, compressRate: 64 }
      ]
    },
    channels: [
      { points: [{ x: 40, y: 320 }, { x: 300, y: 120 }, { x: 740, y: 120 }, { x: 1010, y: 240 }], width: 56, flowSpeed: 34 },
      { points: [{ x: 40, y: 320 }, { x: 300, y: 520 }, { x: 740, y: 520 }, { x: 1010, y: 400 }], width: 56, flowSpeed: 34 },
      { points: [{ x: 300, y: 120 }, { x: 560, y: 320 }, { x: 300, y: 520 }], width: 46, flowSpeed: 28 }
    ],
    junctions: [
      { id: 'l4_j_mid', x: 520, y: 320, radius: 26, boostMultiplier: 1.6 },
      { id: 'l4_j_top', x: 760, y: 120, radius: 22, boostMultiplier: 1.45 },
      { id: 'l4_j_bot', x: 760, y: 520, radius: 22, boostMultiplier: 1.45 }
    ],
    walls: [
      { id: 'l4_top_l', kind: 'brass', cx: 340, cy: 66, length: 200, angle: 0.22 },
      { id: 'l4_top_r', kind: 'stone', cx: 740, cy: 66, length: 200, angle: -0.15 },
      { id: 'l4_bot_l', kind: 'brass', cx: 340, cy: 574, length: 200, angle: -0.22 },
      { id: 'l4_bot_r', kind: 'stone', cx: 740, cy: 574, length: 200, angle: 0.15 },
      { id: 'l4_vane_c', kind: 'vane', cx: 430, cy: 320, length: 125, angle: 0.35, rotatable: true, minAngle: -1.1, maxAngle: 1.1 },
      { id: 'l4_back', kind: 'brass', cx: 1020, cy: 320, length: 360, angle: Math.PI / 2 }
    ],
    hearths: [
      { id: 'H1', label: 'Upper Arch', x: 640, y: 160, initialTemp: 72, decayRate: 3.9 },
      { id: 'H2', label: 'East Spire', x: 890, y: 235, initialTemp: 72, decayRate: 3.9 },
      { id: 'H3', label: 'East Basin', x: 890, y: 405, initialTemp: 72, decayRate: 3.9 },
      { id: 'H4', label: 'Lower Arch', x: 640, y: 480, initialTemp: 72, decayRate: 3.9 }
    ],
    links: [['H1', 'H2'], ['H2', 'H3'], ['H3', 'H4'], ['H4', 'H1']],
    floodgates: [
      { id: 'l4_g1', x: 470, y: 185, radius: 26, mode: 'cyclic', period: 5.2, phase: 0, penalty: 20 },
      { id: 'l4_g2', x: 470, y: 455, radius: 26, mode: 'cyclic', period: 5.2, phase: 2.6, penalty: 20 },
      { id: 'l4_g3', x: 760, y: 320, radius: 28, mode: 'patrol', period: 4.8, moveDx: 0, moveDy: 72, penalty: 22 }
    ]
  };
})(window.HydraBellows = window.HydraBellows || {});
