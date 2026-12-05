# People Finder

Aplicación para conocer amigos: registro con foto de perfil, swipe para aceptar o rechazar personas, matches y chat en tiempo real con texto e imágenes.

## Tecnologías

- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT, Socket.IO, Multer.
- **Mobile:** Expo SDK 58, React Native, React Navigation, Axios, Socket.IO Client.
- **Imágenes:** disco local en desarrollo o Cloudinary si se configuran sus credenciales.

## Funcionalidades

- Registro completo con nombre (2 a 16 caracteres), email y contraseña sin espacios, edad, género, bio, intereses y foto de perfil obligatoria.
- Inicio y cierre de sesión con access token y refresh token.
- Perfil editable: datos, intereses, foto y eliminación de cuenta.
- Swipe a la derecha para aceptar y a la izquierda para rechazar.
- Match automático cuando dos personas se dan like.
- **Amigos:** cuadrícula con tus matches, foto, edad, intereses y acceso directo al chat.
- **Chats:** solo conversaciones que ya tienen mensajes, ordenadas por actividad, con último mensaje, hora y contador de no leídos.
- Chat con WebSockets: mensajes en vivo, indicador de "escribiendo…" y persistencia en MongoDB.
- Envío de imágenes dentro del chat.
- Las conversaciones y los mensajes se conservan al cerrar la app.
- Perfil con estadísticas de amigos y chats, portada, edición de datos, ubicación, género e intereses.

## Estructura

```
people-finder/
├── backend/   API REST + WebSockets
└── mobile/    App Expo / React Native
```

## Requisitos

- Node.js 20 o superior.
- MongoDB local o una cadena de conexión de MongoDB Atlas.
- Expo Go en el celular o un emulador Android/iOS.

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

En Windows, si `cp` no está disponible, crea `backend/.env` copiando el contenido de `.env.example`.

Variables principales de `.env`:

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto del servidor (4000 por defecto). |
| `MONGODB_URI` | Conexión de MongoDB. |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Secretos para firmar tokens. |
| `CLIENT_ORIGIN` | Origen permitido por CORS (`*` en desarrollo). |
| `PUBLIC_BASE_URL` | URL pública del backend para las imágenes. |
| `CLOUDINARY_*` | Opcionales; si están vacías las imágenes se guardan en `backend/uploads`. |

La API queda en `http://localhost:4000` y el healthcheck en `http://localhost:4000/api/health`.

## Mobile

```bash
cd mobile
npm install
npx expo start
```

La app detecta automáticamente la IP del servidor de Expo para conectarse al backend en el puerto 4000. El celular y el computador deben estar en la misma red y el puerto debe estar permitido por el firewall.

Si necesitas fijar otra URL, copia `mobile/.env.example` como `mobile/.env` o usa una variable de entorno:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.50:4000 npx expo start
```

En PowerShell:

```powershell
$env:EXPO_PUBLIC_API_URL="http://192.168.1.50:4000"; npx expo start
```

## Deploy

### 1. MongoDB Atlas

1. Crea una cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Crea un clúster **M0 Free** en la región más cercana.
3. En **Database Access**, agrega un usuario con contraseña. Evita caracteres especiales o codifícalos en la URL.
4. En **Network Access**, agrega `0.0.0.0/0`. Railway y Render no ofrecen IP fija en sus planes gratuitos.
5. En **Connect → Drivers**, copia la cadena `mongodb+srv://...` y reemplaza `<password>` por la contraseña real. Agrega el nombre de la base antes de los parámetros:

```text
mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/people_finder?retryWrites=true&w=majority
```

### 2. Cloudinary

