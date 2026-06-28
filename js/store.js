/* ============================================================
   STORE.JS — lógica de la tienda (carrito, quick view, cuenta, checkout)
   Estado en localStorage. Datos desde data.js (DB global).
   ============================================================ */
(function () {
  'use strict';

  // ---------- Estado ----------
  let cart = load('agg_cart', []);            // [{id, qty}]
  let user = load('agg_user', null);          // {name, email}
  let activeFilter = 'todos';
  let searchTerm = '';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  function load(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } }
  function save(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  const prod = (id) => PRODUCTS.find(p => p.id === id);

  // Top vendidos (para badges + orden por defecto)
  const TOP_IDS = [...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 3).map(p => p.id);

  // ---------- Íconos ----------
  function hydrateIcons(root = document) {
    $$('[data-icon]', root).forEach(el => { if (!el.dataset.done) { el.innerHTML = icon(el.dataset.icon); el.dataset.done = '1'; } });
  }

  // ---------- Estado de stock ----------
  function statusOf(p) {
    if (p.onOrder || p.stock === 0) return { cls: 'tag-magenta', text: 'Bajo pedido' };
    if (p.stock <= 2) return { cls: 'tag-danger', text: 'Últimas unidades' };
    if (p.stock <= 6) return { cls: 'tag-warn', text: 'Pocas unidades' };
    return null;
  }

  // ---------- Render categorías (tarjetas e-commerce con conteo) ----------
  function renderCats() {
    const host = $('#catsGrid'); if (!host) return;
    host.innerHTML = CATEGORIES.map(c => {
      const n = PRODUCTS.filter(p => p.cat === c.id).length;
      return `
      <a class="ccard reveal" data-filter="${c.id}" href="#catalogo">
        <div class="ccard__top">
          <div class="ccard__ic">${icon(c.icon)}</div>
          <span class="ccard__arrow">${icon('arrowUpRight')}</span>
        </div>
        <h3>${c.name}</h3>
        <span class="ccard__count">${n} producto${n !== 1 ? 's' : ''}</span>
      </a>`;
    }).join('');
  }

  // ---------- Render filtros ----------
  function renderFilters() {
    const host = $('#filters'); if (!host) return;
    const all = [{ id: 'todos', name: 'Todos' }, ...CATEGORIES];
    host.innerHTML = all.map(c =>
      `<button class="filter ${c.id === activeFilter ? 'active' : ''}" data-filter="${c.id}">${c.name}</button>`
    ).join('');
  }

  // ---------- Render productos ----------
  function visibleProducts() {
    let list = [...PRODUCTS].sort((a, b) => b.sold - a.sold);
    if (activeFilter !== 'todos') list = list.filter(p => p.cat === activeFilter);
    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      list = list.filter(p => (p.name + ' ' + p.brand + ' ' + p.pres).toLowerCase().includes(t));
    }
    return list;
  }
  function cardHTML(p) {
    const st = statusOf(p);
    const badges = [];
    if (TOP_IDS.includes(p.id)) badges.push(`<span class="tag tag-lime dot">Más vendido</span>`);
    else if (p.oldPrice) badges.push(`<span class="tag tag-magenta">Oferta</span>`);
    if (st) badges.push(`<span class="tag ${st.cls}">${st.text}</span>`);
    const sold = !p.onOrder && p.stock === 0;
    return `
      <article class="pcard" data-id="${p.id}">
        <div class="pcard__media">
          <img class="pcard__img" src="assets/img/products/${p.id}.jpg" alt="${p.name}" loading="lazy">

          <div class="pcard__badges">${badges.join('')}</div>
          <button class="pcard__fav" data-fav="${p.id}" aria-label="Favorito">${icon('heart')}</button>
          <div class="pcard__add">
            <button class="btn ${sold ? 'btn-dark' : 'btn-primary'} btn-block btn-sm" data-add="${p.id}">
              ${sold ? 'Encargar' : 'Agregar'} <span class="btn__ic">${icon(sold ? 'clock' : 'plus')}</span>
            </button>
          </div>
        </div>
        <div class="pcard__body">
          <span class="pcard__brand">${p.brand} · ${p.pres}</span>
          <h3 class="pcard__name">${p.name}</h3>
          <div class="stars">${'★'.repeat(Math.round(p.rating))}<span class="muted" style="color:var(--ink-faint)"> ${p.rating}</span></div>
          <div class="pcard__foot">
            <span class="price">${money(p.price)}${p.oldPrice ? `<s>${money(p.oldPrice)}</s>` : ''}</span>
          </div>
        </div>
      </article>`;
  }
  function renderProducts() {
    const host = $('#productGrid'); if (!host) return;
    const list = visibleProducts();
    host.innerHTML = list.length
      ? list.map(cardHTML).join('')
      : `<div class="cart-empty" style="grid-column:1/-1"><div class="em">🔎</div><p>No encontramos productos con esa búsqueda.</p></div>`;
    observeReveal();
  }

  // ---------- Reseñas ----------
  function renderReviews() {
    const host = $('#reviews'); if (!host) return;
    host.innerHTML = REVIEWS.map(r => `
      <div class="review reveal">
        <div class="stars" style="font-size:.95rem">★★★★★</div>
        <p>“${r.text}”</p>
        <div><div style="font-weight:600">${r.name}</div><div class="muted" style="font-size:.82rem">${r.pet}</div></div>
      </div>`).join('');
  }

  // ---------- Carrito ----------
  const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);
  const subtotal = () => cart.reduce((s, i) => s + (prod(i.id)?.price || 0) * i.qty, 0);
  const shipping = () => { const s = subtotal(); return s === 0 || s >= 60000 ? 0 : 4500; };

  function addToCart(id, qty = 1) {
    const item = cart.find(i => i.id === id);
    if (item) item.qty += qty; else cart.push({ id, qty });
    persistCart();
    const p = prod(id);
    toast(`${p.emoji} ${p.name} agregado`, 'check');
    bump();
  }
  function setQty(id, delta) {
    const item = cart.find(i => i.id === id); if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
    persistCart();
  }
  function removeItem(id) { cart = cart.filter(i => i.id !== id); persistCart(); }
  function persistCart() { save('agg_cart', cart); renderCount(); renderCart(); }

  function renderCount() {
    const el = $('#cartCount'); if (!el) return;
    const n = cartCount();
    el.textContent = n;
    el.classList.toggle('show', n > 0);
  }
  function bump() {
    const el = $('#cartCount'); if (!el) return;
    el.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.22,.61,.36,1)' });
  }
  function renderCart() {
    const body = $('#cartBody'), foot = $('#cartFoot'); if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<div class="cart-empty"><div class="em">🛒</div><p>Tu carrito está vacío.<br>Sumá productos del catálogo.</p></div>`;
      foot.innerHTML = `<button class="btn btn-ghost btn-block" data-close-cart>Seguir comprando</button>`;
      hydrateIcons(foot); return;
    }
    body.innerHTML = cart.map(i => {
      const p = prod(i.id);
      return `<div class="citem">
        <div class="citem__media">${p.emoji}</div>
        <div>
          <div class="citem__brand">${p.brand}</div>
          <div class="citem__name">${p.name}</div>
          <div class="qty">
            <button data-dec="${p.id}">${icon('minus')}</button>
            <span>${i.qty}</span>
            <button data-inc="${p.id}">${icon('plus')}</button>
          </div>
        </div>
        <div>
          <div class="citem__price">${money(p.price * i.qty)}</div>
          <div class="citem__rm" data-rm="${p.id}">Quitar</div>
        </div>
      </div>`;
    }).join('');
    const ship = shipping();
    foot.innerHTML = `
      <div class="summary-row"><span>Subtotal</span><span>${money(subtotal())}</span></div>
      <div class="summary-row"><span>Envío ${ship === 0 ? '<b style="color:var(--ok)">gratis</b>' : '· Oberá'}</span><span>${ship === 0 ? '$0' : money(ship)}</span></div>
      <div class="summary-row total"><span>Total</span><span>${money(subtotal() + ship)}</span></div>
      <button class="btn btn-primary btn-block btn-lg" id="checkoutBtn" style="margin-top:14px">Pagar con Mercado Pago <span class="btn__ic">${icon('arrowRight')}</span></button>
      <div class="mp-badge">${icon('shield')} Pago seguro con <b>Mercado&nbsp;Pago</b></div>`;
    hydrateIcons(body); hydrateIcons(foot);
  }

  // ---------- Quick view ----------
  function openQuick(id) {
    const p = prod(id); if (!p) return;
    const st = statusOf(p);
    const sold = p.onOrder || p.stock === 0;
    $('#qvContent').innerHTML = `
      <div class="qv__media"><img class="qv-photo" src="assets/img/products/${p.id}.jpg" alt="${p.name}">
        ${st ? `<span class="tag ${st.cls}" style="position:absolute;top:18px;left:18px">${st.text}</span>` : ''}
      </div>
      <div class="qv__info">
        <span class="label">${p.brand} · ${p.pres}</span>
        <h2>${p.name}</h2>
        <div class="stars">${'★'.repeat(Math.round(p.rating))} <span class="muted">${p.rating} · ${p.sold} vendidos</span></div>
        <div class="qv__price">${money(p.price)} ${p.oldPrice ? `<s style="font-family:var(--font-sans);font-size:1rem;color:var(--ink-faint)">${money(p.oldPrice)}</s>` : ''}</div>
        <p class="qv__desc">${p.desc}</p>
        <ul class="qv__feats">${p.feats.map(f => `<li>${icon('check')} ${f}</li>`).join('')}</ul>
        <button class="btn ${sold ? 'btn-dark' : 'btn-primary'} btn-block btn-lg" data-add="${p.id}" data-from-qv>
          ${sold ? 'Encargar este producto' : 'Agregar al carrito'} <span class="btn__ic">${icon(sold ? 'clock' : 'cart')}</span>
        </button>
        <div class="mp-badge">${icon('truck')} Envío en 24 h en Oberá · Retiro en local</div>
      </div>`;
    show('#qvModal');
  }

  // ---------- Cuenta ----------
  function renderAuth() {
    const host = $('#authContent');
    if (user) {
      host.innerHTML = `
        <span class="label">Mi cuenta</span>
        <h2>Hola, ${user.name.split(' ')[0]} 👋</h2>
        <p class="muted" style="margin-bottom:20px">${user.email}</p>
        <div class="card" style="padding:18px;margin-bottom:14px">
          <div class="label" style="margin-bottom:10px">Tus pedidos</div>
          ${ORDERS.slice(0, 3).map(o => `<div class="summary-row"><span>#${o.id} · ${o.date}</span><span class="tag ${o.status === 'Entregado' ? 'tag-ok' : 'tag-magenta'}">${o.status}</span></div>`).join('')}
        </div>
        <button class="btn btn-ghost btn-block" id="logoutBtn">Cerrar sesión</button>`;
      hydrateIcons(host); return;
    }
    host.innerHTML = `
      <span class="label">Cuenta sencilla</span>
      <h2 id="authTitle">Ingresá a tu cuenta</h2>
      <div class="tabs">
        <button class="active" data-tab="login">Ingresar</button>
        <button data-tab="register">Crear cuenta</button>
      </div>
      <form id="authForm">
        <div class="field" id="nameField" style="display:none">
          <label>Nombre y apellido</label>
          <input class="input" name="name" placeholder="Tu nombre" autocomplete="name">
        </div>
        <div class="field">
          <label>Email</label>
          <input class="input" name="email" type="email" placeholder="tu@email.com" required autocomplete="email">
        </div>
        <div class="field">
          <label>Contraseña</label>
          <input class="input" name="pass" type="password" placeholder="••••••••" required>
        </div>
        <button class="btn btn-primary btn-block btn-lg" type="submit">Ingresar</button>
      </form>
      <p class="login-hint">Prototipo: ingresá con cualquier dato. No se guarda nada real.</p>`;
  }

  // ---------- Checkout ----------
  let coData = { method: 'envio' };
  const coTotals = () => { const sub = subtotal(); const ship = coData.method === 'retiro' ? 0 : shipping(); return { sub, ship, total: sub + ship }; };

  function checkout() {                 // abre el flujo de compra
    if (!cart.length) return;
    coData = { method: 'envio' };
    closeCart();
    renderCoStep1();
    show('#coModal');
  }
  function coStepper(active) {
    const step = (n, label) => `<span class="${n <= active ? 'on' : ''}"><i>${n < active ? '✓' : n}</i> ${label}</span>`;
    return `<div class="co__head"><div class="co__steps">${step(1, 'Datos')}<span class="ln"></span>${step(2, 'Pago')}<span class="ln"></span>${step(3, 'Listo')}</div></div>`;
  }
  function renderCoStep1() {
    const t = coTotals();
    $('#coContent').innerHTML = coStepper(1) + `
      <div class="co__body">
        <h2>¿Cómo lo recibís?</h2>
        <form id="coForm">
          <div class="co__method">
            <label><input type="radio" name="metodo" value="envio" ${coData.method === 'envio' ? 'checked' : ''}><div><div class="t">Envío a domicilio</div><div class="s">Oberá y zona · ${shipping() === 0 ? 'gratis' : money(4500)}</div></div></label>
            <label><input type="radio" name="metodo" value="retiro" ${coData.method === 'retiro' ? 'checked' : ''}><div><div class="t">Retiro en el local</div><div class="s">Sin costo</div></div></label>
          </div>
          <div class="field"><label>Nombre y apellido</label><input class="input" name="nombre" placeholder="Tu nombre" required value="${user ? user.name : ''}"></div>
          <div class="field"><label>Email</label><input class="input" type="email" name="email" placeholder="tu@email.com" required value="${user ? user.email : ''}"></div>
          <div class="field"><label>Teléfono / WhatsApp</label><input class="input" name="tel" placeholder="+54 376 ..." required></div>
          <div id="coAddr" ${coData.method === 'retiro' ? 'style="display:none"' : ''}>
            <div class="field"><label>Dirección</label><input class="input" name="dir" placeholder="Calle y número"></div>
            <div class="field"><label>Localidad</label><input class="input" name="loc" value="Oberá"></div>
          </div>
          <div class="co__sum">
            <div class="summary-row"><span>Subtotal</span><span>${money(t.sub)}</span></div>
            <div class="summary-row"><span>Envío</span><span id="coShip">${t.ship === 0 ? 'Gratis' : money(t.ship)}</span></div>
            <div class="summary-row total" style="font-size:1.25rem"><span>Total</span><span id="coTotal">${money(t.total)}</span></div>
          </div>
          <button class="btn btn-primary btn-block btn-lg" type="submit">Ir a pagar <span class="btn__ic">${icon('arrowRight')}</span></button>
        </form>
      </div>`;
    hydrateIcons($('#coContent'));
  }
  function renderCoStep2() {
    const t = coTotals();
    $('#coContent').innerHTML = coStepper(2) + `
      <div class="co__body">
        <div class="mp">
          <div class="mp__bar">${icon('card')} Mercado Pago</div>
          <div class="mp__amount">${money(t.total)}</div>
          <div class="muted" style="font-size:.84rem">Pagás a Agroveterinaria Gross</div>
          <div class="mp__card">
            <div class="field"><label>Número de tarjeta</label><input class="input" value="•••• •••• •••• 4509" readonly></div>
            <div style="display:flex;gap:10px">
              <div class="field" style="flex:1"><label>Vence</label><input class="input" value="08/29" readonly></div>
              <div class="field" style="flex:1"><label>CVV</label><input class="input" value="•••" readonly></div>
            </div>
            <div class="field" style="margin-bottom:6px"><label>Cuotas</label><select class="select"><option>1 pago de ${money(t.total)}</option><option>3 cuotas sin interés</option><option>6 cuotas sin interés</option></select></div>
          </div>
          <button class="btn btn-block btn-lg" id="coPay" style="--bg:#009ee3;--fg:#fff">Pagar ${money(t.total)}</button>
          <button class="btn btn-ghost btn-block btn-sm" id="coBack" style="margin-top:8px">← Volver a los datos</button>
          <p class="login-hint">Pago de prueba — no se cobra nada real.</p>
        </div>
      </div>`;
    hydrateIcons($('#coContent'));
  }
  function renderCoStep3() {
    const t = coTotals();
    const code = 'GR-' + Math.floor(1088 + Math.random() * 60);
    $('#coContent').innerHTML = coStepper(3) + `
      <div class="co__body center">
        <div style="font-size:3.4rem">✅</div>
        <span class="label no-dash" style="justify-content:center">Pago aprobado</span>
        <h2 style="font-family:var(--font-display);font-weight:700;font-size:1.7rem;margin:8px 0 2px">¡Gracias por tu compra!</h2>
        <p class="muted">Pedido <b>#${code}</b> confirmado y pagado con Mercado Pago.</p>
        <div class="co__sum" style="text-align:left;margin:18px 0">
          <div class="summary-row total" style="border:none;padding:0;font-size:1.3rem"><span>Total</span><span>${money(t.total)}</span></div>
          <div class="summary-row" style="margin-top:8px"><span>${coData.method === 'retiro' ? 'Retiro en el local' : 'Entrega'}</span><span>${coData.method === 'retiro' ? 'Te avisamos cuando esté' : '24–48 h · Oberá'}</span></div>
        </div>
        <button class="btn btn-primary btn-block btn-lg" id="coDone">Seguir comprando</button>
        <p class="login-hint">Te enviaremos las novedades del envío por email.</p>
      </div>`;
    hydrateIcons($('#coContent'));
    cart = []; persistCart();
  }

  // ---------- Toast ----------
  function toast(msg, ic = 'check') {
    const host = $('#toastHost');
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `${icon(ic)} <span>${msg}</span>`;
    host.appendChild(t);
    setTimeout(() => { t.style.animation = 'toast-in .3s reverse forwards'; setTimeout(() => t.remove(), 300); }, 2200);
  }

  // ---------- Modales / overlay ----------
  function show(sel) { $(sel)?.classList.add('show'); document.body.style.overflow = 'hidden'; }
  function hide(sel) {
    $(sel)?.classList.remove('show');
    if (!$$('.modal.show').length && !$('#cartDrawer')?.classList.contains('show')) document.body.style.overflow = '';
  }
  function openCart() { renderCart(); $('#cartDrawer').classList.add('show'); $('#overlay').classList.add('show'); document.body.style.overflow = 'hidden'; }
  function closeCart() { $('#cartDrawer').classList.remove('show'); hide('#overlay'); }

  // ---------- Reveal ----------
  let io;
  function observeReveal() {
    io = io || new IntersectionObserver((es) => es.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        const sibs = [...(el.parentElement?.children || [])].filter(c => c.classList.contains('reveal'));
        const idx = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = Math.min(idx * 70, 420) + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      }
    }), { threshold: .12 });
    $$('.reveal:not(.in)').forEach(el => io.observe(el));
  }

  // ---------- Búsqueda ----------
  function toggleSearch() {
    let bar = $('#searchBar');
    if (bar) { bar.remove(); searchTerm = ''; renderProducts(); return; }
    bar = document.createElement('div');
    bar.id = 'searchBar';
    bar.style.cssText = 'margin-bottom:18px';
    bar.innerHTML = `<input class="input" id="searchInput" placeholder="Buscar producto, marca o presentación…" style="max-width:520px">`;
    $('#filters').before(bar);
    const inp = $('#searchInput');
    inp.focus();
    inp.addEventListener('input', () => { searchTerm = inp.value.trim(); renderProducts(); });
    document.querySelector('#catalogo').scrollIntoView({ behavior: 'smooth' });
  }

  // ---------- Eventos globales ----------
  function wire() {
    // Delegación de clicks
    document.addEventListener('click', (e) => {
      const t = e.target;
      const add = t.closest('[data-add]');
      const fav = t.closest('[data-fav]');
      const card = t.closest('.pcard');
      const filterEl = t.closest('[data-filter]');
      const dec = t.closest('[data-dec]'), inc = t.closest('[data-inc]'), rm = t.closest('[data-rm]');

      if (add) { e.preventDefault(); e.stopPropagation(); addToCart(add.dataset.add); if (add.dataset.fromQv !== undefined) hide('#qvModal'); return; }
      if (fav) { e.preventDefault(); e.stopPropagation(); fav.style.color = 'var(--magenta)'; toast('Guardado en favoritos', 'heart'); return; }
      if (dec) { setQty(dec.dataset.dec, -1); return; }
      if (inc) { setQty(inc.dataset.inc, 1); return; }
      if (rm) { removeItem(rm.dataset.rm); return; }
      if (filterEl) {
        e.preventDefault();
        activeFilter = filterEl.dataset.filter;
        searchTerm = ''; $('#searchBar')?.remove();
        renderFilters(); renderProducts();
        document.querySelector('#catalogo').scrollIntoView({ behavior: 'smooth' });
        return;
      }
      if (card) { openQuick(card.dataset.id); return; }
      if (t.closest('[data-close-cart]')) { closeCart(); return; }
    });

    $('#btnCart').addEventListener('click', openCart);
    $('#closeCart').addEventListener('click', closeCart);
    $('#overlay').addEventListener('click', () => { closeCart(); });
    $('#btnSearch').addEventListener('click', toggleSearch);
    $('#qvClose').addEventListener('click', () => hide('#qvModal'));
    $('#authClose').addEventListener('click', () => hide('#authModal'));
    $('#coClose')?.addEventListener('click', () => hide('#coModal'));
    // Menú mobile
    $('#navBurger')?.addEventListener('click', (e) => { e.stopPropagation(); $('#navMobile')?.classList.toggle('open'); });
    $$('#navMobile a').forEach(a => a.addEventListener('click', () => $('#navMobile')?.classList.remove('open')));
    document.addEventListener('click', (e) => { if (!e.target.closest('#navMobile') && !e.target.closest('#navBurger')) $('#navMobile')?.classList.remove('open'); });
    // Cerrar al tocar el fondo difuminado
    $$('.modal').forEach(m => m.addEventListener('click', (e) => { if (e.target === m) hide('#' + m.id); }));
    $('#btnAccount').addEventListener('click', () => { renderAuth(); show('#authModal'); });
    $('#footAccount')?.addEventListener('click', (e) => { e.preventDefault(); renderAuth(); show('#authModal'); });

    // Checkout (delegado porque los botones se re-renderizan)
    document.addEventListener('click', (e) => {
      if (e.target.closest('#checkoutBtn')) checkout();
      if (e.target.closest('#okClose')) hide('#okModal');
      if (e.target.closest('#coPay')) renderCoStep3();
      if (e.target.closest('#coBack')) renderCoStep1();
      if (e.target.closest('#coDone')) hide('#coModal');
    });
    document.addEventListener('change', (e) => {
      if (e.target.name === 'metodo') {
        coData.method = e.target.value;
        const addr = $('#coAddr'); if (addr) addr.style.display = coData.method === 'retiro' ? 'none' : '';
        const t = coTotals();
        if ($('#coShip')) $('#coShip').textContent = t.ship === 0 ? 'Gratis' : money(t.ship);
        if ($('#coTotal')) $('#coTotal').textContent = money(t.total);
      }
    });

    // Auth (delegado)
    document.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-tab]');
      if (tab) {
        $$('.auth .tabs button').forEach(b => b.classList.toggle('active', b === tab));
        const reg = tab.dataset.tab === 'register';
        $('#nameField').style.display = reg ? 'block' : 'none';
        $('#authTitle').textContent = reg ? 'Creá tu cuenta' : 'Ingresá a tu cuenta';
        $('#authForm [type=submit]').textContent = reg ? 'Crear cuenta' : 'Ingresar';
        return;
      }
      if (e.target.closest('#logoutBtn')) { user = null; save('agg_user', null); renderAuth(); toast('Sesión cerrada', 'check'); }
    });
    document.addEventListener('submit', (e) => {
      if (e.target.id === 'authForm') {
        e.preventDefault();
        const fd = new FormData(e.target);
        user = { name: fd.get('name') || 'Cliente Gross', email: fd.get('email') };
        save('agg_user', user);
        renderAuth();
        toast(`¡Bienvenido/a, ${user.name.split(' ')[0]}!`, 'check');
      }
      if (e.target.id === 'coForm') {
        e.preventDefault();
        coData.method = new FormData(e.target).get('metodo') || coData.method;
        renderCoStep2();
      }
    });

    // Escape cierra todo
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeCart(); ['#qvModal', '#authModal', '#okModal', '#coModal'].forEach(hide); $('#navMobile')?.classList.remove('open'); }
    });
  }

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', () => {
    hydrateIcons();
    renderCats();
    renderFilters();
    renderProducts();
    renderReviews();
    renderCount();
    observeReveal();
    wire();
  });
})();
