import { HttpErrorResponse } from '@angular/common/http';

export function authErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No se pudo conectar con el backend. Verifica que NestJS esté activo en el puerto 3000.';
    }

    const message = error.error?.message;
    return Array.isArray(message) ? message.join(' ') : message || 'Ocurrió un error inesperado.';
  }

  return 'Ocurrió un error inesperado.';
}
