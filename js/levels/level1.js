(function (HB) {
  'use strict';

  HB.Levels = HB.Levels || {};
  HB.Levels.level1 = {
    id: 1,
    title: 'Calm Confluence',
    subtitle: 'Guided Starter Stage',
    description: 'Practice compressing the air bladder and banking indirect rebounds off calm delta bumpers to sustain two linked hearths.',
    guideText: 'Hold Mouse / Space to compress -> Bank off gold/stone walls (amber arc) -> Avoid the center Silt Lock!',
    sustainTarget: 20,
    previewBounces: 2,
    linkRate: 0.34,
    bellows: {
      x: 120,
      y: 320,
      initialAngle: -0.52,
      bladders: [
        { id: 'A', label: 'Primary Bladder', initialReserve: 100, rechargeRate: 30, compressRate: 54 }
      ]
    },
    channels: [
      { points: [{ x: 40, y: 320 }, { x: 320, y: 180 }, { x: 640, y: 195 }, { x: 1040, y: 195 }], width: 66, flowSpeed: 20 },
      { points: [{ x: 40, y: 320 }, { x: 320, y: 460 }, { x: 640, y: 445 }, { x: 1040, y: 445 }], width: 66, flowSpeed: 20 }
    ],
    junctions: [
      { id: 'l1_j1', x: 625, y: 160, radius: 24, boostMultiplier: 1.35 }
    ],
    walls: [
      { id: 'l1_top', kind: 'brass', cx: 455, cy: 84, length: 260, angle: 0.22 },
      { id: 'l1_bot', kind: 'brass', cx: 455, cy: 556, length: 260, angle: -0.22 },
      { id: 'l1_mid_top', kind: 'stone', cx: 640, cy: 295, length: 120, angle: -0.18 },
      { id: 'l1_mid_bot', kind: 'stone', cx: 640, cy: 345, length: 120, angle: 0.18 },
      { id: 'l1_back', kind: 'stone', cx: 990, cy: 320, length: 280, angle: Math.PI / 2 }
    ],
    hearths: [
      { id: 'H1', label: 'North Hearth', x: 790, y: 195, initialTemp: 80, decayRate: 2.5 },
      { id: 'H2', label: 'South Hearth', x: 790, y: 445, initialTemp: 80, decayRate: 2.5 }
    ],
    links: [['H1', 'H2']],
    floodgates: [
      { id: 'l1_silt1', x: 470, y: 320, radius: 28, mode: 'static', penalty: 12 }
    ]
  };
})(window.HydraBellows = window.HydraBellows || {});
