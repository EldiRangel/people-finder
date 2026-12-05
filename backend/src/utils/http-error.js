export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const badRequest = (message) => new HttpError(400, message);
export const unauthorized = (message = 'No autorizado') => new HttpError(401, message);
export const forbidden = (message = 'Acceso denegado') => new HttpError(403, message);
export const notFound = (message = 'No encontrado') => new HttpError(404, message);
