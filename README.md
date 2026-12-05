# BookNook

Librería digital construida con Angular 22. Incluye pantalla de bienvenida, tienda, catálogo
filtrable, detalle de libro en modal y carrito persistente con totales automáticos.

## Rutas

- `/` — bienvenida.
- `/tienda` — tienda, categorías, destacados, catálogo, autores y newsletter.
- `/carrito` — carrito completo con resumen y aviso de checkout no habilitado.

## Catálogo y datos

- 36 obras en español, organizadas en 9 categorías (4 por categoría).
- Metadatos bibliográficos y portadas de las ediciones en español contrastados con
  [Open Library](https://openlibrary.org).
- Precios de demostración en USD. Cada libro enlaza la ficha de su edición en Open Library.
- Los precios se almacenan en centavos y se muestran con `Intl.NumberFormat`.
- La disponibilidad comercial figura como pendiente de confirmación. No se declara inventario
  físico propio.
- Las portadas se sirven localmente desde `public/covers/`; no hay dependencia de APIs en tiempo
  de ejecución.

## Carrito

- Servicio centralizado (`CartService`) con `signals` y estado derivado.
- Agregar, incrementar, disminuir, eliminar, vaciar y límite de 99 unidades por título.
- Sin duplicados: cada libro ocupa una sola línea.
- Persistencia en `localStorage` bajo `booknook.cart.v1`, guardando solo IDs y cantidades.
- Vista en cajón lateral y página `/carrito`, ambas con el mismo estado.
- El checkout no procesa pagos; muestra un aviso honesto.

## Desarrollo

```bash
npm start
```

Abre `http://localhost:4200/`.

## Verificación

```bash
npm run build
npm test -- --watch=false
```

El build de producción y las 15 pruebas unitarias (carrito, filtros, modal y shell) deben pasar.
