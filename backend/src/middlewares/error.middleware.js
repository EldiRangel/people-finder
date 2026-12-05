import { isProduction } from '../config/env.js';

export function notFound(req, res) {
  res.status(404).json({ message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  if (!isProduction) console.error(err);

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)[0]?.message || 'Datos inválidos';
    return res.status(400).json({ message });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'campo';
    return res.status(409).json({ message: `Ese ${field} ya está registrado` });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identificador inválido' });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'La imagen es demasiado grande' });
  }

  if (err.message?.startsWith('Solo se permiten imágenes')) {
    return res.status(400).json({ message: err.message });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON inválido' });
  }

  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Error interno del servidor'
  });
}
