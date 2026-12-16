# Dic2nary 📒✨

**Dic2nary** es una app **Web / PWA y Android (Capacitor)** diseñada para **2 personas** que quieren compartir un diccionario vivo, personalizable e interactivo en tiempo real.

## Funciones principales

- **Diccionario A–Z completo (incluye `Ñ` y `#`)**:
  - Entradas con palabra, categoría, pronunciación opcional, definición, ejemplo, origen, `#etiquetas`, **imágenes/memes** y **notas de voz**.
  - Barra alfabética vertical deslizable a la derecha, búsqueda instantánea y filtros por favoritas o autor.
  - **Contra-definiciones**, **notas al margen**, reacciones rápidas y stickers pegables sobre cada palabra.
- **Walkthrough y Corcho compartido**:
  - Recorrido fluido de 4 pantallas (*Portada*, *Recuerdo del día*, *Notas y Reto semanal*, *Garabato compartido*).
  - **Stickers arrastrables con audio** (sube fotos o emojis y grábales un sonido corto que se reproduce al tocarlos).
- **Temas dinámicos por personaje + Tamagotchi independiente**:
  - Galería instantánea y buscador multi-API (Caricaturas, Anime, Disney y Pokémon) que adapta los colores, fondo atmosférico y paleta clara/oscura automáticamente.
  - **Tamagotchi pixel-art / 3D** independiente del tema que camina por la pantalla, reacciona a cariñitos/snacks y entrega mensajes en tiempo real.
- **Acceso privado por link de invitación**:
  - Autenticación con **Supabase Auth** + desbloqueo biométrico (**Huella / Face ID** vía WebAuthn).
  - Crea un diccionario privado y comparte el link `?join=...` para que la segunda persona cree su cuenta y entre al mismo espacio.
- **App Android con Widget nativo de pantalla de inicio**:
  - Empaquetado con **Capacitor** + Widget `Dic2nary Tamagotchi` (`4×2`) sincronizado con Supabase y compilación automática del `.apk` en GitHub Actions.

---

## Desarrollo local

Este repositorio usa **pnpm**.

```bash
pnpm install
pnpm dev
```

## Variables de entorno (`.env`)

Copia `.env.example` a `.env` y completa tus credenciales de Supabase:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-publishable-key
VITE_SPACE_ID=nuestro-dic2nary
```

El esquema SQL (tablas, RLS, Realtime y Storage) está en [`supabase/schema.sql`](./supabase/schema.sql).

## Scripts disponibles

- `pnpm dev` — servidor de desarrollo.
- `pnpm typecheck` — validación estricta de TypeScript.
- `pnpm build` — build de producción + Service Worker PWA.
- `pnpm cap:sync` — compila la web y sincroniza el proyecto nativo `android/`.
