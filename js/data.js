/* ============================================================
   DATOS MOCK + ÍCONOS — Agroveterinaria Gross tienda
   Todo en memoria. Pensado para enchufar una API/DB real después.
   ============================================================ */

/* ---------- Íconos (lucide-style, stroke currentColor) ---------- */
const ICONS = {
  cart: '<path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M6 6 5 3H2"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.3 3-5.5A4.5 4.5 0 0 0 12 6 4.5 4.5 0 0 0 2 8.5C2 13 12 21 12 21s3.5-2.8 7-7z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
  package: '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m12 12 9-5M12 12v10M12 12 3 7"/>',
  tags: '<path d="M3 8V4h4l11 11-4 4z"/><circle cx="7.5" cy="7.5" r="1.2"/><path d="m14 4 6 6-2 2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  bell: '<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 6.8 19l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 13.6H3a2 2 0 0 1 0-4h.1A1.6 1.6 0 0 0 4.6 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 4.6V4a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 .9 2.7H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.4 7.2L3 21l1.8-6.6A8 8 0 1 1 21 12z"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  truck: '<path d="M3 6h11v9H3z"/><path d="M14 9h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>',
  shield: '<path d="M12 3 5 6v5c0 4 3 7 7 9 4-2 7-5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-5 16-9 16z"/><path d="M11 20c0-5 2-9 7-12"/>',
  paw: '<circle cx="6" cy="11" r="2"/><circle cx="11" cy="7" r="2"/><circle cx="17" cy="9" r="2"/><circle cx="19" cy="14" r="1.6"/><path d="M8 16c0-2.5 2-4 4.5-4S17 13.5 17 16s-2 4-4.5 4S8 18.5 8 16z"/>',
  syringe: '<path d="m18 2 4 4M17 3l4 4M19 9 9 19l-3 1-2-2 1-3L15 5z"/><path d="m13 7 4 4M5 17l2 2"/>',
  store: '<path d="M4 9h16l-1-5H5z"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  trendUp: '<path d="M3 17 9 11l4 4 8-8"/><path d="M15 7h6v6"/>',
  trendDown: '<path d="M3 7 9 13l4-4 8 8"/><path d="M15 17h6v-6"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  sparkles: '<path d="M12 3l1.8 4.5L18 9l-4.2 1.5L12 15l-1.8-4.5L6 9l4.2-1.5z"/><path d="M19 14l.8 2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-1z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sprout: '<path d="M12 22V11"/><path d="M12 11C12 7 9 5 5 5c0 4 3 6 7 6z"/><path d="M12 13c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
  droplet: '<path d="M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11z"/>',
  bone: '<path d="M7 11a2.5 2.5 0 1 0-2-4 2.5 2.5 0 1 0-1 4l9 9a2.5 2.5 0 1 0 4 1 2.5 2.5 0 1 0-1-4z"/>',
  star: '<path d="m12 3 2.7 5.5 6 .9-4.3 4.2 1 6L12 17l-5.4 2.6 1-6L3.3 9.4l6-.9z"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  phone: '<path d="M5 3h4l2 5-3 2a13 13 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
};
function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
}
function money(n) { return '$' + Math.round(n).toLocaleString('es-AR'); }

/* ---------- Categorías ---------- */
const CATEGORIES = [
  { id: 'nutricion',  name: 'Nutrición',              code: 'Línea 01', icon: 'bone',    desc: 'Balanceados premium para cada etapa.' },
  { id: 'salud',      name: 'Salud & Farmacia',       code: 'Línea 02', icon: 'syringe', desc: 'Vacunas, medicamentos y controles.' },
  { id: 'higiene',    name: 'Higiene & Antiparasitarios', code: 'Línea 03', icon: 'droplet', desc: 'Pipetas, shampoos y cuidado diario.' },
  { id: 'campo',      name: 'Campo & Agro',           code: 'Línea 04', icon: 'sprout',  desc: 'Sanidad y nutrición para producción.' },
  { id: 'accesorios', name: 'Accesorios',             code: 'Línea 05', icon: 'paw',     desc: 'Camas, comederos y más.' },
];

