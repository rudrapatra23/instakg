const META_APP_ID = process.env.META_APP_ID;
const META_APP_SECRET = process.env.META_APP_SECRET;
const META_LOGIN_CONFIG_ID = process.env.META_LOGIN_CONFIG_ID;
const META_REDIRECT_URI = process.env.META_REDIRECT_URI;
const META_API_VERSION = process.env.META_API_VERSION ?? "v27.0";

function getMetaConfig() {
  if (
    !META_APP_ID ||
    !META_APP_SECRET ||
    !META_LOGIN_CONFIG_ID ||
    !META_REDIRECT_URI
  ) {
    throw new Error("Meta OAuth environment variables are missing");
  }

  return {
    appId: META_APP_ID,
    appSecret: META_APP_SECRET,
    configId: META_LOGIN_CONFIG_ID,
    redirectUri: META_REDIRECT_URI,
  };
}

// Build the Unified Login URL.
export function buildInstagramLoginUrl(state: string): string {
  const config = getMetaConfig();

  const url = new URL("https://www.facebook.com/dialog/oauth");

  url.searchParams.set("client_id", config.appId);
  url.searchParams.set("config_id", config.configId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("display", "popup");
  url.searchParams.set("prompt", "login");
  url.searchParams.set("state", state);

  return url.toString();
}

type MetaTokenResponse = {
  access_token: string;
  token_type?: string;
  expires_in?: number;
};

type MetaBusinessResponse = {
  id: string;
  client_business_id: string;
};

type MetaInstagramAccount = {
  id: string;
  username: string;
};

type MetaInstagramAccountsResponse = {
  data: MetaInstagramAccount[];
  paging?: {
    next?: string;
  };
};

async function metaGet<T>(
  path: string,
  params: Record<string, string>,
): Promise<T> {
  const url = new URL(
    `https://graph.facebook.com/${META_API_VERSION}/${path}`,
  );

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url);

  const data = await response.json();

  if (!response.ok || data.error) {
    const message =
      data.error?.message ?? "Meta API request failed";

    throw new Error(`Meta API error: ${message}`);
  }

  return data as T;
}

// Exchange the authorization code for a Business Integration
// System User Access Token.

export async function exchangeInstagramCode(
  code: string,
): Promise<MetaTokenResponse> {
  const config = getMetaConfig();

  return metaGet<MetaTokenResponse>("oauth/access_token", {
    client_id: config.appId,
    client_secret: config.appSecret,
    redirect_uri: config.redirectUri,
    code,
  });
}


// Get the customer's business portfolio ID.
export async function getInstagramClientBusiness(
  accessToken: string,
): Promise<MetaBusinessResponse> {
  return metaGet<MetaBusinessResponse>("me", {
    fields: "id,client_business_id",
    access_token: accessToken,
  });
}

// Get the Instagram accounts shared by the customer.
export async function getAssignedInstagramAccounts(
  accessToken: string,
): Promise<MetaInstagramAccount[]> {
  const result =
    await metaGet<MetaInstagramAccountsResponse>(
      "me/assigned_instagram_accounts",
      {
        fields: "id,username",
        access_token: accessToken,
      },
    );

  return result.data ?? [];
}
