export type AppErrorKind = 'ValidationError' | 'StorageError' | 'NotFound' | 'Unknown';

export interface AppError {
  kind: AppErrorKind;
  message: string;
  cause?: unknown;
}

export interface Ok<T> { ok: true; value: T; }
export interface Err<E extends AppError = AppError> { ok: false; error: E; }
export type Result<T, E extends AppError = AppError> = Ok<T> | Err<E>;

export function ok<T>(value: T): Ok<T> { return { ok: true, value }; }
export function err<E extends AppError>(error: E): Err<E> { return { ok: false, error }; }
