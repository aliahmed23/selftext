const SUPADATA_METADATA_URL = "https://api.supadata.ai/v1/metadata";

const X_URL_RE = /^https?:\/\/(www\.)?(x\.com|twitter\.com)\//i;

export function isXUrl(url: string): boolean {
  return X_URL_RE.test(url);
}

export interface TweetData {
  text: string;
  author: string;
}

export async function fetchTweetData(url: string): Promise<TweetData> {
  const res = await fetch(
    `${SUPADATA_METADATA_URL}?url=${encodeURIComponent(url)}`,
    {
      headers: { "x-api-key": process.env.SUPADATA_API_KEY! },
    }
  );

  const data = await res.json();

  if (!res.ok || data.error) {
    throw new Error(`Supadata metadata failed: ${JSON.stringify(data)}`);
  }

  return {
    text: data.description ?? "",
    author: data.author?.username ?? "",
  };
}
