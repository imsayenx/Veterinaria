# Veterinaria · Grooming y salud

Sitio y panel hechos con React, TypeScript, Vite y Tailwind.

```
npm install
npm run dev      # desarrollo
npm run build    # versión final en dist/
```

- Sitio público: `/`
- Panel: `/panel`

El comprobante descargable rellena `public/comprobante.pdf` (`src/datos/comprobante.ts`). Su QR contiene solo el código de la cita y se lee en **Panel → Citas → Escanear QR**; la cámara exige `https` (o `localhost`).

## Estado actual: sin base de datos

Por ahora los datos se guardan en el navegador (IndexedDB). Cada equipo ve los suyos: las solicitudes hechas en otro teléfono **no llegan** al panel, y el panel **no pide contraseña**. No publiques el sitio para clientes hasta conectar el servidor.

Para conectarlo, sustituye `src/datos/almacen.ts` (leer y guardar). Las reglas de horarios, duplicados y estados están en `src/datos/agenda.ts` y deben repetirse en el servidor.

## Página 404 y mantenimiento

- Cualquier dirección que no exista muestra la 404 (`src/paginas/NoEncontrada.tsx`).
- Para ver la versión de mantenimiento: `/mantenimiento`.
- Para cerrar el sitio por mantenimiento: `npm run build:mantenimiento` y publica `dist/`. Todas las páginas públicas muestran el aviso; `/panel` sigue abierto.
- Para reabrirlo: `npm run build` y vuelve a publicar.

## Antes de publicar

En **Panel → Ajustes**: WhatsApp, teléfono, correo, dirección, redes y horario.
En **Panel → Grooming / Veterinaria**: precios y duraciones.
En **Panel → Contenido web**: nombre y foto de la fundadora, historia y equipo. Mientras falten, el sitio muestra «Coming Soon..».
En **Panel → Galería**: fotos propias en lugar de las de muestra.
Los textos de privacidad y términos (`src/paginas/Otras.tsx`) son una base y conviene que los revise un profesional.
Strawberry Crumble es gratuita solo para uso personal: hace falta su licencia comercial.

El servidor donde se publique debe devolver `index.html` en todas las rutas.
