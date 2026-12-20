# ROADMAP.md — Hoja de ruta de Edhatsu Lab

Documento de referencia estratégica para futuras sesiones y agentes. Define la dirección del modelo de negocio y las restricciones técnicas antes de escribir código de cobros.

> **Estado actual:** Solo documentación. No hay código de pagos, endpoints `/api/*` ni página `/apoyar/` implementados todavía. No implementar nada de este documento sin confirmación explícita de Edgar.

## Modelo de negocio futuro

- **Cero suscripciones:** sin membresías recurrentes ni planes PRO.
- **Cero publicidad display:** sin AdSense ni anuncios invasivos que rompan la lectura.
- **Aportes voluntarios (`$0+`) y venta directa de pago único:** ingresos basados en Mazos, kits y recursos digitales de pago único o aporte libre.
- **Prioridad geográfica:** facilitar el cobro al público en Venezuela en bolívares sin descuidar al público internacional en dólares.

## Esquema híbrido de cobros planeado

### 1. Venezuela (VES) — Skylink Pay

- **Proveedor:** [Skylink Pay](https://skylinkpay.valinkgroup.com/)
- **Métodos:** Pago Móvil con verificación automática y Débito Inmediato.
- **Costo:** sin mensualidad; comisión desde **2,90 %** por cobro aprobado.
- **Etapa 1 (validación):**
  - Integrar **links de cobro** de Skylink Pay dentro del modal de apoyo/descarga (`<dialog>`) y en una futura página `/apoyar/`.
  - Validar conversión y flujo real antes de añadir lógica de backend.
- **Etapa 2 (automatización):**
  - Conectar la **API REST de Skylink Pay**: creación de cobros en `VES`, consulta de tasa oficial BCV y recepción de webhooks de confirmación.
  - Implementar los webhooks y la creación de órdenes usando **endpoints nativos de Astro (`src/pages/api/*.ts`) desplegados en Cloudflare Workers** (sin Hono).
  - Liberar automáticamente descargas alojadas en **Cloudflare R2** al confirmarse el pago.

### 2. Internacional (USD) — Ko-fi

- **Proveedor:** Ko-fi.
- **Uso:** aportes voluntarios (`$0+`) y venta de recursos de pago único.
- **Condiciones:** 0 % de comisión de plataforma y **membresías desactivadas**.

## Restricciones de arquitectura e interfaz

1. **Sin widgets flotantes:** cualquier UI de apoyo o cobro debe vivir dentro de modales `<dialog>`, la página `/apoyar/` o banners estáticos al pie. Nunca agregar botones o widgets flotantes que choquen con `.lab-dock` o `Chat del Lab`.
2. **Stack ligero en Cloudflare Workers:** mantener Astro + TypeScript sin Hono ni frameworks de UI. Pasar a modo híbrido o endpoints `src/pages/api/*.ts` solo al llegar a la Etapa 2.
3. **Coherencia visual y de tono:** respetar `CLAUDE.md` (Modo Día y Modo Noche, `prefers-reduced-motion`, cero scroll horizontal en `375 px` y voz honesta sin promesas de resultados ni urgencia artificial).
