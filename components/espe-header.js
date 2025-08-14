// components/espe-header.js
import { LitElement, html, css } from 'lit';

/** Utilidades para parsear atributos a arrays */
const parseArray = (val, mapFn = (x) => x) => {
  if (!val) return [];
  try {
    const arr = JSON.parse(val);
    return Array.isArray(arr) ? arr.map(mapFn) : [];
  } catch {
    return String(val)
      .split('|')
      .map(s => s.trim())
      .filter(Boolean)
      .map(mapFn);
  }
};
const parseCategory = (s) => {
  const [label, link = '#'] = s.split(':');
  return { label: (label || '').trim(), link: (link || '#').trim() };
};

export class EspeHeaderBar extends LitElement {
  static properties = {
    logoSrc: { type: String, attribute: 'logo-src' },
    categories: {
      attribute: 'categories',
      converter: { fromAttribute: (val) => parseArray(val, parseCategory) }
    },
    loginUrl: { type: String, attribute: 'login-url' },
    signupUrl: { type: String, attribute: 'signup-url' },
    // NUEVO: recibiendo el conteo del carrito como atributo
    cartCount: { type: Number, attribute: 'cart-count', reflect: true }
  };

  constructor() {
    super();
    this.logoSrc = '';
    this.categories = [];
    this.loginUrl = '#';
    this.signupUrl = '#';
    this.cartCount = 0;
  }

  static styles = css`
    :host {
      display: block;
      font-family: 'Arial', 'Roboto', sans-serif;
      background-color: var(--header-bg, #ffffff);
      color: var(--header-text, #000000);
      padding: 20px 60px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      --color-primary: #006935;
      --color-accent: #FFE700;
      --color-link: #000000;
      --color-divider: #00000020;
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .logo-nav {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex-wrap: wrap;
      min-width: 250px;
    }

    .logo { height: 50px; }

    nav { display: flex; gap: 1rem; flex-wrap: wrap; }
    nav a {
      text-decoration: none;
      color: var(--color-link);
      font-weight: 500;
      padding: 0 16px;
      border-right: 1px solid var(--color-divider);
    }
    nav a:last-child { border-right: none; }

    .right {
      display:flex; align-items:center; gap: 1rem; flex-wrap: wrap;
    }

    .search { max-width: 350px; width: 100%; }

    .buttons { display: flex; gap: .75rem; }
    .buttons a {
      padding: 6px 16px;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
      border: 2px solid;
      transition: filter .2s ease;
      line-height: 1.2;
    }
    .buttons a:hover { filter: brightness(.95); }
    .buttons a.login { color: var(--color-primary); border-color: var(--color-primary); }
    .buttons a.signup { color: var(--color-accent); border-color: var(--color-accent); }

    /* Carrito */
    .cart {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px; height: 40px;
      border-radius: 10px;
      border: 2px solid var(--color-primary);
      color: var(--color-primary);
      background: transparent;
      cursor: pointer;
    }
    .badge {
      position: absolute;
      top: -7px; right: -7px;
      min-width: 20px; height: 20px;
      padding: 0 6px;
      display: inline-flex; align-items: center; justify-content: center;
      background: #e11; color: #fff;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 700;
    }
    .badge[hidden] { display: none; }

    @media (max-width: 768px) {
      header { flex-direction: column; align-items: flex-start; }
      .logo-nav { flex-direction: row; align-items: center; }
      .right { width: 100%; align-items: stretch; }
      .search { max-width: 100%; }
    }
  `;

  render() {
    const count = Number(this.cartCount || 0);
    return html`
      <header>
        <div class="logo-nav">
          ${this.logoSrc
            ? html`<img class="logo" src=${this.logoSrc} alt="Logo ESPE" />`
            : html`<strong>ESPE</strong>`}
          <nav aria-label="Categorías">
            ${this.categories.map(
              (cat) => html`<a href=${cat.link} aria-label=${cat.label}>${cat.label}</a>`
            )}
          </nav>
        </div>

        <div class="right">
          <div class="search"><slot name="search"></slot></div>
          <div class="buttons" role="group" aria-label="Acciones">
            <a class="login" href=${this.loginUrl}>Login</a>
            <a class="signup" href=${this.signupUrl}>Sign up</a>
          </div>
          <button class="cart" aria-label="Carrito">
            <!-- ícono carrito muy simple -->
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M6 6h14l-2 9H8L6 6Z" stroke="currentColor" stroke-width="1.8" fill="none"/>
              <circle cx="9" cy="20" r="1.6" fill="currentColor"></circle>
              <circle cx="18" cy="20" r="1.6" fill="currentColor"></circle>
            </svg>
            <span class="badge" ?hidden=${count <= 0}>${count}</span>
          </button>
        </div>
      </header>
    `;
  }
}

customElements.define('espe-header', EspeHeaderBar);
