/**
 * Vercel KV / Upstash Redis の REST API を呼ぶ小さなヘルパー。
 * KV_REST_API_URL と KV_REST_API_TOKEN が未設定なら null を返す（呼び出し側でメモリ保存に切り替える）。
 */
export function getKvConfig() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

export async function runKvCommand(command: string[]): Promise<unknown> {
  const kv = getKvConfig();
  if (!kv) return null;

  const response = await fetch(kv.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${kv.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`KV request failed: ${response.status}`);
  }

  const data = (await response.json()) as { result?: unknown };
  return data.result ?? null;
}
