class YahooCommuteCard extends HTMLElement {
  setConfig(config) {
    if (!config.time_entity) {
      throw new Error("time_entity is required, e.g. sensor.yahoo_commute_time");
    }

    this.config = {
      title: "🚃 Yahoo 通勤最快路線",
      home_entity: "input_text.home_station",
      company_entity: "input_text.company_station",
      time_entity: config.time_entity,
      fare_entity: config.fare_entity || null,
      transfer_entity: config.transfer_entity || null,
      route_entity: config.route_entity || null,
      show_yahoo_link: config.show_yahoo_link !== false,
      ...config,
    };
  }

  set hass(hass) {
    this._hass = hass;

    const c = this.config;
    const home = hass.states[c.home_entity]?.state ?? "未設定";
    const company = hass.states[c.company_entity]?.state ?? "未設定";
    const timeState = hass.states[c.time_entity];
    const time = timeState?.state ?? "取得中";
    const fare = c.fare_entity ? hass.states[c.fare_entity]?.state : null;
    const transfer = c.transfer_entity ? hass.states[c.transfer_entity]?.state : null;
    const route = c.route_entity ? hass.states[c.route_entity]?.state : null;

    const updated = timeState?.last_updated
      ? new Date(timeState.last_updated).toLocaleTimeString()
      : "-";

    const yahooLink = `https://transit.yahoo.co.jp/search/print?from=${encodeURIComponent(home)}&to=${encodeURIComponent(company)}&s=0&ws=2`;

    this.innerHTML = `
      <ha-card>
        <div class="yc-card">
          <div class="yc-header">${c.title}</div>

          <div class="yc-route-box">
            <div class="yc-point">
              <div class="yc-icon">🏠</div>
              <div>
                <div class="yc-label">出發</div>
                <div class="yc-station">${this.escapeHtml(home)}</div>
              </div>
            </div>

            <div class="yc-line"></div>

            <div class="yc-point">
              <div class="yc-icon">🏢</div>
              <div>
                <div class="yc-label">目的地</div>
                <div class="yc-station">${this.escapeHtml(company)}</div>
              </div>
            </div>
          </div>

          <div class="yc-time">${this.escapeHtml(time)}</div>

          <div class="yc-grid">
            ${fare ? `<div class="yc-info"><span>💴</span><b>${this.escapeHtml(fare)}</b><small>車資</small></div>` : ""}
            ${transfer ? `<div class="yc-info"><span>🚉</span><b>${this.escapeHtml(transfer)}</b><small>轉乘</small></div>` : ""}
            ${route ? `<div class="yc-info yc-wide"><span>🛤</span><b>${this.escapeHtml(route)}</b><small>路線</small></div>` : ""}
          </div>

          <div class="yc-footer">
            <span>🔄 ${updated}</span>
            ${c.show_yahoo_link ? `<a href="${yahooLink}" target="_blank" rel="noopener noreferrer">Yahoo 乗換案内</a>` : ""}
          </div>
        </div>
      </ha-card>

      <style>
        .yc-card {
          padding: 18px;
          font-family: var(--primary-font-family, sans-serif);
        }

        .yc-header {
          font-size: 18px;
          font-weight: 700;
          margin-bottom: 16px;
        }

        .yc-route-box {
          background: var(--secondary-background-color);
          border-radius: 18px;
          padding: 14px;
          margin-bottom: 18px;
        }

        .yc-point {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .yc-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--card-background-color);
          font-size: 20px;
        }

        .yc-label {
          font-size: 12px;
          opacity: .65;
        }

        .yc-station {
          font-size: 18px;
          font-weight: 700;
        }

        .yc-line {
          width: 2px;
          height: 26px;
          background: var(--primary-color);
          margin: 6px 0 6px 18px;
          opacity: .7;
        }

        .yc-time {
          text-align: center;
          font-size: 34px;
          font-weight: 800;
          margin: 14px 0 18px;
        }

        .yc-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }

        .yc-info {
          background: var(--secondary-background-color);
          border-radius: 14px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .yc-info span {
          font-size: 20px;
        }

        .yc-info b {
          font-size: 16px;
          word-break: break-word;
        }

        .yc-info small {
          opacity: .65;
        }

        .yc-wide {
          grid-column: span 2;
        }

        .yc-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 14px;
          font-size: 12px;
          opacity: .75;
          gap: 8px;
        }

        .yc-footer a {
          color: var(--primary-color);
          text-decoration: none;
          font-weight: 700;
        }
      </style>
    `;
  }

  escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  getCardSize() {
    return 4;
  }
}

customElements.define("yahoo-commute-card", YahooCommuteCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "yahoo-commute-card",
  name: "Yahoo Commute Card",
  description: "Yahoo 乗換案内の通勤情報を表示する Lovelace カード",
});