export interface SalesforceAuthResponse {
  access_token: string;
  instance_url: string;
}

export async function getSalesforceAccessToken(): Promise<SalesforceAuthResponse> {
  const tokenUrl = process.env.SF_TOKENURL!;
  const params = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: process.env.SF_CLIENT_ID!,
    client_secret: process.env.SF_CLIENT_SECRET!,
  });

  const response = await fetch(tokenUrl, {
    method: "POST",
    body: params,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  if (!response.ok) {
    throw new Error(`Salesforce auth failed: ${response.statusText}`);
  }

  const data = await response.json();

  return {
    access_token: data.access_token,
    instance_url: data.instance_url,
  };
}
