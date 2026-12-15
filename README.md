# Dic2nary 📒✨

**Dic2nary** es una Web App / PWA pensada para **2 personas** que quieren mantener viva su amistad a través de un diccionario vivo y personalizable tipo *scrapbook*.

## ¿Qué incluye esta primera versión (MVP)?

- **Diccionario A–Z completo (incluye `Ñ` y `#`)**:
  - Palabra, categoría (*sustantivo, verbo, adjetivo, frase, apodo, chiste interno*), pronunciación opcional, definición, ejemplo en una frase, origen/recuerdo y `#etiquetas`.
  - Adjunta **imágenes/memes** y **notas de voz cortas** (grabación directa desde el navegador).
  - Búsqueda instantánea, índice alfabético y filtros por autor o favoritas.
- **Interacción a dos voces**:
  - **Contra-definiciones** (la otra persona agrega su propia versión o aclaración).
  - **Notas al margen** y **reacciones rápidas** en cada palabra.
  - Selector rápido de usuario arriba a la derecha para alternar entre los 2 miembros.
- **Personalización tipo cuaderno / scrapbook**:
  - **Stickers arrastrables, rotables y escalables** tanto en la portada como encima de cada palabra.
  - **Estudio de Stickers**: sube cualquier foto o meme para convertirlo en un sticker compartido.
  - **Temas combinables**: 5 paletas de color (*Libreta Crema, Matcha, Scrapbook Rosa, Atardecer Retro, Noche Neón*), 5 texturas de papel (*puntos, cuadrícula, rayado, corcho, liso*) y 4 tipografías.
- **Corcho compartido y dinámicas de amistad**:
  - **Mood del día** de cada persona, **post-its** pegables, **garabato compartido** (canvas de dibujo), **Palabra destacada / recuerdo aleatorio**, **Reto semanal** y **Mini-Quiz** (*¿Qué palabra es?* y *¿Quién la inventó?*).

---

## Arrancar en local (sin configurar nada)

Por defecto, **Dic2nary** funciona en **Modo local** (`localStorage`) con palabras y stickers de ejemplo para que puedan probar todo al instante.

```bash
pnpm install
pnpm dev
```

---

## Conectar a Supabase (sincronización en tiempo real entre ambos celulares/PC)

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. Abre el **SQL Editor** en Supabase y ejecuta el contenido de [`supabase/schema.sql`](./supabase/schema.sql).
3. Copia `.env.example` a `.env` y rellena tus claves:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
VITE_SPACE_ID=nombre-secreto-de-ustedes
```

4. Reinicia `pnpm dev` (o despliega en **Vercel / Netlify** con esas mismas variables de entorno).
5. En iOS (Safari) o Android (Chrome), abre el enlace y elige **“Añadir a pantalla de inicio”** para usarla como app instalada (PWA).

---

## Scripts disponibles

- `pnpm dev` — servidor de desarrollo con recarga rápida.
- `pnpm typecheck` — validación estricta de TypeScript.
- `pnpm build` — genera el build de producción + Service Worker PWA en `dist/`.
- `pnpm preview` — previsualiza el build de producción localmente.
