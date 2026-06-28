/* ============================================================
   ADMIN.JS — Panel de administración Agroveterinaria Gross
   Métricas, gráficos SVG propios, productos, pedidos, config.
   ============================================================ */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // ---------- Métricas derivadas ----------
  const last = SALES_BY_MONTH[SALES_BY_MONTH.length - 1];
  const prev = SALES_BY_MONTH[SALES_BY_MONTH.length - 2];
  const pct = (a, b) => Math.round(((a - b) / b) * 100);
  const unitsSold = PRODUCTS.reduce((s, p) => s + p.sold, 0);
  const ticket = last.revenue / last.orders;
  const activos = PRODUCTS.filter(p => p.stock > 0 && !p.onOrder).length;
  const bajoPedido = PRODUCTS.filter(p => p.onOrder || p.stock === 0).length;
  const ultimas = PRODUCTS.filter(p => p.stock > 0 && p.stock <= 2).length;
  const destacados = PRODUCTS.filter(p => p.featured).length;
  const topSellers = [...PRODUCTS].sort((a, b) => b.sold - a.sold);
  const catName = (id) => CATEGORIES.find(c => c.id === id)?.name || id;

  // ---------- Helpers UI ----------
  function hydrateIcons(root = document) {
    $$('[data-icon]', root).forEach(el => { if (!el.dataset.done) { el.innerHTML = icon(el.dataset.icon); el.dataset.done = '1'; } });
  }
  function toast(msg, ic = 'check') {
    const host = $('#toastHost');
    const t = document.createElement('div');
    t.className = 'toast'; t.innerHTML = `${icon(ic)} <span>${msg}</span>`;
    host.appendChild(t);
    setTimeout(() => { t.style.animation = 'toast-in .3s reverse forwards'; setTimeout(() => t.remove(), 300); }, 2200);
  }
  function statusTag(p) {
    if (p.onOrder || p.stock === 0) return `<span class="tag tag-magenta">Bajo pedido</span>`;
    if (p.stock <= 2) return `<span class="tag tag-danger">Última unidad</span>`;
    if (p.stock <= 6) return `<span class="tag tag-warn">Pocas</span>`;
    return `<span class="tag tag-ok">Disponible</span>`;
  }
  const orderTag = (s) => {
    const map = { 'Pagado': 'tag-lime', 'Preparando': 'tag-warn', 'Enviado': 'tag-magenta', 'Entregado': 'tag-ok', 'Pendiente': 'tag' };
    return `<span class="tag ${map[s] || 'tag'}">${s}</span>`;
  };

  // ---------- Gráficos SVG ----------
  function sparkline(values, color = 'var(--magenta)') {
    const W = 84, H = 34, max = Math.max(...values), min = Math.min(...values);
    const pts = values.map((v, i) => {
      const x = (i / (values.length - 1)) * W;
      const y = H - ((v - min) / (max - min || 1)) * (H - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function areaChart(series) {
    const W = 760, H = 260, padL = 12, padR = 12, padT = 24, padB = 30;
    const vals = series.map(d => d.revenue);
    const max = Math.max(...vals) * 1.12;
    const n = series.length;
    const X = i => padL + i * (W - padL - padR) / (n - 1);
    const Y = v => padT + (1 - v / max) * (H - padT - padB);
    const line = series.map((d, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(d.revenue).toFixed(1)}`).join(' ');
    const area = `${line} L${X(n - 1).toFixed(1)} ${H - padB} L${X(0).toFixed(1)} ${H - padB} Z`;
    const grid = [0.25, 0.5, 0.75, 1].map(g => {
      const y = padT + g * (H - padT - padB);
      return `<line class="grid-line" x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}"/>`;
    }).join('');
    const dots = series.map((d, i) => `<circle class="dot" cx="${X(i).toFixed(1)}" cy="${Y(d.revenue).toFixed(1)}" r="3.5"/>`).join('');
    const labels = series.map((d, i) => `<text class="x-lbl" x="${X(i).toFixed(1)}" y="${H - 10}" text-anchor="middle">${d.m}</text>`).join('');
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--magenta)" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="var(--magenta)" stop-opacity="0"/>
      </linearGradient></defs>
      ${grid}<path class="area" d="${area}"/><path class="line" pathLength="1" d="${line}"/>${dots}${labels}
    </svg>`;
  }

  function donut(segments) {
    const total = segments.reduce((s, x) => s + x.value, 0);
    const r = 66, c = 2 * Math.PI * r; let off = 0;
    const arcs = segments.map(s => {
      const len = c * s.value / total;
      const arc = `<circle r="${r}" cx="90" cy="90" fill="none" stroke="${s.color}" stroke-width="24" stroke-dasharray="0 ${c.toFixed(2)}" data-dash="${len.toFixed(2)} ${(c - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 90 90)" stroke-linecap="butt"/>`;
      off += len; return arc;
    }).join('');
    return `<svg class="donut-svg" viewBox="0 0 180 180" style="width:180px;height:180px;flex-shrink:0">
      ${arcs}
      <text x="90" y="84" text-anchor="middle" style="font-family:var(--font-display);font-size:30px;fill:var(--ink)">${total}</text>
      <text x="90" y="104" text-anchor="middle" style="font-family:var(--font-mono);font-size:9px;letter-spacing:1px;fill:var(--ink-soft)">UNID / MES</text>
    </svg>`;
  }

  function barsHTML(list, max) {
    return `<div class="bar-row">` + list.map((p, i) => `
      <div class="bar-item">
        <div class="rank">${i + 1}</div>
        <div>
          <div class="bar-label"><span class="em">${p.emoji}</span><span class="nm">${p.name}</span></div>
          <div class="bar-track"><div class="bar-fill" data-w="${Math.round(p.sold / max * 100)}%"></div></div>
        </div>
        <div class="val">${p.sold} u.</div>
      </div>`).join('') + `</div>`;
  }

  // ---------- VISTA: Inicio ----------
  function renderInicio() {
    const upRev = pct(last.revenue, prev.revenue), upOrd = pct(last.orders, prev.orders);
    $('#view-inicio').innerHTML = `
      <div class="page-head">
        <div class="row between" style="align-items:flex-start;flex-wrap:wrap;gap:16px">
          <div>
            <span class="label">Inicio</span>
            <h1>Buen día, <span class="italic-accent">empecemos.</span></h1>
            <p>Resumen de la tienda. Desde acá creás productos, seguís las ventas y revisás los pedidos del día.</p>
          </div>
          <button class="btn btn-dark" data-action="nuevo"><span data-icon="plus"></span> Nuevo producto</button>
        </div>
      </div>

      <div class="kpis">
        <div class="kpi feature">
          <div class="k">Ingresos del mes</div>
          <div class="v" data-count="${last.revenue}" data-fmt="money">${money(last.revenue)}</div>
          <div class="d up"><span data-icon="trendUp"></span> +${upRev}% vs ${prev.m}</div>
          ${sparkline(SALES_BY_MONTH.map(s => s.revenue), 'var(--lime)')}
        </div>
        <div class="kpi">
          <div class="k">Pedidos del mes</div>
          <div class="v" data-count="${last.orders}" data-fmt="int">${last.orders}</div>
          <div class="d up"><span data-icon="trendUp"></span> +${upOrd}% vs ${prev.m}</div>
          ${sparkline(SALES_BY_MONTH.map(s => s.orders))}
        </div>
        <div class="kpi">
          <div class="k">Ticket promedio</div>
          <div class="v" data-count="${ticket}" data-fmt="money">${money(ticket)}</div>
          <div class="d up"><span data-icon="trendUp"></span> +4% vs ${prev.m}</div>
        </div>
        <div class="kpi">
          <div class="k">Unidades vendidas</div>
          <div class="v" data-count="${unitsSold}" data-fmt="int">${unitsSold.toLocaleString('es-AR')}</div>
          <div class="d"><span class="muted">últimos 30 días</span></div>
        </div>
      </div>

      <div class="tiles">
        <div class="tile" data-view="productos">
          <div class="tile__ic"><span data-icon="package"></span></div>
          <h3>Productos</h3>
          <p>${PRODUCTS.length} piezas · ${destacados} destacadas · ${bajoPedido} bajo pedido.</p>
        </div>
        <div class="tile" data-view="metricas">
          <div class="tile__ic" style="background:var(--lime-soft);color:var(--lime-deep)"><span data-icon="chart"></span></div>
          <h3>Métricas</h3>
          <p>Mirá qué se vende más y cómo evolucionan tus ingresos.</p>
        </div>
        <div class="tile" data-view="config">
          <div class="tile__ic" style="background:var(--card-2);color:var(--ink)"><span data-icon="settings"></span></div>
          <h3>Configuración</h3>
          <p>Mercado Pago, envíos, recordatorios y WhatsApp.</p>
        </div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <div class="panel">
          <div class="panel__head"><h3>Más vendidos del mes</h3><a class="ulink muted" style="font-size:.84rem;cursor:pointer" data-view="metricas">Ver métricas →</a></div>
          <div class="panel__body">${barsHTML(topSellers.slice(0, 5), topSellers[0].sold)}</div>
        </div>
        <div class="panel">
          <div class="panel__head"><h3>Recordatorios</h3><span class="tag tag-magenta dot">${ACTIVITY.length} nuevos</span></div>
          <div class="panel__body"><ul class="feed">${feedHTML()}</ul></div>
        </div>
      </div>

      <div class="note">
        <span class="label no-dash">Recordatorio</span>
        <p>Los pedidos pagados con Mercado Pago se confirman al instante y disparan un aviso por email. Las <b>notificaciones por WhatsApp</b> se activan en la próxima etapa del proyecto.</p>
      </div>`;
  }
  function feedHTML() {
    return ACTIVITY.map(a => `
      <li>
        <div class="fic ${a.tone}"><span data-icon="${a.icon}"></span></div>
        <div><div class="ft">${a.text}</div><div class="fm">${a.meta}</div></div>
      </li>`).join('');
  }

  // ---------- VISTA: Métricas ----------
  function renderMetricas() {
    const catTotals = CATEGORIES.map((c, i) => ({
      label: c.name,
      value: PRODUCTS.filter(p => p.cat === c.id).reduce((s, p) => s + p.sold, 0),
      color: ['var(--magenta)', 'var(--lime-deep)', 'var(--plum-700)', 'var(--warn)', 'var(--ink-soft)'][i]
    })).filter(s => s.value > 0).sort((a, b) => b.value - a.value);
    const totalUnits = catTotals.reduce((s, x) => s + x.value, 0);

    $('#view-metricas').innerHTML = `
      <div class="page-head">
        <span class="label">Métricas</span>
        <h1>Qué se vende, <span class="italic-accent">y cuánto.</span></h1>
        <p>El pulso de la tienda en un vistazo: evolución de ingresos, ranking de productos y peso de cada línea.</p>
      </div>

      <div class="kpis">
        <div class="kpi feature"><div class="k">Ingresos del mes</div><div class="v" data-count="${last.revenue}" data-fmt="money">${money(last.revenue)}</div><div class="d up"><span data-icon="trendUp"></span> +${pct(last.revenue, prev.revenue)}%</div></div>
        <div class="kpi"><div class="k">Unidades vendidas</div><div class="v" data-count="${unitsSold}" data-fmt="int">${unitsSold}</div><div class="d"><span class="muted">30 días</span></div></div>
        <div class="kpi"><div class="k">Producto estrella</div><div class="v" style="font-size:1.5rem;line-height:1.1">${topSellers[0].emoji} ${topSellers[0].name.split(' ').slice(0, 2).join(' ')}</div><div class="d up">${topSellers[0].sold} unidades</div></div>
        <div class="kpi"><div class="k">Conversión</div><div class="v" data-count="3.8" data-fmt="pct1">3,8%</div><div class="d up"><span data-icon="trendUp"></span> +0,6 pts</div></div>
      </div>

      <div class="panel" style="margin-top:16px">
        <div class="panel__head"><h3>Evolución de ventas</h3><span class="tag tag-lime dot">Últimos 8 meses</span></div>
        <div class="panel__body">${areaChart(SALES_BY_MONTH)}</div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <div class="panel">
          <div class="panel__head"><h3>Productos más vendidos</h3></div>
          <div class="panel__body">${barsHTML(topSellers.slice(0, 6), topSellers[0].sold)}</div>
        </div>
        <div class="panel">
          <div class="panel__head"><h3>Ventas por línea</h3></div>
          <div class="panel__body" style="display:flex;gap:24px;align-items:center;flex-wrap:wrap">
            ${donut(catTotals)}
            <ul class="legend" style="flex:1;min-width:160px">
              ${catTotals.map(s => `<li><span class="sw" style="background:${s.color}"></span>${s.label}<span class="pc">${Math.round(s.value / totalUnits * 100)}%</span></li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-top:16px">
        <div class="panel__head"><h3>Ranking de productos</h3><span class="muted" style="font-size:.84rem">Ordenado por unidades</span></div>
        <div class="panel__body" style="padding-top:6px">
          <table class="table">
            <thead><tr><th>Producto</th><th>Línea</th><th>Vendidos</th><th>Ingresos</th><th>Stock</th></tr></thead>
            <tbody>${topSellers.map(p => `
              <tr>
                <td><div class="prod-cell"><div class="em">${p.emoji}</div><div><div class="nm">${p.name}</div><div class="br">${p.brand}</div></div></div></td>
                <td>${catName(p.cat)}</td>
                <td class="cell-num">${p.sold}</td>
                <td class="cell-num">${money(p.sold * p.price)}</td>
                <td>${statusTag(p)}</td>
              </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
  }

  // ---------- VISTA: Productos ----------
  function renderProductos() {
    $('#view-productos').innerHTML = `
      <div class="page-head">
        <div class="row between" style="align-items:flex-start;flex-wrap:wrap;gap:16px">
          <div><span class="label">Catálogo</span><h1>Productos</h1><p>Creá, editá y controlá el stock de las ${PRODUCTS.length} piezas de la tienda.</p></div>
          <button class="btn btn-primary" data-action="nuevo"><span data-icon="plus"></span> Nuevo producto</button>
        </div>
      </div>

      <div class="kpis" style="margin-bottom:18px">
        <div class="kpi"><div class="k">Total piezas</div><div class="v">${PRODUCTS.length}</div></div>
        <div class="kpi"><div class="k">Disponibles</div><div class="v" style="color:var(--ok)">${activos}</div></div>
        <div class="kpi"><div class="k">Últimas unidades</div><div class="v" style="color:var(--danger)">${ultimas}</div></div>
        <div class="kpi"><div class="k">Bajo pedido</div><div class="v" style="color:var(--magenta)">${bajoPedido}</div></div>
      </div>

      <div class="panel">
        <div class="panel__head"><h3>Inventario</h3>
          <div class="head-actions"><span class="tag dot tag-lime">${destacados} destacados</span></div>
        </div>
        <div class="panel__body" style="padding-top:6px">
          <table class="table">
            <thead><tr><th>Producto</th><th>Línea</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Vendidos</th><th style="text-align:right">Acciones</th></tr></thead>
            <tbody>${PRODUCTS.map(p => `
              <tr>
                <td><div class="prod-cell"><div class="em">${p.emoji}</div><div><div class="nm">${p.name}</div><div class="br">${p.brand} · ${p.pres}</div></div></div></td>
                <td>${catName(p.cat)}</td>
                <td class="cell-num">${money(p.price)}</td>
                <td class="cell-num">${p.stock}</td>
                <td>${statusTag(p)}</td>
                <td class="cell-num">${p.sold}</td>
                <td><div class="row-actions">
                  <button title="Ver" data-action="ver"><span data-icon="eye"></span></button>
                  <button title="Editar" data-action="editar"><span data-icon="edit"></span></button>
                  <button title="Eliminar" data-action="eliminar"><span data-icon="trash"></span></button>
                </div></td>
              </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
  }

  // ---------- VISTA: Pedidos ----------
  function renderPedidos() {
    const count = (s) => ORDERS.filter(o => o.status === s).length;
    $('#view-pedidos').innerHTML = `
      <div class="page-head"><span class="label">Operación</span><h1>Pedidos</h1><p>Seguí cada compra desde el pago hasta la entrega. Todos los pagos entran por Mercado Pago.</p></div>

      <div class="kpis" style="margin-bottom:18px">
        <div class="kpi"><div class="k">Pendientes</div><div class="v">${count('Pendiente')}</div></div>
        <div class="kpi"><div class="k">Preparando</div><div class="v" style="color:var(--warn)">${count('Preparando')}</div></div>
        <div class="kpi"><div class="k">Enviados</div><div class="v" style="color:var(--magenta)">${count('Enviado')}</div></div>
        <div class="kpi"><div class="k">Entregados</div><div class="v" style="color:var(--ok)">${count('Entregado')}</div></div>
      </div>

      <div class="grid-2">
        <div class="panel">
          <div class="panel__head"><h3>Últimos pedidos</h3><span class="tag dot tag-lime">${ORDERS.length} este mes</span></div>
          <div class="panel__body" style="padding-top:6px">
            <table class="table">
              <thead><tr><th>Pedido</th><th>Cliente</th><th>Items</th><th>Total</th><th>Estado</th><th style="text-align:right">Acción</th></tr></thead>
              <tbody>${ORDERS.map(o => `
                <tr>
                  <td><b style="font-family:var(--font-mono);font-size:.84rem">#${o.id}</b><div class="br" style="font-family:var(--font-mono);font-size:.56rem;color:var(--ink-faint);text-transform:uppercase;letter-spacing:.1em">${o.date}</div></td>
                  <td>${o.customer}</td>
                  <td class="cell-num">${o.items}</td>
                  <td class="cell-num">${money(o.total)}</td>
                  <td>${orderTag(o.status)}</td>
                  <td><div class="row-actions"><button title="Ver" data-action="ver"><span data-icon="eye"></span></button></div></td>
                </tr>`).join('')}</tbody>
            </table>
          </div>
        </div>
        <div class="panel">
          <div class="panel__head"><h3>Notificaciones</h3></div>
          <div class="panel__body"><ul class="feed">${feedHTML()}</ul></div>
        </div>
      </div>`;
  }

  // ---------- VISTA: Configuración ----------
  function renderConfig() {
    $('#view-config').innerHTML = `
      <div class="page-head"><span class="label">Ajustes</span><h1>Configuración</h1><p>Datos de la tienda, pagos, notificaciones y envíos. Todo en un solo lugar.</p></div>

      <div class="grid-2 even">
        <div class="panel">
          <div class="panel__head"><h3>Pagos</h3><span class="tag tag-ok dot">Conectado</span></div>
          <div class="panel__body">
            <div class="setting-row">
              <div class="st"><h4>Mercado Pago</h4><p>Único medio de pago habilitado. Checkout, cuotas y dinero en cuenta.</p></div>
              <label class="switch"><input type="checkbox" checked><span class="track"></span></label>
            </div>
            <div class="field" style="margin-top:16px"><label>Access Token</label><input class="input" type="password" value="APP_USR-7421••••••••••••8830"></div>
            <div class="setting-row"><div class="st"><h4>Cuotas sin interés</h4><p>Mostrar planes de cuotas en el checkout.</p></div><label class="switch"><input type="checkbox" checked><span class="track"></span></label></div>
          </div>
        </div>

        <div class="panel">
          <div class="panel__head"><h3>Notificaciones</h3></div>
          <div class="panel__body">
            <div class="setting-row"><div class="st"><h4>Email al cliente</h4><p>Confirmación de compra y estado del envío.</p></div><label class="switch"><input type="checkbox" checked><span class="track"></span></label></div>
            <div class="setting-row"><div class="st"><h4>Recordatorios de stock</h4><p>Avisarme cuando un producto queda en última unidad o bajo pedido.</p></div><label class="switch"><input type="checkbox" checked><span class="track"></span></label></div>
            <div class="setting-row">
              <div class="st"><h4>WhatsApp <span class="tag tag-magenta" style="margin-left:6px">Próximamente</span></h4><p>Avisos automáticos al cliente por WhatsApp. Se habilita en la próxima etapa.</p></div>
              <label class="switch"><input type="checkbox" disabled><span class="track"></span></label>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel__head"><h3>Tienda</h3></div>
          <div class="panel__body">
            <div class="field"><label>Nombre del comercio</label><input class="input" value="Agroveterinaria Gross"></div>
            <div class="field"><label>Teléfono / WhatsApp</label><input class="input" value="+54 376 400 0000"></div>
            <div class="field"><label>Dirección</label><input class="input" value="Oberá, Misiones"></div>
          </div>
        </div>

        <div class="panel">
          <div class="panel__head"><h3>Envíos</h3></div>
          <div class="panel__body">
            <div class="field"><label>Costo de envío en Oberá</label><input class="input" value="$4.500"></div>
            <div class="field"><label>Envío gratis desde</label><input class="input" value="$60.000"></div>
            <div class="setting-row"><div class="st"><h4>Retiro en local</h4><p>Permitir que el cliente retire sin costo.</p></div><label class="switch"><input type="checkbox" checked><span class="track"></span></label></div>
          </div>
        </div>
      </div>

      <div style="margin-top:20px"><button class="btn btn-primary btn-lg" data-action="guardar"><span data-icon="check"></span> Guardar cambios</button></div>`;
  }

  // ---------- Navegación entre vistas ----------
  const RENDERED = {};
  function go(view) {
    if (!RENDERED[view]) {
      ({ inicio: renderInicio, metricas: renderMetricas, productos: renderProductos, pedidos: renderPedidos, config: renderConfig })[view]();
      RENDERED[view] = true;
    }
    $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    $$('.side__nav a[data-view]').forEach(a => a.classList.toggle('active', a.dataset.view === view));
    hydrateIcons($('#view-' + view));
    animateView($('#view-' + view));
    $('#side').classList.remove('open'); $('#sideOverlay').classList.remove('show');
    $('.main').scrollTo?.(0, 0); window.scrollTo(0, 0);
  }
  function animateView(root) {
    if (!root) return;
    requestAnimationFrame(() => {
      $$('.bar-fill', root).forEach(f => { f.style.width = f.dataset.w; });
      $$('.chart-svg', root).forEach(c => c.classList.add('drawn'));
      $$('.donut-svg circle[data-dash]', root).forEach(ci => ci.setAttribute('stroke-dasharray', ci.dataset.dash));
      $$('[data-count]', root).forEach(countUp);
    });
  }
  function countUp(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseFloat(el.dataset.count); if (isNaN(target)) return;
    const fmt = el.dataset.fmt || 'int', fin = el.textContent, dur = 1100, t0 = performance.now();
    const fmtVal = (v) => fmt === 'money' ? money(v) : fmt === 'pct1' ? v.toFixed(1).replace('.', ',') + '%' : Math.round(v).toLocaleString('es-AR');
    (function tick(now) {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmtVal(target * e);
      if (p < 1) requestAnimationFrame(tick); else el.textContent = fin;
    })(t0);
  }

  // ---------- Eventos ----------
  function wire() {
    document.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-view]');
      if (nav) { e.preventDefault(); go(nav.dataset.view); return; }
      const act = e.target.closest('[data-action]');
      if (act) {
        const a = act.dataset.action;
        const msgs = {
          nuevo: ['Abriría el formulario de nuevo producto', 'plus'],
          editar: ['Editar producto (prototipo)', 'edit'],
          ver: ['Ver detalle (prototipo)', 'eye'],
          eliminar: ['Eliminar producto (prototipo)', 'trash'],
          guardar: ['Cambios guardados', 'check'],
        };
        const [m, ic] = msgs[a] || ['Acción de prototipo', 'sparkles'];
        toast(m, ic);
      }
    });

    // Login
    $('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      $('#loginScreen').classList.add('hide');
      document.body.style.overflow = '';
    });
    $('#logoutAdmin').addEventListener('click', () => { $('#loginScreen').classList.remove('hide'); });

    // Sidebar móvil
    $('#hamb')?.addEventListener('click', () => { $('#side').classList.add('open'); $('#sideOverlay').classList.add('show'); });
    $('#sideOverlay').addEventListener('click', () => { $('#side').classList.remove('open'); $('#sideOverlay').classList.remove('show'); });
  }

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', () => {
    hydrateIcons();
    go('inicio');
    wire();
    // Atajo para demos: abrir admin.html#demo entra directo sin login
    if (location.hash === '#demo') { $('#loginScreen').classList.add('hide'); document.body.style.overflow = ''; }
  });
})();
