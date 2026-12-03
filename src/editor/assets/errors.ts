export type UploadErrorCode = 'too-large' | 'unsupported' | 'quota' | 'storage-unavailable';

export class UploadError extends Error {
  readonly code: UploadErrorCode;

  constructor(code: UploadErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'UploadError';
    this.code = code;
  }
}
