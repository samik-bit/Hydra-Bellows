(function (HB) {
  'use strict';

  HB.Levels = HB.Levels || {};
  HB.Levels.level5 = {
    id: 5,
    title: 'The Grand Hydra Furnace',
    subtitle: 'Masterwork Pentad Delta',
    description: 'Sustain all five linked Hydra hearths across the braided delta masterwork amid rhythmic silt floodgates and thermal surge waves.',
    guideText: 'Master stage: juggle dual bladders (Q/E), tilt brass vanes (A/D), and watch for HEAT SURGE waves!',
    sustainTarget: 36,
    previewBounces: 3,
    linkRate: 0.28,
    bellows: {
      x: 105,
      y: 320,
      initialAngle: -0.42,
      bladders: [
        { id: 'A', label: 'Hydra Bladder A', initialReserve: 100, rechargeRate: 22, compressRate: 66 },
        { id: 'B', label: 'Hydra Bladder B', initialReserve: 100, rechargeRate: 22, compressRate: 66 }
      ]
    },
    channels: [
      { points: [{ x: 40, y: 320 }, { x: 250, y: 120 }, { x: 640, y: 115 }, { x: 980, y: 210 }], width: 54, flowSpeed: 36 },
      { points: [{ x: 40, y: 320 }, { x: 480, y: 320 }, { x: 980, y: 320 }], width: 52, flowSpeed: 32 },
      { points: [{ x: 40, y: 320 }, { x: 250, y: 520 }, { x: 640, y: 525 }, { x: 980, y: 430 }], width: 54, flowSpeed: 36 }
    ],
    junctions: [
      { id: 'l5_j1', x: 520, y: 145, radius: 25, boostMultiplier: 1.65 },
      { id: 'l5_j2', x: 520, y: 495, radius: 25, boostMultiplier: 1.65 },
      { id: 'l5_j3', x: 760, y: 320, radius: 24, boostMultiplier: 1.55 }
    ],
    walls: [
      { id: 'l5_top1', kind: 'brass', cx: 330, cy: 62, length: 230, angle: 0.25 },
      { id: 'l5_top2', kind: 'brass', cx: 740, cy: 62, length: 220, angle: 0.22 },
      { id: 'l5_bot1', kind: 'brass', cx: 330, cy: 578, length: 230, angle: -0.25 },
      { id: 'l5_bot2', kind: 'brass', cx: 740, cy: 578, length: 220, angle: -0.22 },
      { id: 'l5_vane1', kind: 'vane', cx: 400, cy: 235, length: 105, angle: 0.04, rotatable: true, minAngle: -1.0, maxAngle: 1.0 },
      { id: 'l5_vane2', kind: 'vane', cx: 400, cy: 405, length: 105, angle: -0.04, rotatable: true, minAngle: -1.0, maxAngle: 1.0 },
      { id: 'l5_back', kind: 'brass', cx: 1030, cy: 320, length: 420, angle: Math.PI / 2 }
    ],
    hearths: [
      { id: 'H1', label: 'North Maw', x: 630, y: 165, initialTemp: 72, decayRate: 3.9 },
      { id: 'H2', label: 'South Maw', x: 630, y: 475, initialTemp: 72, decayRate: 3.9 },
      { id: 'H3', label: 'Hydra Core', x: 660, y: 320, initialTemp: 74, decayRate: 4.1 },
      { id: 'H4', label: 'Crown Upper', x: 905, y: 215, initialTemp: 72, decayRate: 3.9 },
      { id: 'H5', label: 'Crown Lower', x: 905, y: 425, initialTemp: 72, decayRate: 3.9 }
    ],
    links: [['H1', 'H3'], ['H2', 'H3'], ['H1', 'H4'], ['H2', 'H5'], ['H4', 'H5'], ['H3', 'H4'], ['H3', 'H5']],
    surgeConfig: {
      enabled: true,
      period: 11.0,
      duration: 2.6,
      extraDecay: 1.9
    },
    floodgates: [
      { id: 'l5_g1', x: 500, y: 245, radius: 24, mode: 'cyclic', period: 5.0, phase: 0.0, penalty: 20 },
      { id: 'l5_g2', x: 500, y: 395, radius: 24, mode: 'cyclic', period: 5.0, phase: 2.5, penalty: 20 },
      { id: 'l5_g3', x: 800, y: 320, radius: 26, mode: 'patrol', period: 5.4, moveDx: 0, moveDy: 85, penalty: 22 }
    ]
  };
})(window.HydraBellows = window.HydraBellows || {});