/* ---------- Productos ---------- */
/* status se calcula por stock; sold = unidades últimos 30 días (para métricas) */
const PRODUCTS = [
  { id: 'p01', name: 'Alimento Balanceado', brand: 'GROSS', cat: 'nutricion', emoji: '🐕', img: 'assets/img/alimento-balanceado.png', price: 36900, oldPrice: 42000, stock: 24, sold: 142, rating: 4.9, featured: true,
    pres: 'Bolsa 8 kg', desc: 'Nuestro alimento balanceado premium para perros adultos, marca propia de Agroveterinaria Gross. Fórmula completa con proteínas de calidad, prebióticos para una buena digestión y un pelaje brillante.',
    feats: ['Marca propia Agroveterinaria Gross', 'Proteína de alta calidad', 'Digestión y pelaje saludables'] },
  { id: 'p02', name: 'Old Prince Equilibrium Gato', brand: 'Old Prince', cat: 'nutricion', emoji: '🐈', price: 41500, stock: 18, sold: 98, rating: 4.8, featured: true,
    pres: 'Bolsa 7.5 kg', desc: 'Súper premium para gatos adultos. Control de bolas de pelo y cuidado del tracto urinario.',
    feats: ['Control de bolas de pelo', 'Cuidado urinario', 'Alta palatabilidad'] },
  { id: 'p03', name: 'Dog Chow Adultos', brand: 'Purina', cat: 'nutricion', emoji: '🦴', price: 52400, oldPrice: 58000, stock: 40, sold: 120, rating: 4.6, featured: false,
    pres: 'Bolsa 21 kg', desc: 'Nutrición completa y equilibrada para perros adultos de todas las razas, con defensa dental.',
    feats: ['Todas las razas', 'Defensa dental', 'Con antioxidantes'] },
  { id: 'p04', name: 'Vitalcan Balance Cachorro', brand: 'Vitalcan', cat: 'nutricion', emoji: '🐶', price: 64200, stock: 3, sold: 76, rating: 4.7, featured: false,
    pres: 'Bolsa 20 kg', desc: 'Para cachorros en crecimiento. Con DHA para desarrollo cognitivo y calcio para huesos fuertes.',
    feats: ['Con DHA', 'Huesos fuertes', 'Crecimiento sano'] },
  { id: 'p05', name: 'NexGard Antipulgas', brand: 'Boehringer', cat: 'salud', emoji: '💊', price: 18900, stock: 32, sold: 88, rating: 4.9, featured: true,
    pres: 'Comprimido masticable', desc: 'Antipulgas y garrapatas de administración oral. Protección por 30 días, comienza a actuar en horas.',
    feats: ['Protección 30 días', 'Sabor carne', 'Pulgas y garrapatas'] },
  { id: 'p06', name: 'Vacuna Quíntuple Canina', brand: 'Biogénesis', cat: 'salud', emoji: '🧪', price: 12500, stock: 0, sold: 54, rating: 4.8, featured: false, onOrder: true,
    pres: 'Dosis individual', desc: 'Inmunización contra moquillo, hepatitis, parvovirus, parainfluenza y leptospira. Aplicación en local.',
    feats: ['5 enfermedades', 'Aplicación incluida', 'Bajo pedido / refrigerada'] },
  { id: 'p07', name: 'Drontal Desparasitante', brand: 'Elanco', cat: 'salud', emoji: '💉', price: 9800, stock: 27, sold: 67, rating: 4.7, featured: false,
    pres: 'Caja x 4 comp.', desc: 'Antiparasitario de amplio espectro para perros. Elimina parásitos intestinales redondos y planos.',
    feats: ['Amplio espectro', 'Dosis por peso', 'Acción rápida'] },
  { id: 'p08', name: 'Frontline Plus Gatos', brand: 'Boehringer', cat: 'higiene', emoji: '🐱', price: 15600, stock: 2, sold: 71, rating: 4.8, featured: false,
    pres: 'Pipeta x 3', desc: 'Pipeta antipulgas y garrapatas para gatos. Protección impermeable de larga duración.',
    feats: ['Resistente al agua', 'Hasta 30 días', 'Elimina huevos y larvas'] },
  { id: 'p09', name: 'Shampoo Antipulgas Pet', brand: 'Cannan', cat: 'higiene', emoji: '🧴', price: 7200, stock: 45, sold: 59, rating: 4.5, featured: false,
    pres: 'Botella 500 ml', desc: 'Shampoo medicado de uso frecuente. Limpia en profundidad y repele insectos con piretrinas naturales.',
    feats: ['Piretrinas naturales', 'pH balanceado', 'Aroma prolongado'] },
  { id: 'p10', name: 'Piedras Sanitarias Gato', brand: 'Catnic', cat: 'higiene', emoji: '🪨', price: 11400, oldPrice: 13200, stock: 30, sold: 83, rating: 4.6, featured: false,
    pres: 'Bolsa 10 kg', desc: 'Arena aglutinante de alto rendimiento. Control superior de olores y máxima absorción.',
    feats: ['Aglutina al instante', 'Control de olor', 'Bajo en polvo'] },
  { id: 'p11', name: 'Collar Seresto', brand: 'Elanco', cat: 'higiene', emoji: '⭕', price: 38900, stock: 14, sold: 64, rating: 4.9, featured: true,
    pres: 'Collar perro grande', desc: 'Collar antiparasitario de liberación prolongada. Hasta 8 meses de protección continua.',
    feats: ['8 meses de protección', 'Resistente al agua', 'Sin olor'] },
  { id: 'p12', name: 'Ivermectina Bovina 1%', brand: 'Over', cat: 'campo', emoji: '🐄', price: 24800, stock: 16, sold: 49, rating: 4.7, featured: false,
    pres: 'Frasco 500 ml', desc: 'Endectocida inyectable para bovinos. Control de parásitos internos y externos en el rodeo.',
    feats: ['Inyectable', 'Para todo el rodeo', 'Amplio espectro'] },
  { id: 'p13', name: 'Alimento Aves Postura', brand: 'Pilar', cat: 'campo', emoji: '🐔', price: 33500, stock: 22, sold: 91, rating: 4.6, featured: false,
    pres: 'Bolsa 25 kg', desc: 'Balanceado para gallinas ponedoras. Maximiza la producción de huevos con cáscara firme.',
    feats: ['Más postura', 'Cáscara firme', 'Con calcio y omega'] },
  { id: 'p14', name: 'Sal Mineral Bovinos', brand: 'Biofarma', cat: 'campo', emoji: '🧂', price: 19900, stock: 4, sold: 38, rating: 4.5, featured: false,
    pres: 'Bolsa 25 kg', desc: 'Suplemento mineral para ganado. Mejora la fertilidad, el desarrollo y la ganancia de peso.',
    feats: ['Mejora fertilidad', 'Ganancia de peso', 'Para pastoreo'] },
  { id: 'p15', name: 'Cama Ortopédica Pet', brand: 'Kong', cat: 'accesorios', emoji: '🛏️', price: 46500, oldPrice: 54000, stock: 9, sold: 42, rating: 4.8, featured: true,
    pres: 'Talle L', desc: 'Cama con espuma viscoelástica para perros adultos y senior. Alivia articulaciones y conserva el calor.',
    feats: ['Memory foam', 'Funda lavable', 'Antideslizante'] },
  { id: 'p16', name: 'Comedero Doble Acero', brand: 'PetSteel', cat: 'accesorios', emoji: '🥣', price: 13800, stock: 26, sold: 55, rating: 4.6, featured: false,
    pres: 'Acero inoxidable', desc: 'Comedero y bebedero doble con base de silicona antideslizante. Higiénico y resistente.',
    feats: ['Acero inoxidable', 'Base antideslizante', 'Apto lavavajillas'] },
];

