# Agroveterinaria Gross — Tienda (prototipo)

Prototipo de **e-commerce boutique** para Agroveterinaria Gross, con su misma identidad
(magenta `#B3007A` + lima `#C9D92F`). Usa la **tipografía real del sitio**:
**Montserrat + Roboto Mono** (la misma que sirve agroveterinariagross.com.ar). No es un
petshop genérico: lienzo crema tipo papel, bento asimétrico, doble-bisel, nav isla flotante,
micro-interacciones y un panel de administración elegante.

## Cómo verlo
Es **100% estático** (HTML/CSS/JS, sin build ni servidor). Doble clic en:

- **`index.html`** → la tienda (lado cliente)
- **`admin.html`** → el panel de administración (login de prueba: cualquier dato entra)
- **`admin.html#demo`** → entra directo al panel sin pasar por el login (para mostrarlo rápido)

> Tip: para mejor render de fuentes/íconos, abrilo con Chrome/Edge. Funciona offline,
> aunque las tipografías de Google se ven mejor con internet.

## Qué incluye

### Tienda (`index.html`)
- Hero editorial, líneas/categorías, catálogo ordenado por **más vendidos**.
- Filtros por línea + buscador en vivo.
- **Quick view** de producto, **carrito** lateral (persistente en el navegador).
- **Checkout con Mercado Pago** (simulado) y confirmación de pedido.
- **Cuenta sencilla** (login/registro de prueba) con historial de pedidos.
- Línea de **Campo & Agro** (no solo mascotas).

### Panel admin (`admin.html`) — como la referencia
- **Inicio:** saludo + KPIs de ventas, accesos rápidos, más vendidos y recordatorios.
- **Métricas:** evolución de ingresos (gráfico), **ranking de productos más vendidos**,
  ventas por línea (donut) y tabla con ingresos por producto.
- **Productos:** inventario con stock, estado (disponible / últimas unidades / bajo pedido) y acciones.
- **Pedidos:** seguimiento por estado + notificaciones/recordatorios.
- **Configuración:** Mercado Pago, notificaciones por email, **WhatsApp (próximamente)** y envíos.

## Estructura
```
Agroveterinaria-tienda/
├─ index.html        · tienda
├─ admin.html        · panel admin
├─ css/styles.css    · design system (marca, componentes, responsive)
├─ js/data.js        · datos mock + íconos
├─ js/store.js       · lógica de la tienda
├─ js/admin.js       · lógica del panel + gráficos SVG
└─ assets/           · logo y favicons reales de la marca
```

## Importante: esto es un prototipo
Todos los datos son **mock** (catálogo, ventas, pedidos). El carrito y la sesión se guardan
solo en tu navegador (localStorage). Mercado Pago está **simulado** (no cobra de verdad).

## Para llevarlo a producción (próximos pasos)
1. **Backend + base de datos** para productos, pedidos y usuarios (puede compartir stack con el
   sistema de gestión: Next.js + DB).
2. **Mercado Pago real** (Checkout Pro / API) con el access token del comercio.
3. **Auth real** (cuenta sencilla con email).
4. **Notificaciones**: email transaccional ahora; **WhatsApp** en la etapa siguiente
   (ej. vía n8n + Evolution API).
5. **Métricas en vivo** alimentadas por ventas reales.
