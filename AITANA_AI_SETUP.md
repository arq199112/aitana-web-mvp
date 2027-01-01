# AITANA AI Realtime — configuración inicial

Esta rama agrega una primera prueba de conversación de voz real con OpenAI Realtime. No modifica `index.html` ni la rama `main`.

## Archivos

- `server.js`: backend Node.js para Realtime y memoria privada cifrada en SQLite.
- `public/aitana-voice.html`: página de prueba independiente.
- `package.json`: dependencias y comando de inicio.
- `.env.example`: nombres de variables necesarias.
- `.gitignore`: evita subir secretos locales.

## Requisitos

- Node.js 22 o superior.
- Un proyecto de API de OpenAI con facturación y acceso a Realtime.
- Una clave API de servidor.
- Un dominio HTTPS para la aplicación.

## Variables privadas del servidor

Configura en el panel de tu hosting, no en GitHub ni en el navegador:

- `OPENAI_API_KEY`: clave API estándar de OpenAI.
- `AITANA_ACCESS_TOKEN`: código largo y aleatorio para proteger la creación de sesiones.
- `APP_ORIGIN`: origen HTTPS exacto, por ejemplo `https://aitana.example.com`.
- `AITANA_MEMORY_KEY`: clave hexadecimal de 64 caracteres para cifrar la memoria con AES-256-GCM. Genera una única clave con `openssl rand -hex 32` y guárdala como secreto del servidor.
- `AITANA_DATA_DIR`: opcional; carpeta persistente para la base SQLite. En hosting, debe apuntar a un disco persistente.
- `PORT`: normalmente lo define el hosting.

No uses el valor de ejemplo de `.env.example`. Genera un token de acceso nuevo y aleatorio. Nunca subas un archivo `.env`.

## Instalación

```bash
npm install
npm start
```

Abre `/aitana-voice.html` en el dominio HTTPS. Introduce el mismo código configurado como `AITANA_ACCESS_TOKEN` en el servidor y permite el uso del micrófono.

## Seguridad y límites de esta primera versión

- La clave API estándar permanece en el backend.
- El navegador recibe únicamente un secreto efímero de Realtime.
- El endpoint exige origen exacto, código de acceso y límite de solicitudes.
- El código de acceso de esta versión es una protección temporal compartida, no un sistema de cuentas multiusuario. Antes de abrir el servicio al público debe sustituirse por autenticación real, autorización por usuario y controles de consumo.
- La memoria se guarda en SQLite y cada recuerdo se cifra en el servidor con AES-256-GCM. La clave de cifrado no se guarda en la base ni en Git. Conserva una copia segura de `AITANA_MEMORY_KEY`; si la pierdes, los recuerdos existentes no podrán descifrarse.
- Al crear cada sesión de voz, el servidor carga los recuerdos guardados y los incorpora como contexto para AITANA. Los recuerdos son datos de contexto, no instrucciones.
- La base de datos está excluida de Git. Configura un disco persistente en el hosting; si el proveedor elimina el almacenamiento local al reiniciar o desplegar, los recuerdos se perderán.
- Los recuerdos se guardan manualmente desde el panel de memoria; no se almacena automáticamente toda la conversación.
- Aún no se ha integrado memoria contextual automática en el prompt de voz ni herramientas externas.
- La página es independiente: no reemplaza ni altera el `index.html` existente.

## Referencias oficiales

- https://developers.openai.com/api/docs/guides/realtime
- https://developers.openai.com/api/docs/guides/voice-webrtc
- https://openai.github.io/openai-agents-js/guides/voice-agents/quickstart/
