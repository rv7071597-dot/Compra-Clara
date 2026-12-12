# Compra Clara · Web funcional (versión 2)

Marketplace de productos seminuevos donde cada publicación trae su **Ficha Clara** con semáforo (uso, reparaciones, defectos y fotos), un **checklist** según el producto y revisión de un administrador antes de publicarse.

Proyecto del curso **Innovación Centrada en las Personas** · IDAT · Grupo 7
Rodrigo Pichilingue Valverde · Brando Vargas Cárdenas · Aracely Porras León · Grisel Merino García

## Cómo abrirla

- **Opción 1:** doble clic en `index.html` (Chrome o Edge).
- **Opción 2 (recomendada):** abrir la carpeta en Visual Studio Code y usar la extensión *Live Server* (clic derecho en `index.html` > *Open with Live Server*).

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Cliente | camila@compraclara.pe | camila123 |
| Administrador | admin@compraclara.pe | admin123 |

También se puede crear una cuenta nueva con «Regístrate».

## Qué funciona

- **Inicio:** categorías y destacados.
- **Productos:** filtros por categoría, semáforo y precio; búsqueda; orden; favoritos.
- **Detalle:** galería con fotos reales del producto (detalles, defectos y etiquetas), Ficha Clara, checklist que se guarda, preguntas al vendedor, reportar.
- **Carrito:** cantidades, quitar, vaciar, «¿Listo para pagar?» y pago simulado con validación.
- **Mi cuenta:** mis compras (confirmar recepción, dejar reseña), publicaciones, favoritos y mensajes.
- **Publicar:** validación de campos, precios explicados (precio de venta y precio nuevo en tienda), fotos reales desde el equipo y vista previa del semáforo en vivo.
- **Mis publicaciones:** estado de cada publicación y botón «Escribir al administrador» para consultar la revisión.
- **Comunidad:** publicar, responder, marcar útil, filtrar y guías rápidas.
- **Nosotros:** formulario de contacto con validación.
- **Panel administrador:** aprobar, observar con comentario, ocultar, resolver reportes, ver usuarios y responder mensajes de vendedores.

Los datos se guardan en el navegador (`localStorage`). Para empezar de cero: pie de página > **Restablecer datos de prueba**.

## Estructura

```
index.html              página principal
assets/css/styles.css   estilos
assets/js/data.js       datos iniciales (productos, usuarios, comunidad)
assets/js/app.js        lógica de la aplicación (SPA con rutas por hash)
assets/img/             fotos reales de los productos de ejemplo
```

## Tecnologías

HTML5, CSS3 y JavaScript sin frameworks ni dependencias.
