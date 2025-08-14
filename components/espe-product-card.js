// components/espe-product-card.js
import { LitElement, html, css } from 'lit';

export class EspeProductCard extends LitElement {
  static properties = {
    // Atributos (kebab-case en HTML)
    tema: { type: String, reflect: true },                     // "claro" | "oscuro"  (opcional)
    title: { type: String },                                   // Título del producto
    description: { type: String },                             // Descripción
    price: { type: String },                                   // Ej. "$15.99"
    status: { type: String },                                  // "Disponible" | "Sin stock"
    buttonTheme: { type: String, attribute: 'button-theme' },  // "green" | "yellow"
    imageUrl: { type: String, attribute: 'image-url' }         // URL de imagen
  };

  constructor() {
    super();
    this.tema = undefined; // si no se define, respeta prefers-color-scheme
    this.title = 'Producto Genérico';
    this.description = 'Este es un producto de ejemplo para tu tienda.';
    this.price = '$00.00';
    this.status = 'Disponible';
    this.buttonTheme = 'green';
    this.imageUrl = '';
  }

  static styles = css`
    :host {
      display: block;
      font-family: 'Arial', 'Roboto', sans-serif;
      --card-bg: #ffffff;
      --text-color: #333;
      --muted-text: #666;
      --border-color: #eee;
      --btn-green-bg: #2e7d5f;
      --btn-yellow-bg: #f9be01;
      --btn-yellow-text: #000;
      --btn-green-text: #fff;
      color: var(--text-color);
    }

    /* Tema oscuro forzado por atributo */
    :host([tema="oscuro"]) {
      --card-bg: #1e1e1e;
      --text-color: #f0f0f0;
      --muted-text: #aaa;
      --border-color: #333;
      --btn-yellow-text: #111;
    }

    /* Oscuro por preferencia del SO, si no se setea [tema] */
    @media (prefers-color-scheme: dark) {
      :host(:not([tema])) {
        --card-bg: #1e1e1e;
        --text-color: #f0f0f0;
        --muted-text: #aaa;
        --border-color: #333;
        --btn-yellow-text: #111;
      }
    }

    .card {
      display: flex;
      flex-direction: column;
      background-color: var(--card-bg);
      border-radius: 16px;
      box-shadow: 0 3px 4px rgba(0,0,0,0.1);
      overflow: hidden;
      width: 280px;
      border: 1px solid var(--border-color);
    }

    .image-placeholder {
      background-color: #bbb;
      height: 200px;
      position: relative;
    }

    .card-image {
      object-fit: cover;
      width: 100%;
      height: 100%;
      display: block;
    }

    .options-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      background-color: var(--btn-green-bg);
      border-radius: 50%;
      width: 32px;
      height: 32px;
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      cursor: pointer;
      border: none;
    }

    .options-btn:hover { filter: brightness(0.95); }

    .content { padding: 16px; }

    .title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .title {
      font-weight: bold;
      font-size: 1.1rem;
      line-height: 1.2;
    }

    .badge {
      font-size: 0.8rem;
      padding: 2px 8px;
      border-radius: 12px;
      border: 1px solid;
      white-space: nowrap;
    }
    .badge.green { color: #006B53; border-color: #006B53; }
    .badge.red { color: #E63329; border-color: #E63329; }

    .description {
      font-size: 0.9rem;
      color: var(--muted-text);
      margin: 10px 0;
    }

    .price {
      font-size: 1rem;
      font-weight: bold;
      margin-bottom: 12px;
    }

    .button-area {
      border-top: 1px solid var(--border-color);
      text-align: center;
      border-bottom-left-radius: 16px;
      border-bottom-right-radius: 16px;
    }

    .btn {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 10px;
      border: none;
      border-radius: 0;
      width: 100%;
      font-weight: bold;
      cursor: pointer;
      font-size: 0.9rem;
      gap: 6px;
      color: inherit;
    }

    .btn:hover { filter: brightness(0.95); }

    .btn.green { background-color: var(--btn-green-bg); color: var(--btn-green-text); }
    .btn.yellow { background-color: var(--btn-yellow-bg); color: var(--btn-yellow-text); }

    .btn svg { width: 20px; height: 20px; }
    .btn svg path { stroke: currentColor; fill: currentColor; }
  `;

  #handleAddToCart() {
    this.dispatchEvent(
      new CustomEvent('add-to-cart', {
        bubbles: true,
        composed: true,
        detail: {
          title: this.title,
          price: this.price,
          status: this.status,
          imageUrl: this.imageUrl
        }
      })
    );
  }

  render() {
    const btnClass = this.buttonTheme === 'yellow' ? 'btn yellow' : 'btn green';
    const badgeClass = this.status === 'Disponible' ? 'badge green' : 'badge red';

    return html`
      <div class="card" role="group" aria-label=${this.title}>
        <div class="image-placeholder">
          ${this.imageUrl
            ? html`<img src=${this.imageUrl} alt="Imagen de ${this.title}" class="card-image" />`
            : null}
          <button class="options-btn" aria-label="Opciones">⋮</button>
        </div>

        <div class="content">
          <div class="title-row">
            <span class="title">${this.title}</span>
            <span class=${badgeClass}>${this.status}</span>
          </div>
          <div class="description">${this.description}</div>
          <div class="price">${this.price}</div>
        </div>

        <div class="button-area">
          <button class=${btnClass} @click=${this.#handleAddToCart} aria-label="Agregar ${this.title} al carrito">
            Agregar al carrito
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19.5 22C20.3284 22 21 21.3284 21 20.5C21 19.6716 20.3284 19 19.5 19C18.6716 19 18 19.6716 18 20.5C18 21.3284 18.6716 22 19.5 22Z"/>
              <path d="M9.5 22C10.3284 22 11 21.3284 11 20.5C11 19.6716 10.3284 19 9.5 19C8.67157 19 8 19.6716 8 20.5C8 21.3284 8.67157 22 9.5 22Z"/>
              <path d="M16.5 4H22L20 15H15.5M16.5 4L15.5 15M16.5 4H10.75M15.5 15H11.5M10.75 4H5L7 15H11.5M10.75 4L11.5 15"/>
              <path d="M5 4C4.83333 3.33333 4 2 2 2"/>
              <path d="M20 15H7H5.23077C3.44646 15 2.5 15.7812 2.5 17C2.5 18.2188 3.44646 19 5.23077 19H19.5"/>
            </svg>
          </button>
        </div>
      </div>
    `;
  }
}

customElements.define('espe-product-card', EspeProductCard);
