// app.js
// ================== Constantes de almacenamiento ==================
const KEYS = {
  HABITS: 'pwa-showcase.habits',
  CART: 'pwa-showcase.cart'
};

// ================== Estado ==================
const state = {
  // Hábitos
  habits: JSON.parse(localStorage.getItem(KEYS.HABITS) || '[]'),
  q: '',
  // Carrito
  cart: JSON.parse(localStorage.getItem(KEYS.CART) || '[]')
};

// Helpers persistencia
const saveHabits = () => localStorage.setItem(KEYS.HABITS, JSON.stringify(state.habits));
const saveCart = () => localStorage.setItem(KEYS.CART, JSON.stringify(state.cart));

// ================== UI: Tracker de Hábitos ==================
const cards = document.getElementById('cards');
const empty = document.getElementById('emptyState');

function createHabitCard({ id, title, done }) {
  const card = document.createElement('div');
  card.className = 'card';

  const h3 = document.createElement('h3');
  h3.textContent = title;

  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.dataset.action = 'toggle';
  checkbox.dataset.id = id;
  checkbox.checked = !!done;

  const span = document.createElement('span');
  span.textContent = ' Completado';

  label.appendChild(checkbox);
  label.appendChild(span);

  const btnWrap = document.createElement('div');
  btnWrap.style.cssText = 'margin-top:8px; display:flex; gap:8px;';

  const del = document.createElement('button');
  del.textContent = 'Eliminar';
  del.dataset.action = 'delete';
  del.dataset.id = id;

  btnWrap.appendChild(del);

  card.appendChild(h3);
  card.appendChild(label);
  card.appendChild(btnWrap);
  return card;
}

function renderHabits() {
  if (!cards) return;
  cards.innerHTML = '';
  const list = state.habits
    .filter(h => h.title.toLowerCase().includes(state.q))
    .sort((a,b) => a.done - b.done || a.title.localeCompare(b.title));

  if (!list.length) {
    if (empty) empty.style.display = 'block';
  } else {
    if (empty) empty.style.display = 'none';
    const fragment = document.createDocumentFragment();
    list.forEach(h => fragment.appendChild(createHabitCard(h)));
    cards.appendChild(fragment);
  }
}

// Inicializa render de hábitos
renderHabits();

// Eventos UI hábitos
const addBtn = document.getElementById('addBtn');
if (addBtn) {
  addBtn.addEventListener('click', () => {
    const input = document.getElementById('newHabit');
    const title = (input?.value || '').trim();
    if (!title) return;
    state.habits.push({ id: crypto.randomUUID(), title, done: false });
    input.value = '';
    saveHabits();
    renderHabits();
  });
}

const clearDoneBtn = document.getElementById('clearDoneBtn');
if (clearDoneBtn) {
  clearDoneBtn.addEventListener('click', () => {
    state.habits = state.habits.filter(h => !h.done);
    saveHabits();
    renderHabits();
  });
}

if (cards) {
  // Delegación: toggle (change) y delete (click)
  cards.addEventListener('change', (e) => {
    const t = e.target;
    const id = t?.dataset?.id;
    const action = t?.dataset?.action;
    if (action === 'toggle' && id) {
      const item = state.habits.find(h => h.id === id);
      if (item) { item.done = !!t.checked; saveHabits(); renderHabits(); }
    }
  });

  cards.addEventListener('click', (e) => {
    const t = e.target;
    const id = t?.dataset?.id;
    const action = t?.dataset?.action;
    if (action === 'delete' && id) {
      state.habits = state.habits.filter(h => h.id !== id);
      saveHabits();
      renderHabits();
    }
  });
}

const search = document.getElementById('searchBox');
if (search) {
  search.addEventListener('input', (e) => {
    state.q = (e.target.value || '').toLowerCase();
    renderHabits();
  });
}

// ================== UI: Carrito (integración con <espe-product-card>) ==================

// Actualiza badge en el header (atributo cart-count)
function updateCartBadge() {
  const count = state.cart.reduce((acc, it) => acc + (it.qty || 1), 0);
  const header = document.querySelector('espe-header');
  if (header) header.setAttribute('cart-count', String(count));
}

// Añadir al carrito (agrega o incrementa qty)
function addToCart(item) {
  // item: { title, price, imageUrl }
  const normTitle = (item.title || '').trim();
  if (!normTitle) return;
  const existing = state.cart.find(p => p.title === normTitle);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    state.cart.push({
      title: normTitle,
      price: item.price || '',
      imageUrl: item.imageUrl || '',
      qty: 1
    });
  }
  saveCart();
  updateCartBadge();
}

// Escucha eventos de los product-cards
document.addEventListener('add-to-cart', (e) => {
  const { title, price, status, imageUrl } = e.detail || {};
  if (status && String(status).toLowerCase() !== 'disponible') {
    alert(`"${title}" no está disponible.`);
    return;
  }
  addToCart({ title, price, imageUrl });
});

// Deshabilitar botón si el producto está sin stock (y observar cambios)
function setBuyButtonStateForCard(card) {
  const btn = card?.shadowRoot?.querySelector('.button-area .btn');
  if (!btn) return;
  const isOut = String(card.getAttribute('status') || card.status || '')
    .toLowerCase() !== 'disponible';
  btn.disabled = isOut;
  btn.setAttribute('aria-disabled', isOut ? 'true' : 'false');
  btn.style.cursor = isOut ? 'not-allowed' : 'pointer';
  btn.style.opacity = isOut ? '0.6' : '1';
}

function wireProductCards() {
  const all = document.querySelectorAll('espe-product-card');
  all.forEach(card => {
    // Estado inicial del botón
    setBuyButtonStateForCard(card);

    // Observa cambios de atributos relevantes
    const mo = new MutationObserver(() => setBuyButtonStateForCard(card));
    mo.observe(card, { attributes: true, attributeFilter: ['status'] });
  });
}

// Inicializa wiring de product-cards cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    wireProductCards();
    updateCartBadge();
  });
} else {
  wireProductCards();
  updateCartBadge();
}

// ================== (Opcional) Utilidades ==================
export function formatMoney(v, locale = 'es-EC', currency = 'USD') {
  const n = Number(String(v).replace(/[^0-9.,-]/g, '').replace(',', '.'));
  if (Number.isNaN(n)) return String(v);
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(n);
}
