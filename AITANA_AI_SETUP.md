# AITANA AI Realtime — configuración inicial

Esta rama agrega una primera prueba de conversación de voz real con OpenAI Realtime. No modifica `index.html` ni la rama `main`.

## Archivos

- `server.js`: backend Node.js que crea secretos efímeros de Realtime.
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
- No se ha integrado memoria persistente, herramientas externas ni el avatar 3D en esta prueba.
- La página es independiente: no reemplaza ni altera el `index.html` existente.

## Referencias oficiales

- https://developers.openai.com/api/docs/guides/realtime
- https://developers.openai.com/api/docs/guides/voice-webrtc
- https://openai.github.io/openai-agents-js/guides/voice-agents/quickstart/
