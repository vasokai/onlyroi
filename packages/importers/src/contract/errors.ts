export class FirmRequestError extends Error {
  constructor(
    readonly url: string,
    readonly status: number,
  ) {
    super(`Request failed with status ${status}`);
    this.name = 'FirmRequestError';
  }
}

export class SessionExpiredError extends Error {
  constructor() {
    super('The firm session is missing or expired');
    this.name = 'SessionExpiredError';
  }
}

export class UnexpectedResponseError extends Error {
  constructor(readonly step: string) {
    super(`Unexpected response shape in step "${step}"`);
    this.name = 'UnexpectedResponseError';
  }
}
