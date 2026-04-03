export class ScraperError extends Error {
  constructor(
    public retailer: string,
    message: string,
    public cause?: unknown,
  ) {
    super(`[${retailer}] ${message}`);
    this.name = 'ScraperError';
  }
}

export class ScoringError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message);
    this.name = 'ScoringError';
  }
}

export class CopyGenerationError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message);
    this.name = 'CopyGenerationError';
  }
}

export class ChannelPublishError extends Error {
  constructor(
    public channel: string,
    message: string,
    public cause?: unknown,
  ) {
    super(`[${channel}] ${message}`);
    this.name = 'ChannelPublishError';
  }
}
