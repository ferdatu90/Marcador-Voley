# Punto de Partido

Marcador digital de voleibol con equipos azul y rojo, inspirado en el marcador de segmentos LED de la imagen de referencia. La interfaz es adaptable a móvil y escritorio.

## Desarrollo local

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`. El marcador funciona sin base de datos y guarda el estado actual en el navegador.

## Conectar Neon

1. Crea un proyecto en Neon y copia la cadena de conexión pooled desde el panel.
2. Ejecuta [`db/schema.sql`](db/schema.sql) en el SQL Editor de Neon.
3. Copia `.env.example` como `.env.local` y configura `DATABASE_URL`.
4. Reinicia el servidor local. El botón **Guardar** almacenará una instantánea del marcador en la tabla `matches`.

## Desplegar en Vercel

1. Sube este proyecto a un repositorio Git e impórtalo desde Vercel.
2. Añade `DATABASE_URL` en **Settings → Environment Variables** para los entornos que uses.
3. Despliega con los comandos de build predeterminados de Next.js (`npm run build`).
4. Ejecuta `db/schema.sql` en Neon antes de usar **Guardar**.

El guardado en Neon requiere configurar `DATABASE_URL`; el marcador y su persistencia local siguen disponibles sin esa variable.
