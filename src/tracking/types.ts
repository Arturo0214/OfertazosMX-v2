export interface TrackedLink {
  shortCode: string;
  fullUrl: string;
  dealId?: string;
  channel?: string;
}

export interface ClickEvent {
  shortCode: string;
  dealId?: string;
  channel?: string;
  userAgent?: string;
  ipHash?: string;
  referer?: string;
}

export interface ConversionEvent {
  dealId: string;
  channel?: string;
  revenue: number;
  orderId?: string;
}
