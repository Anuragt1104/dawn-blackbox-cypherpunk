const sanitize = (url: string) => url.replace(/\/+$/, '');

const rawBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:4000';

const toWebsocket = (httpUrl: string) => {
  try {
    const parsed = new URL(httpUrl);
    parsed.protocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
    return sanitize(parsed.toString());
  } catch {
    console.warn('Invalid backend URL provided, falling back to ws://localhost:4000');
    return 'ws://localhost:4000';
  }
};

export const backendBaseUrl = sanitize(rawBackendUrl);
export const backendWsUrl = toWebsocket(rawBackendUrl);
export const defaultGuardianFeatureProfile = {
  burst: 0.15,
  latency: 42,
  anomaly: 0.12,
  resilience: 0.78
};
export const solanaRpcUrl = process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? 'https://api.devnet.solana.com';