(function (HB) {
  'use strict';

  HB.Levels = HB.Levels || {};
  HB.Levels.level1 = {
    id: 1,
    title: 'Calm Confluence',
    subtitle: 'Guided Starter Stage',
    description: 'Practice compressing the air bladder and banking indirect rebounds off calm delta bumpers to sustain two linked hearths.',
    sustainTarget: 20,
    previewBounces: 2,
    linkRate: 0.34,
    bellows: {
      x: 120,
      y: 320,
      initialAngle: -0.45,
      bladders: [
        { id: 'A', label: 'Primary Bladder', initialReserve: 100, rechargeRate: 28, compressRate: 54 }
      ]
    },
    channels: [
      { points: [{ x: 40, y: 320 }, { x: 320, y: 180 }, { x: 640, y: 195 }, { x: 1040, y: 195 }], width: 66, flowSpeed: 20 },
      { points: [{ x: 40, y: 320 }, { x: 320, y: 460 }, { x: 640, y: 445 }, { x: 1040, y: 445 }], width: 66, flowSpeed: 20 }
    ],
    junctions: [],
    walls: [
      { id: 'l1_top', kind: 'brass', cx: 470, cy: 84, length: 250, angle: 0.22 },
      { id: 'l1_bot', kind: 'brass', cx: 470, cy: 556, length: 250, angle: -0.22 },
      { id: 'l1_back', kind: 'stone', cx: 990, cy: 320, length: 280, angle: Math.PI / 2 }
    ],
    hearths: [
      { id: 'H1', label: 'North Hearth', x: 780, y: 195, initialTemp: 78, decayRate: 2.6 },
      { id: 'H2', label: 'South Hearth', x: 780, y: 445, initialTemp: 78, decayRate: 2.6 }
    ],
    links: [['H1', 'H2']],
    floodgates: [
      { id: 'l1_silt1', x: 470, y: 320, radius: 28, mode: 'static', penalty: 12 }
    ]
  };
})(window.HydraBellows = window.HydraBellows || {});
