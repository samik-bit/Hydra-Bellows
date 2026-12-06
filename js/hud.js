(function (HB) {
  'use strict';

  class HudController {
    constructor() {
      this.elLevelTitle = document.getElementById('hudLevelTitle');
      this.elBladderName = document.getElementById('hudBladderName');
      this.elBladderText = document.getElementById('hudBladderText');
      this.elBladderFill = document.getElementById('hudBladderFill');
      this.elHearthsStatus = document.getElementById('hudHearthsStatus');
      this.elHearthPips = document.getElementById('hudHearthPips');
      this.elGuideBanner = document.getElementById('guideBanner');
      this.elGuideText = document.getElementById('guideBannerText');
    }

    setLevelMeta(level) {
      this.elLevelTitle.textContent = `Level ${level.id}: ${level.title}`;
      if (level.guideText) {
        this.elGuideText.textContent = level.guideText;
        this.elGuideBanner.classList.remove('hidden');
      } else {
        this.elGuideBanner.classList.add('hidden');
      }
    }

    update(state) {
      if (state.bellows) {
        const b = state.bellows.activeBladder;
        const countLabel = state.bellows.bladders.length > 1
          ? `BLADDER ${b.id} (${state.bellows.activeIndex + 1}/${state.bellows.bladders.length})`
          : `BLADDER ${b.id}`;
        this.elBladderName.textContent = countLabel;

        if (b.ventCooldown > 0) {
          this.elBladderText.textContent = 'VENTING!';
          this.elBladderFill.classList.add('danger');
        } else if (b.isCompressing) {
          this.elBladderText.textContent = `COMP ${Math.round(b.compression)}%`;
          this.elBladderFill.classList.toggle('danger', b.compression > 82);
        } else {
          this.elBladderText.textContent = `${Math.round(b.reserve)}%`;
          this.elBladderFill.classList.toggle('danger', b.reserve < 22);
        }

        const barVal = b.isCompressing ? b.compression : b.reserve;
        this.elBladderFill.style.width = `${Math.max(0, Math.min(100, barVal)).toFixed(1)}%`;
      }

      if (state.hearthNetwork) {
        const hearths = state.hearthNetwork.hearths;
        const litCount = state.hearthNetwork.litCount();
        this.elHearthsStatus.textContent = `${litCount} / ${hearths.length}`;

        if (this.elHearthPips.children.length !== hearths.length) {
          this.elHearthPips.innerHTML = '';
          for (let i = 0; i < hearths.length; i++) {
            const pip = document.createElement('span');
            pip.className = 'hearth-pip';
            this.elHearthPips.appendChild(pip);
          }
        }

        for (let i = 0; i < hearths.length; i++) {
          const h = hearths[i];
          const pip = this.elHearthPips.children[i];
          pip.className = 'hearth-pip';
          if (h.isLit()) {
            pip.classList.add('lit');
          } else if (h.temp < 25) {
            pip.classList.add('critical');
          }
          pip.title = `${h.label}: ${Math.round(h.temp)}°C`;
        }
      }
    }
  }

  HB.HudController = HudController;
})(window.HydraBellows = window.HydraBellows || {});
