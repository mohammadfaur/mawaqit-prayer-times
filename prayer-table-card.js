class PrayerTableCard extends HTMLElement {
  setConfig(config) {
    this.config = config;
    this.attachShadow({ mode: 'open' });
  }

  set hass(hass) {
    const oldPrayer = this._hass?.states['input_select.active_prayer']?.state;

    this._hass = hass;
    this.render();

    const newPrayer = hass.states['input_select.active_prayer']?.state;

    if (oldPrayer !== newPrayer) {
      requestAnimationFrame(() => this.scrollToActive());
    }
  }

  scrollToActive() {
    const activeRow = this.shadowRoot.querySelector('.prayer-row.active');
    if (activeRow) {
      activeRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  render() {
    const activePrayer =
      this._hass.states['input_select.active_prayer']?.state || 'None';

    const prayers = [
      {
        key: 'Fajr',
        name: 'الفجر',
        entity: 'input_datetime.fajr_time_helper',
        icon: 'mdi:weather-sunset-up',
        color: '#4A90E2',
      },
      {
        key: 'Dhuhr',
        name: 'الظهر',
        entity: 'input_datetime.dhuhr_time_helper',
        icon: 'mdi:weather-sunny',
        color: '#F5A623',
      },
      {
        key: 'Asr',
        name: 'العصر',
        entity: 'input_datetime.asr_time_helper',
        icon: 'mdi:weather-sunset-down',
        color: '#D0021B',
      },
      {
        key: 'Maghrib',
        name: 'المغرب',
        entity: 'input_datetime.maghrib_time_helper',
        icon: 'mdi:weather-night',
        color: '#9013FE',
      },
      {
        key: 'Isha',
        name: 'العشاء',
        entity: 'input_datetime.isha_time_helper',
        icon: 'mdi:weather-night',
        color: '#50E3C2',
      },
    ];

    this.shadowRoot.innerHTML = `
      <style>
        :host { direction: rtl; display: block; }

        *, *::before, *::after { box-sizing: border-box; }

        /* Frosted glass effect for the card */
        .prayer-table {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(12px);
          border-radius: 16px;
          overflow-y: auto;
          overflow-x: hidden;
          max-height: 420px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.25);
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          color: white;
          border: 1px solid rgba(255,255,255,0.15);
        }

        .prayer-header {
          background: rgba(0,0,0,0.2);
          padding: 16px;
          text-align: center;
          font-size: 1.3em;
          font-weight: bold;
        }

        .prayer-row {
          border-bottom: 1px solid rgba(255,255,255,0.12);
          transition: all 0.4s ease;
          background: rgba(0,0,0,0.1);
        }

        .prayer-row:last-child { border-bottom: none; }

        .prayer-row.active {
          transform: scale(1.02);
          animation: glow 2.5s infinite ease-in-out;
          background: rgba(0,0,0,0.25);
        }

        .row-grid {
          display: grid;
          grid-template-columns: 48px 1fr auto;
          align-items: center;
        }

        .prayer-cell {
          padding: 14px 18px;
          font-size: 1.1em;
          color: white; /* keep text bright */
        }

        .prayer-name {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 10px;
          font-weight: 600;
        }

        .prayer-time {
          text-align: center;
          font-family: 'Courier New', monospace;
          font-size: 1.2em;
          direction: ltr;
        }

        .active-indicator { display: flex; justify-content: center; }

        .active-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 12px currentColor;
        }

        .inactive-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: rgba(255,255,255,0.35);
        }

        @keyframes glow {
          0%   { box-shadow: 0 0 10px var(--glow); }
          50%  { box-shadow: 0 0 22px var(--glow); }
          100% { box-shadow: 0 0 10px var(--glow); }
        }
      </style>

      <div class="prayer-table">
        <div class="prayer-header">أوقات الصلاة</div>

        ${prayers
          .map((prayer) => {
            const isActive = prayer.key === activePrayer;
            const time = this._hass.states[prayer.entity]?.state || '--:--';

            return `
            <div class="prayer-row ${isActive ? 'active' : ''}"
                 data-prayer="${prayer.key}"
                 style="
                   border-right: 4px solid ${prayer.color};
                   ${
                     isActive
                       ? `--glow:${prayer.color}; color:${prayer.color};`
                       : ''
                   }
                 ">
              <div class="row-grid">
                <div class="prayer-cell active-indicator">
                  <div class="${
                    isActive ? 'active-dot' : 'inactive-dot'
                  }"></div>
                </div>
                <div class="prayer-cell prayer-name">
                  ${prayer.name} <ha-icon icon="${prayer.icon}"></ha-icon>
                </div>
                <div class="prayer-cell prayer-time">${time}</div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }

  getCardSize() {
    return 7;
  }
}

customElements.define('prayer-table-card', PrayerTableCard);