/* ---------- Ventas por mes (para gráfico de tendencia) ---------- */
const SALES_BY_MONTH = [
  { m: 'Nov', revenue: 2840000, orders: 84 },
  { m: 'Dic', revenue: 3920000, orders: 121 },
  { m: 'Ene', revenue: 3110000, orders: 96 },
  { m: 'Feb', revenue: 3480000, orders: 108 },
  { m: 'Mar', revenue: 4020000, orders: 127 },
  { m: 'Abr', revenue: 4560000, orders: 139 },
  { m: 'May', revenue: 5180000, orders: 154 },
  { m: 'Jun', revenue: 6240000, orders: 178 },
];

/* ---------- Pedidos recientes (mock) ---------- */
const ORDERS = [
  { id: 'GR-1087', customer: 'María Benítez',    items: 3, total: 132800, status: 'Pagado',     date: '27 Jun', method: 'Mercado Pago' },
  { id: 'GR-1086', customer: 'Estancia La Lila',  items: 6, total: 289400, status: 'Preparando', date: '27 Jun', method: 'Mercado Pago' },
  { id: 'GR-1085', customer: 'Jorge Almirón',     items: 1, total: 38900,  status: 'Enviado',    date: '26 Jun', method: 'Mercado Pago' },
  { id: 'GR-1084', customer: 'Carla Vega',        items: 2, total: 60400,  status: 'Entregado',  date: '26 Jun', method: 'Mercado Pago' },
  { id: 'GR-1083', customer: 'Rural El Timbó',    items: 8, total: 412500, status: 'Pagado',     date: '25 Jun', method: 'Mercado Pago' },
  { id: 'GR-1082', customer: 'Luciana Pérez',     items: 2, total: 54700,  status: 'Pendiente',  date: '25 Jun', method: 'Mercado Pago' },
  { id: 'GR-1081', customer: 'Diego Sosa',        items: 4, total: 118600, status: 'Entregado',  date: '24 Jun', method: 'Mercado Pago' },
];

