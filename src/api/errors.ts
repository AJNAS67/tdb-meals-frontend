export type ApiErrorCode = 'NETWORK' | 'NOT_FOUND' | 'INVALID'

/** Every failed API call rejects with this, so screens can tell failures apart. */
export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}
