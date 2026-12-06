(function (HB) {
  'use strict';

  HB.Levels = HB.Levels || {};
  HB.Levels.level2 = {
    id: 2,
    title: 'Split-Lane Bifurcation',
    subtitle: 'Dual-Target Split Aqueduct',
    description: 'Sustain linked hearths separated across split delta lanes using indirect rebounds under tighter thermal timing.',
    guideText: 'Split lanes divide your targets—use top & bottom bumpers or rear brass reflectors to balance both hearths!',
    sustainTarget: 26,
    previewBounces: 2,
    linkRate: 0.28,
    bellows: {
      x: 115,
      y: 320,
      initialAngle: -0.4,
      bladders: [
        { id: 'A', label: 'Primary Bladder', initialReserve: 100, rechargeRate: 25, compressRate: 60 }
      ]
    },
    channels: [
      { points: [{ x: 40, y: 320 }, { x: 260, y: 150 }, { x: 860, y: 150 }, { x: 1040, y: 240 }], width: 62, flowSpeed: 28 },
      { points: [{ x: 40, y: 320 }, { x: 260, y: 490 }, { x: 860, y: 490 }, { x: 1040, y: 400 }], width: 62, flowSpeed: 28 }
    ],
    junctions: [
      { id: 'l2_j1', x: 700, y: 150, radius: 24, boostMultiplier: 1.45 },
      { id: 'l2_j2', x: 700, y: 490, radius: 24, boostMultiplier: 1.45 }
    ],
    walls: [
      { id: 'l2_top1', kind: 'brass', cx: 430, cy: 74, length: 220, angle: 0.2 },
      { id: 'l2_bot1', kind: 'brass', cx: 430, cy: 566, length: 220, angle: -0.2 },
      { id: 'l2_divider', kind: 'stone', cx: 610, cy: 320, length: 300, angle: 0.0 },
      { id: 'l2_back_top', kind: 'brass', cx: 995, cy: 195, length: 170, angle: 1.32 },
      { id: 'l2_back_bot', kind: 'brass', cx: 995, cy: 445, length: 170, angle: -1.32 }
    ],
    hearths: [
      { id: 'H1', label: 'Upper Split Hearth', x: 850, y: 165, initialTemp: 70, decayRate: 3.7 },
      { id: 'H2', label: 'Lower Split Hearth', x: 850, y: 475, initialTemp: 70, decayRate: 3.7 }
    ],
    links: [['H1', 'H2']],
    floodgates: [
      { id: 'l2_gate_top', x: 540, y: 205, radius: 26, mode: 'cyclic', period: 5.4, phase: 0, penalty: 16 },
      { id: 'l2_gate_bot', x: 540, y: 435, radius: 26, mode: 'cyclic', period: 5.4, phase: 2.7, penalty: 16 }
    ]
  };
})(window.HydraBellows = window.HydraBellows || {});
