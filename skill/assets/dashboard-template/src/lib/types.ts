export const platforms = ["instagram", "tiktok", "linkedin", "youtube"] as const;
export type Platform = (typeof platforms)[number];

export type CanonicalMetric =
  | "views"
  | "reach"
  | "impressions"
  | "engagements"
  | "followers"
  | "watch_minutes"
  | "average_view_duration";

export interface MetricValue {
  sourceMetric: string;
  canonicalMetric?: CanonicalMetric;
  value: number;
  unit?: string;
  recordedAt?: Date;
}

export interface AccountPayload {
  externalId: string;
  displayName: string;
  metrics: MetricValue[];
  raw: unknown;
}

export interface ContentPayload {
  externalId: string;
  type: string;
  title?: string;
  description?: string;
  permalink?: string;
  thumbnailUrl?: string;
  publishedAt: Date;
  metrics: MetricValue[];
  raw: unknown;
}

export interface TokenPayload {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  scopes?: string;
}

export interface ProviderCredential {
  clientId: string;
  clientSecret: string;
  organizationId?: string | null;
  baseUrl?: string | null;
}

export interface StoredConnection {
  id: string;
  externalId: string;
  accessToken: string;
  refreshToken?: string | null;
  tokenExpiresAt?: Date | null;
}

export interface PlatformAdapter {
  platform: Platform;
  scopes: string[];
  authorizationUrl(credential: ProviderCredential, redirectUri: string, state: string): string;
  exchangeCode(credential: ProviderCredential, redirectUri: string, code: string): Promise<TokenPayload>;
  refreshAccessToken(credential: ProviderCredential, refreshToken: string): Promise<TokenPayload>;
  fetchAccount(connection: StoredConnection, credential: ProviderCredential): Promise<AccountPayload>;
  fetchContent(connection: StoredConnection, credential: ProviderCredential): Promise<ContentPayload[]>;
}
