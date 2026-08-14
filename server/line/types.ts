export const PLATFORM_TENANT_SLUG = "platform";

export type LineTenant = {
  id: string;
  slug: string;
  name: string;
  status: "draft" | "active" | "disabled";
  loginChannelId: string;
  loginChannelSecret: string;
  liffId: string;
  messagingChannelId: string;
  messagingChannelSecret: string;
  channelAccessToken: string;
  oaBasicId: string;
  botUserId: string;
  autoReplyEnabled: boolean;
  autoReplyText: string;
};

export type LineOAuthTokenResponse = {
  access_token: string;
  expires_in: number;
  id_token?: string;
  refresh_token?: string;
  scope: string;
  token_type: string;
};

export type LineProfile = {
  userId: string;
  displayName: string;
  pictureUrl?: string;
  statusMessage?: string;
};

export type LineIdTokenPayload = {
  sub: string;
  name?: string;
  picture?: string;
  email?: string;
  nonce?: string;
};
