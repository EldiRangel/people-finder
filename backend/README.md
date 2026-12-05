# Backend People Finder

API REST y servidor de WebSockets para la app People Finder.

## Puesta en marcha

```bash
npm install
copy .env.example .env
npm run dev
```

El servidor escucha en `http://localhost:4000`. Para comprobar que está vivo:

```bash
curl http://localhost:4000/api/health
```

## Variables de entorno

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto HTTP. |
| `MONGODB_URI` | Conexión de MongoDB local o Atlas. |
| `JWT_ACCESS_SECRET` | Firma del access token. |
| `JWT_REFRESH_SECRET` | Firma del refresh token. |
| `ACCESS_TOKEN_EXPIRES` | Duración del access token (15m por defecto). |
| `REFRESH_TOKEN_EXPIRES` | Duración del refresh token (30d por defecto). |
| `CLIENT_ORIGIN` | Origen permitido por CORS. |
| `PUBLIC_BASE_URL` | URL pública para construir enlaces de imágenes. |
| `MAX_FILE_SIZE_MB` | Tamaño máximo de cada imagen. |
| `CLOUDINARY_CLOUD_NAME` | Opcional. |
| `CLOUDINARY_API_KEY` | Opcional. |
| `CLOUDINARY_API_SECRET` | Opcional. |

Sin credenciales de Cloudinary las imágenes se guardan en `uploads/` y se sirven desde `/uploads`.

## Organización

```
src/
├── config/       Entorno, MongoDB y Cloudinary
├── controllers/  Lógica de auth, usuarios, swipes, matches y chats
├── middlewares/  Autenticación, errores y subida de archivos
├── models/       Esquemas de Mongoose
├── routes/       Rutas de Express
├── sockets/      Handlers de Socket.IO
└── utils/        JWT, almacenamiento y utilidades
```

## Flujo de autenticación

1. `POST /api/auth/register` o `POST /api/auth/login` devuelven `accessToken` y `refreshToken`.
2. El cliente envía `Authorization: Bearer <accessToken>`.
3. Cuando el access token expira, `POST /api/auth/refresh` entrega un par nuevo.
4. Socket.IO recibe el access token en `auth.token` durante el handshake.

## Flujo de match y chat

1. `GET /api/users/deck` devuelve personas que el usuario aún no ha swipeado.
2. `POST /api/swipes` guarda la decisión.
3. Si ambos se dieron like, se crea el match y su chat.
4. El chat se abre por WebSocket y los mensajes quedan guardados en MongoDB.
5. Las imágenes se envían por HTTP con `multipart/form-data` y también se emiten por WebSocket.
