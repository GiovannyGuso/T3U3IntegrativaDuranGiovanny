// components/espe-footer.js
import { LitElement, html, css } from 'lit';

const parseArray = (val) => {
  if (!val) return [];
  try {
    const arr = JSON.parse(val);
    return Array.isArray(arr) ? arr : [];
  } catch {
    // Formato alterno: "Sangolquí|Santo Domingo|Latacunga|Santa Elena"
    return String(val)
      .split('|')
      .map(s => s.trim())
      .filter(Boolean);
  }
};

export class EspeFooter extends LitElement {
  static properties = {
    logoSrc: { type: String, attribute: 'logo-src' },
    // Acepta JSON ["dir1","dir2"] o string "dir1|dir2"
    addresses: {
      attribute: 'addresses',
      converter: { fromAttribute: (val) => parseArray(val) }
    },
    contacts: {
      attribute: 'contacts',
      converter: { fromAttribute: (val) => parseArray(val) }
    },
    paymentLogos: {
      attribute: 'payment-logos',
      converter: { fromAttribute: (val) => parseArray(val) }
    },
    signature: { type: String } // opcional para personalizar el copyright
  };

  constructor() {
    super();
    this.logoSrc = '';
    this.addresses = [];
    this.contacts = [];
    this.paymentLogos = [];
    this.signature = '© Universidad de las Fuerzas Armadas - ESPE 2025';
  }

  static styles = css`
    :host {
      display: block;
      font-family: var(--footer-font, 'Arial', 'Roboto', sans-serif);
      background-color: var(--footer-bg, rgba(160, 92, 36, 0.06));
      color: var(--footer-text, #000);
      padding: 20px 60px;
    }

    footer { width: 100%; }

    .footer-top {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 2rem;
      border-bottom: 1px solid var(--footer-divider, #00000010);
      padding-bottom: 10px;
    }

    .logo { width: 160px; height: auto; filter: var(--footer-logo-filter, none); }

    .footer-column { flex: 1; min-width: 220px; }

    .footer-column h4 {
      margin: 0 0 10px;
      font-size: 1.1rem;
      color: var(--footer-title, #006539);
    }

    .footer-column ul { list-style: none; padding: 0; margin: 0; }
    .footer-column li { margin-bottom: 6px; color: var(--footer-text, #000); }

    .footer-column li a {
      color: var(--footer-link, #006539);
      text-decoration: none;
    }
    .footer-column li a:hover { color: var(--footer-link-hover, #FFD700); }

    .footer-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      margin-top: 20px;
      color: var(--footer-signature, #000);
      gap: 1rem;
    }

    .footer-bottom span { font-weight: 600; }

    .payment-methods { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .payment-methods img { height: 22px; filter: var(--footer-payment-filter, none); }

    @media (max-width: 768px) {
      .footer-top { flex-direction: column; align-items: flex-start; }
      .footer-bottom { flex-direction: column; align-items: flex-start; }
    }
  `;

  render() {
    return html`
      <footer>
        <div class="footer-top">
          <div class="footer-column">
            ${this.logoSrc
              ? html`<img class="logo" src=${this.logoSrc} alt="Logo" />`
              : html`<strong>ESPE</strong>`}
          </div>

          <div class="footer-column">
            <h4>Sedes</h4>
            <ul>
              ${this.addresses.map((item) => html`<li>${item}</li>`)}
            </ul>
          </div>

          <div class="footer-column">
            <h4>Contactos</h4>
            <ul>
              ${this.contacts.map((item) => {
                // Auto-link si es email o teléfono
                const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(item);
                const isPhone = /^[\d\s()+-]{6,}$/.test(item);
                if (isEmail) return html`<li><a href="mailto:${item}">${item}</a></li>`;
                if (isPhone) return html`<li><a href="tel:${item.replace(/\s+/g,'')}">${item}</a></li>`;
                return html`<li>${item}</li>`;
              })}
            </ul>
          </div>
        </div>

        <hr />

        <div class="footer-bottom">
          <span>${this.signature}</span>
          <div class="payment-methods" aria-label="Métodos de pago">
            ${this.paymentLogos.map((src) => html`<img src=${src} alt="Método de pago" />`)}
          </div>
        </div>
      </footer>
    `;
  }
}

customElements.define('espe-footer', EspeFooter);
