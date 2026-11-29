# Design — Cleaning Paradise

Dos superficies con CSS separado que no se mezclan:
- **Sitio público**: `src/styles.css` (tokens propios, `@source` explícitos).
- **CMS `/admin`**: `src/admin/admin.css` (shadcn new-york con la misma paleta). Solo lo carga `src/routes/admin/route.tsx`.

## Paleta
Rosa = marca y acción. Azul = acento secundario y sombras. Ink = texto y fondos neutros.

| Token | Hex | Uso |
|---|---|---|
| `pink-500` | `#ff50b5` | CTA, eyebrows, links, foco, bullets |
| `pink-600` | `#e0389c` | hover de CTA; `primary` del CMS (AA con blanco) |
| `pink-50` | `#fff0f9` | fondos suaves, blockquote, accent del CMS |
| `blue-600` | `#1e3ea2` | acento secundario; base de las sombras |
| `blue-500` | `#2b50d8` | iconos/detalles azules |
| `ink-900` | `#131320` | headings |
| `ink-800` | `#282838` | texto de body por defecto |
| `ink-600` | `#606078` | texto secundario, párrafos largos |
| `ink-400` | `#a8a8c0` | texto terciario, metadata |
| `ink-200` | `#e4e4ef` | bordes |
| `ink-50` | `#f8f8fc` | secciones alternas |

Escalas completas 50–900 en `src/styles.css` (`--pink-*`, `--blue-*`, `--neutral-*` → clases `pink-*`, `blue-*`, `ink-*`).
Usar las clases de token en vez de hex sueltos (`text-ink-900`, no `text-[#131320]`).

## Tipografía
Un solo pairing, self-hosted con fontsource:
- **Lora Variable** (`font-heading`): headings, peso 400, tracking negativo.
- **Poppins** (`font-sans`, 300–700): body y UI.

| Rol | Clases |
|---|---|
| Hero H1 | `font-heading text-[clamp(48px,6vw,74px)] leading-[1.1] tracking-[-0.02em] text-ink-900` |
| H2 de sección | `font-heading text-[clamp(28px,3.2vw,48px)] leading-[1.15] tracking-[-0.02em] text-ink-900` |
| Eyebrow | `text-[13px] font-bold uppercase tracking-[0.1em] text-pink-500` |
| Body | 15–16px, `leading-[1.7]`–`1.85`, `text-ink-600` |

Contenido markdown del blog: clase `.prose-blog` (en `src/styles.css`).

## Componentes del sitio
- **CTA primario**: `bg-pink-500 text-white font-semibold rounded-full px-7 py-3.5`, hover `bg-pink-600` + sombra rosa (`0 10px 28px rgba(255,80,181,.36)`).
- **Botón de formulario**: igual pero `rounded-[14px]` y ancho completo.
- **Cards**: radios grandes (`rounded-2xl`/`rounded-3xl`, 18–26px), borde `ink-200` o sombra `shadow-sm`/`shadow-md` (tinte azul).
- **Pills/badges/avatares**: `rounded-full`.
- **Contenedor**: `max-w-[1360px] mx-auto`; texto largo en `max-w-[760px]`.

## Sombras y motion
- Sombras con tinte azul: `shadow-xs` … `shadow-xl`; `shadow-pink` / `shadow-blue` para CTAs destacados.
- Easing único: `ease-[var(--ease-out)]` (`cubic-bezier(0.16,1,0.3,1)`), transiciones de ~200ms.
- Entradas al hacer scroll con `<Reveal>` (`src/components/Reveal.tsx`); animaciones con `motion`.

## CMS
- Componentes en `src/admin/components/ui/` (shadcn). No crear variantes a mano: extender esos.
- `--radius: 0.75rem`; `primary` = `pink-600`, `ring` = `pink-500`, sidebar sobre `ink-50`.
- Iconos: Tabler (`@tabler/icons-react`) en el CMS; Lucide disponible en el sitio.

## Accesibilidad
- Foco visible global: outline 2px `pink-500` con offset 2px (solo teclado).
- Texto blanco sobre rosa: usar `pink-600` cuando el texto es pequeño (contraste AA).
