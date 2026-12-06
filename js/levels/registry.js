(function (HB) {
  'use strict';

  HB.LevelRegistry = {
    getAll() {
      return [
        HB.Levels.level1,
        HB.Levels.level2,
        HB.Levels.level3,
        HB.Levels.level4,
        HB.Levels.level5
      ].filter(Boolean);
    },

    getById(id) {
      return this.getAll().find((lvl) => lvl.id === id) || this.getAll()[0];
    }
  };
})(window.HydraBellows = window.HydraBellows || {});
