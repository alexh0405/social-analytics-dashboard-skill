import { fetchJson, ApiError } from "../http";
import { canonicalMetric, engagementTotal } from "../metrics";
import type {
  ContentPayload,
  MetricValue,
  Platform,
  PlatformAdapter,
} from "../types";

type Json = Record<string, unknown>;

function form(body: Record<string, string>): URLSearchParams {
  return new URLSearchParams(body);
}

function number(value: unknown): number | undefined {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function metrics(values: Record<string, unknown>, recordedAt = new Date()): MetricValue[] {
  return Object.entries(values).flatMap(([sourceMetric, raw]) => {
    const value = number(raw);
    return value === undefined ? [] : [{ sourceMetric, canonicalMetric: canonicalMetric(sourceMetric), value, recordedAt }];
  });
}

async function exchangeForm(url: string, body: Record<string, string>): Promise<Json> {
  return fetchJson<Json>(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form(body),
  });
}

const instagram: PlatformAdapter = {
  platform: "instagram",
  scopes: ["instagram_business_basic", "instagram_business_manage_insights"],
  authorizationUrl(credential, redirectUri, state) {
    const query = new URLSearchParams({
      enable_fb_login: "0",
      force_authentication: "1",
      client_id: credential.clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: this.scopes.join(","),
      state,
    });
    return `https://www.instagram.com/oauth/authorize?${query}`;
  },
  async exchangeCode(credential, redirectUri, code) {
    const result = await exchangeForm("https://api.instagram.com/oauth/access_token", {
      client_id: credential.clientId,
      client_secret: credential.clientSecret,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code,
    });
    return { accessToken: String(result.access_token), expiresIn: number(result.expires_in), scopes: this.scopes.join(" ") };
  },
  async refreshAccessToken(_credential, refreshToken) {
    const result = await fetchJson<Json>(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(refreshToken)}`);
    return { accessToken: String(result.access_token), refreshToken: String(result.access_token), expiresIn: number(result.expires_in) };
  },
  async fetchAccount(connection) {
    const fields = "user_id,username,account_type,media_count,followers_count";
    const raw = await fetchJson<Json>(`https://graph.instagram.com/me?fields=${fields}&access_token=${encodeURIComponent(connection.accessToken)}`);
    return {
      externalId: String(raw.user_id ?? raw.id),
      displayName: String(raw.username ?? "Instagram"),
      metrics: metrics({ followers_count: raw.followers_count, media_count: raw.media_count }),
      raw,
    };
  },
  async fetchContent(connection) {
    const url = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_product_type,permalink,timestamp,thumbnail_url,like_count,comments_count&limit=100&access_token=${encodeURIComponent(connection.accessToken)}`;
    const result = await fetchJson<{ data?: Json[] }>(url);
    return (result.data ?? []).map((item) => {
      const values = { like_count: item.like_count, comment_count: item.comments_count };
      return {
        externalId: String(item.id),
        type: String(item.media_product_type ?? item.media_type ?? "POST"),
        description: String(item.caption ?? ""),
        permalink: item.permalink ? String(item.permalink) : undefined,
        thumbnailUrl: item.thumbnail_url ? String(item.thumbnail_url) : undefined,
        publishedAt: new Date(String(item.timestamp)),
        metrics: [...metrics(values), { sourceMetric: "engagements", canonicalMetric: "engagements", value: engagementTotal(values) }],
        raw: item,
      } satisfies ContentPayload;
    });
  },
};

const tiktok: PlatformAdapter = {
  platform: "tiktok",
  scopes: ["user.info.basic", "user.info.profile", "user.info.stats", "video.list"],
  authorizationUrl(credential, redirectUri, state) {
    const query = new URLSearchParams({ client_key: credential.clientId, redirect_uri: redirectUri, response_type: "code", scope: this.scopes.join(","), state });
    return `https://www.tiktok.com/v2/auth/authorize/?${query}`;
  },
  async exchangeCode(credential, redirectUri, code) {
    const result = await exchangeForm("https://open.tiktokapis.com/v2/oauth/token/", {
      client_key: credential.clientId,
      client_secret: credential.clientSecret,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code,
    });
    return { accessToken: String(result.access_token), refreshToken: String(result.refresh_token ?? "") || undefined, expiresIn: number(result.expires_in), scopes: String(result.scope ?? "") };
  },
  async refreshAccessToken(credential, refreshToken) {
    const result = await exchangeForm("https://open.tiktokapis.com/v2/oauth/token/", {
      client_key: credential.clientId,
      client_secret: credential.clientSecret,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    });
    return { accessToken: String(result.access_token), refreshToken: String(result.refresh_token ?? refreshToken), expiresIn: number(result.expires_in), scopes: String(result.scope ?? "") };
  },
  async fetchAccount(connection) {
    const fields = "open_id,display_name,username,follower_count,following_count,likes_count,video_count";
    const result = await fetchJson<{ data?: { user?: Json } }>(`https://open.tiktokapis.com/v2/user/info/?fields=${fields}`, { headers: { Authorization: `Bearer ${connection.accessToken}` } });
    const raw = result.data?.user ?? {};
    return { externalId: String(raw.open_id), displayName: String(raw.display_name ?? raw.username ?? "TikTok"), metrics: metrics(raw), raw };
  },
  async fetchContent(connection) {
    const fields = "id,create_time,title,video_description,duration,cover_image_url,share_url,like_count,comment_count,share_count,view_count";
    const result = await fetchJson<{ data?: { videos?: Json[] } }>(`https://open.tiktokapis.com/v2/video/list/?fields=${fields}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${connection.accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ max_count: 20 }),
    });
    return (result.data?.videos ?? []).map((item) => {
      const values = { view_count: item.view_count, like_count: item.like_count, comment_count: item.comment_count, share_count: item.share_count };
      return {
        externalId: String(item.id), type: "VIDEO", title: String(item.title ?? ""), description: String(item.video_description ?? ""),
        permalink: String(item.share_url ?? ""), thumbnailUrl: String(item.cover_image_url ?? ""),
        publishedAt: new Date(Number(item.create_time) * 1000),
        metrics: [...metrics(values), { sourceMetric: "engagements", canonicalMetric: "engagements", value: engagementTotal(values) }], raw: item,
      } satisfies ContentPayload;
    });
  },
};

const youtube: PlatformAdapter = {
  platform: "youtube",
  scopes: ["https://www.googleapis.com/auth/youtube.readonly", "https://www.googleapis.com/auth/yt-analytics.readonly"],
  authorizationUrl(credential, redirectUri, state) {
    const query = new URLSearchParams({ client_id: credential.clientId, redirect_uri: redirectUri, response_type: "code", scope: this.scopes.join(" "), state, access_type: "offline", prompt: "consent" });
    return `https://accounts.google.com/o/oauth2/v2/auth?${query}`;
  },
  async exchangeCode(credential, redirectUri, code) {
    const result = await exchangeForm("https://oauth2.googleapis.com/token", { client_id: credential.clientId, client_secret: credential.clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code", code });
    return { accessToken: String(result.access_token), refreshToken: String(result.refresh_token ?? "") || undefined, expiresIn: number(result.expires_in), scopes: String(result.scope ?? "") };
  },
  async refreshAccessToken(credential, refreshToken) {
    const result = await exchangeForm("https://oauth2.googleapis.com/token", { client_id: credential.clientId, client_secret: credential.clientSecret, grant_type: "refresh_token", refresh_token: refreshToken });
    return { accessToken: String(result.access_token), refreshToken, expiresIn: number(result.expires_in), scopes: String(result.scope ?? "") };
  },
  async fetchAccount(connection) {
    const result = await fetchJson<{ items?: Json[] }>("https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true", { headers: { Authorization: `Bearer ${connection.accessToken}` } });
    const raw = result.items?.[0] ?? {};
    const snippet = (raw.snippet ?? {}) as Json;
    const stats = (raw.statistics ?? {}) as Json;
    return { externalId: String(raw.id), displayName: String(snippet.title ?? "YouTube"), metrics: metrics({ subscriber_count: stats.subscriberCount, views: stats.viewCount, video_count: stats.videoCount }), raw };
  },
  async fetchContent(connection) {
    const search = await fetchJson<{ items?: Array<{ id?: { videoId?: string }; snippet?: Json }> }>("https://www.googleapis.com/youtube/v3/search?part=snippet&forMine=true&type=video&maxResults=50&order=date", { headers: { Authorization: `Bearer ${connection.accessToken}` } });
    const ids = (search.items ?? []).map((item) => item.id?.videoId).filter((id): id is string => Boolean(id));
    if (!ids.length) return [];
    const details = await fetchJson<{ items?: Json[] }>(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${ids.join(",")}`, { headers: { Authorization: `Bearer ${connection.accessToken}` } });
    return (details.items ?? []).map((item) => {
      const snippet = (item.snippet ?? {}) as Json;
      const stats = (item.statistics ?? {}) as Json;
      const thumbnails = (snippet.thumbnails ?? {}) as Record<string, Json>;
      const values = { views: stats.viewCount, likes: stats.likeCount, comments: stats.commentCount };
      return { externalId: String(item.id), type: "VIDEO", title: String(snippet.title ?? ""), description: String(snippet.description ?? ""), permalink: `https://www.youtube.com/watch?v=${item.id}`, thumbnailUrl: String(thumbnails.medium?.url ?? ""), publishedAt: new Date(String(snippet.publishedAt)), metrics: [...metrics(values), { sourceMetric: "engagements", canonicalMetric: "engagements", value: engagementTotal(values) }], raw: item } satisfies ContentPayload;
    });
  },
};

function linkedInHeaders(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}`, "LinkedIn-Version": "202606", "X-Restli-Protocol-Version": "2.0.0" };
}

const linkedin: PlatformAdapter = {
  platform: "linkedin",
  scopes: ["openid", "profile", "r_member_profileAnalytics", "r_member_postAnalytics", "rw_organization_admin"],
  authorizationUrl(credential, redirectUri, state) {
    const query = new URLSearchParams({ response_type: "code", client_id: credential.clientId, redirect_uri: redirectUri, state, scope: this.scopes.join(" ") });
    return `https://www.linkedin.com/oauth/v2/authorization?${query}`;
  },
  async exchangeCode(credential, redirectUri, code) {
    const result = await exchangeForm("https://www.linkedin.com/oauth/v2/accessToken", { grant_type: "authorization_code", code, client_id: credential.clientId, client_secret: credential.clientSecret, redirect_uri: redirectUri });
    return { accessToken: String(result.access_token), refreshToken: String(result.refresh_token ?? "") || undefined, expiresIn: number(result.expires_in), scopes: String(result.scope ?? "") };
  },
  async refreshAccessToken(credential, refreshToken) {
    const result = await exchangeForm("https://www.linkedin.com/oauth/v2/accessToken", { grant_type: "refresh_token", refresh_token: refreshToken, client_id: credential.clientId, client_secret: credential.clientSecret });
    return { accessToken: String(result.access_token), refreshToken: String(result.refresh_token ?? refreshToken), expiresIn: number(result.expires_in), scopes: String(result.scope ?? "") };
  },
  async fetchAccount(connection, credential) {
    const raw = await fetchJson<Json>("https://api.linkedin.com/v2/userinfo", { headers: { Authorization: `Bearer ${connection.accessToken}` } });
    let followerCount: number | undefined;
    try {
      const endpoint = credential.organizationId
        ? `https://api.linkedin.com/rest/networkSizes/${encodeURIComponent(credential.organizationId)}?edgeType=CompanyFollowedByMember`
        : "https://api.linkedin.com/rest/memberFollowersCount?q=me";
      const result = await fetchJson<Json>(endpoint, { headers: linkedInHeaders(connection.accessToken) });
      const elements = result.elements as Json[] | undefined;
      followerCount = number(result.firstDegreeSize ?? elements?.[0]?.memberFollowersCount);
    } catch (error) {
      if (!(error instanceof ApiError && [403, 404].includes(error.status))) throw error;
    }
    return { externalId: credential.organizationId ?? String(raw.sub), displayName: credential.organizationId ? `LinkedIn ${credential.organizationId}` : String(raw.name ?? "LinkedIn"), metrics: metrics({ follower_count: followerCount }), raw };
  },
  async fetchContent(connection, credential) {
    const author = credential.organizationId ?? `urn:li:person:${connection.externalId}`;
    try {
      const query = new URLSearchParams({ q: "author", author, count: "50", sortBy: "LAST_MODIFIED" });
      const result = await fetchJson<{ elements?: Json[] }>(`https://api.linkedin.com/rest/posts?${query}`, { headers: linkedInHeaders(connection.accessToken) });
      const posts = result.elements ?? [];
      return await Promise.all(posts.map(async (post) => {
        const postId = String(post.id);
        const metricValues: MetricValue[] = [];
        if (credential.organizationId) {
          const statsQuery = new URLSearchParams({ q: "organizationalEntity", organizationalEntity: credential.organizationId, shares: `List(${postId})` });
          const stats = await fetchJson<{ elements?: Json[] }>(`https://api.linkedin.com/rest/organizationalEntityShareStatistics?${statsQuery}`, { headers: linkedInHeaders(connection.accessToken) });
          const total = (stats.elements?.[0]?.totalShareStatistics ?? {}) as Json;
          metricValues.push(...metrics({ impression_count: total.impressionCount, likes: total.likeCount, comments: total.commentCount, shares: total.shareCount, clicks: total.clickCount }));
          metricValues.push({ sourceMetric: "engagements", canonicalMetric: "engagements", value: engagementTotal({ likes: total.likeCount, comments: total.commentCount, shares: total.shareCount }) });
        } else {
          const requested = ["IMPRESSION", "MEMBERS_REACHED", "RESHARE", "REACTION", "COMMENT", "POST_SAVE", "POST_SEND", "LINK_CLICKS"];
          const results = await Promise.allSettled(requested.map((queryType) => {
            const statsQuery = new URLSearchParams({ q: "entity", entity: postId, queryType, aggregation: "TOTAL" });
            return fetchJson<{ elements?: Json[] }>(`https://api.linkedin.com/rest/memberCreatorPostAnalytics?${statsQuery}`, { headers: linkedInHeaders(connection.accessToken) }).then((stats) => ({ queryType, value: stats.elements?.[0]?.count }));
          }));
          const values: Record<string, unknown> = {};
          for (const response of results) if (response.status === "fulfilled") values[response.value.queryType.toLowerCase()] = response.value.value;
          metricValues.push(...metrics(values));
          metricValues.push({ sourceMetric: "engagements", canonicalMetric: "engagements", value: engagementTotal({ reactions: values.reaction, comments: values.comment, shares: values.reshare }) });
        }
        const commentary = post.commentary as string | undefined;
        return { externalId: postId, type: "POST", description: commentary, permalink: `https://www.linkedin.com/feed/update/${postId}`, publishedAt: new Date(Number(post.publishedAt ?? post.createdAt ?? Date.now())), metrics: metricValues, raw: post } satisfies ContentPayload;
      }));
    } catch (error) {
      if (error instanceof ApiError && [403, 404].includes(error.status)) return [];
      throw error;
    }
  },
};

const adapters: Record<Platform, PlatformAdapter> = { instagram, tiktok, linkedin, youtube };

export function getAdapter(platform: string): PlatformAdapter {
  const adapter = adapters[platform as Platform];
  if (!adapter) throw new Error(`Nicht unterstuetzte Plattform: ${platform}`);
  return adapter;
}

export const platformAdapters = adapters;