1. Crea una cuenta gratuita en [Cloudinary](https://cloudinary.com/users/register_free).
2. En el dashboard, abre **Product Environment Credentials**.
3. Copia `Cloud name`, `API Key` y `API Secret`. Sin estas tres variables el backend usa disco local y las imágenes se pierden al reiniciar.

### 3. Backend en Railway

El backend corre en Railway desde este mismo repositorio.

1. En [Railway](https://railway.com), crea un proyecto desde GitHub y elige `EldiRangel/people-finder`.
2. En el servicio, configura **Root Directory** = `backend`.
3. Usa **Build Command** `npm ci --omit=dev`, **Start Command** `npm start` y **Healthcheck Path** `/api/health`.
4. Agrega las variables:
   - `NODE_ENV=production`
   - `MONGODB_URI`
   - `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` (cadenas largas y distintas)
   - `CLIENT_ORIGIN=*`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET`
5. En **Settings → Networking**, genera un dominio público.

La URL de producción es:

```text
https://people-finder-production-ceffd984.up.railway.app
```

El healthcheck debe responder:

```json
{ "ok": true, "db": "connected" }
```

El plan gratuito de Railway duerme el servicio tras unos minutos sin actividad; la primera petición puede tardar en despertarlo. Durante el trial de 30 días el servicio permanece despierto. `render.yaml` queda como alternativa para Render, pero Render puede pedir tarjeta incluso en el plan gratuito.

### APK con EAS

La URL del backend ya está fijada en `mobile/eas.json` para los perfiles `preview` y `production`:

```json
"env": {
  "EXPO_PUBLIC_API_URL": "https://people-finder-production-ceffd984.up.railway.app"
}
```

Después genera el APK:

```bash
cd mobile
npx eas-cli@latest build -p android --profile preview
```

EAS entrega un enlace de descarga al terminar. Para publicar en Google Play usa el perfil `production`, que genera un AAB.

## Endpoints principales

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Registro con `multipart/form-data` y campo `photo`. |
| `POST` | `/api/auth/login` | Inicio de sesión. |
| `POST` | `/api/auth/refresh` | Renueva los tokens. |
| `POST` | `/api/auth/logout` | Cierra la sesión. |
| `GET` | `/api/users/me` | Perfil autenticado. |
| `GET` | `/api/users/me/stats` | Cantidad de amigos, chats activos y mensajes sin leer. |
| `PUT` | `/api/users/me` | Actualiza perfil y foto. |
| `DELETE` | `/api/users/me/photo` | Quita la foto de perfil. |
| `DELETE` | `/api/users/me` | Elimina la cuenta y sus datos. |
| `GET` | `/api/users/deck` | Personas disponibles para swipe. |
| `POST` | `/api/swipes` | Registra `like` o `reject`. |
| `GET` | `/api/matches` | Matches con el otro usuario, su chat y mensajes sin leer. |
| `GET` | `/api/chats` | Conversaciones con mensajes, contador de no leídos y último mensaje. |
| `GET` | `/api/chats/:chatId/messages` | Historial de mensajes. |
| `POST` | `/api/chats/:chatId/messages` | Envía una imagen (`image`). |
| `POST` | `/api/chats/:chatId/read` | Marca los mensajes como leídos. |

## Eventos de Socket.IO

El cliente se autentica con `auth: { token }`.

| Evento | Dirección | Descripción |
| --- | --- | --- |
| `chat:join` / `chat:leave` | Cliente → servidor | Entra o sale de la sala del chat. |
| `message:send` | Cliente → servidor | Envía un mensaje de texto. |
| `message:new` | Servidor → cliente | Nuevo mensaje en la sala. |
| `typing:start` / `typing:stop` | Cliente → servidor | Indicador de escritura. |
| `typing` | Servidor → cliente | La otra persona está escribiendo. |
| `message:read` | Ambos | Marca o notifica mensajes leídos. |
| `chat:updated` | Servidor → cliente | Actualiza la lista de chats. |
| `match:new` | Servidor → cliente | Aviso de match en tiempo real. |

## Notas

- Los secretos de `.env` no se suben al repositorio.
- Si usas Cloudinary, las imágenes se almacenan en la nube; si no, en `backend/uploads`.
- Para producción cambia los secretos de JWT, configura `PUBLIC_BASE_URL` y restringe `CLIENT_ORIGIN`.

## Solución de problemas

- **MongoDB no conecta:** comprueba que el servicio esté activo con `Get-Service MongoDB` y que `MONGODB_URI` apunte a una instancia válida.
- **El celular no llega al backend:** verifica que estén en la misma red, que el puerto 4000 esté abierto en el firewall de Windows y fija `EXPO_PUBLIC_API_URL` con la IP de tu computador.
- **Expo Go muestra una versión incompatible:** actualiza Expo Go desde la tienda; el proyecto usa Expo SDK 58.
- **Error de dependencias:** ejecuta `npx expo install --check` dentro de `mobile` para alinear las versiones con el SDK.

