(function (HB) {
  'use strict';

  HB.Levels = HB.Levels || {};
  HB.Levels.level3 = {
    id: 3,
    title: 'Tri-Hearth Eddy',
    subtitle: 'Confluent Boosters & Vanes',
    description: 'Feed three linked hearths across braided eddies. Rotate brass vanes (A/D) and route rebounds through confluent nozzles.',
    guideText: 'Press A/D (or Right Click) to tilt brass vanes! Q/E switches between Dual Bladders A & B.',
    sustainTarget: 28,
    previewBounces: 3,
    linkRate: 0.25,
    bellows: {
      x: 112,
      y: 320,
      initialAngle: -0.35,
      bladders: [
        { id: 'A', label: 'Left Bladder A', initialReserve: 100, rechargeRate: 22, compressRate: 62 },
        { id: 'B', label: 'Right Bladder B', initialReserve: 100, rechargeRate: 22, compressRate: 62 }
      ]
    },
    channels: [
      { points: [{ x: 40, y: 320 }, { x: 280, y: 140 }, { x: 640, y: 140 }, { x: 960, y: 320 }], width: 58, flowSpeed: 30 },
      { points: [{ x: 40, y: 320 }, { x: 440, y: 320 }, { x: 960, y: 320 }], width: 52, flowSpeed: 26 },
      { points: [{ x: 40, y: 320 }, { x: 280, y: 500 }, { x: 640, y: 500 }, { x: 960, y: 320 }], width: 58, flowSpeed: 30 }
    ],
    junctions: [
      { id: 'l3_j_top', x: 540, y: 145, radius: 26, boostMultiplier: 1.55 },
      { id: 'l3_j_bot', x: 540, y: 495, radius: 26, boostMultiplier: 1.55 }
    ],
    walls: [
      { id: 'l3_top', kind: 'brass', cx: 400, cy: 70, length: 220, angle: 0.2 },
      { id: 'l3_bot', kind: 'brass', cx: 400, cy: 570, length: 220, angle: -0.2 },
      { id: 'l3_back', kind: 'stone', cx: 1005, cy: 320, length: 340, angle: Math.PI / 2 }
    ],
    hearths: [
      { id: 'H1', label: 'North Forge', x: 800, y: 155, initialTemp: 72, decayRate: 3.6 },
      { id: 'H2', label: 'Eddy Core', x: 690, y: 320, initialTemp: 74, decayRate: 3.8 },
      { id: 'H3', label: 'South Forge', x: 800, y: 485, initialTemp: 72, decayRate: 3.6 }
    ],
    links: [['H1', 'H2'], ['H2', 'H3']],
    floodgates: [
      { id: 'l3_silt_mid', x: 430, y: 320, radius: 26, mode: 'static', penalty: 18 }
    ]
  };
})(window.HydraBellows = window.HydraBellows || {});