/* ---------- Recordatorios / actividad (admin) ---------- */
const ACTIVITY = [
  { icon: 'package', tone: 'warnb', text: '<b>Vitalcan Cachorro</b> quedó en última unidad', meta: 'Stock 3 · Reponer pronto' },
  { icon: 'cart',    tone: 'mag',   text: 'Nuevo pedido <b>#GR-1087</b> de María Benítez', meta: 'Hace 12 min · Mercado Pago' },
  { icon: 'syringe', tone: 'lim',   text: 'Recordatorio: pedir <b>Vacuna Quíntuple</b> al proveedor', meta: 'Bajo pedido · 4 clientes en espera' },
  { icon: 'truck',   tone: 'mag',   text: 'Pedido <b>#GR-1085</b> despachado a Oberá centro', meta: 'Hace 2 h · Envío en camino' },
  { icon: 'star',    tone: 'lim',   text: '<b>NexGard</b> recibió una nueva reseña 5★', meta: 'Hace 5 h' },
];

/* ---------- Reseñas de clientes (storefront) ---------- */
const REVIEWS = [
  { name: 'Romina G.', text: 'Pedí el balanceado un martes y el miércoles ya lo tenía en casa. Atención de diez.', pet: 'Tutora de Lola 🐕' },
  { name: 'Hernán P.', text: 'Soy productor y consigo todo para el rodeo sin moverme del campo. Un golazo.', pet: 'Productor ganadero 🐄' },
  { name: 'Sofía M.', text: 'Las pipetas siempre al mejor precio y me avisan cuando toca la próxima. Recomiendo.', pet: 'Tutora de Michi 🐈' },
];
