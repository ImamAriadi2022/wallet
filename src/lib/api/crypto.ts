export interface CoinGeckoPrice {
  [coinId: string]: { usd: number; usd_24h_change?: number };
}

export async function getCryptoPrices(
  coinIds: string[],
  apiKey: string,
  baseUrl: string
): Promise<CoinGeckoPrice | null> {
  try {
    const ids = coinIds.join(",");
    const url = apiKey
      ? `${baseUrl}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&x_cg_pro_api_key=${apiKey}`
      : `${baseUrl}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export const COINGECKO_COIN_IDS: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  SOL: "solana",
  BNB: "binancecoin",
  XRP: "ripple",
  ADA: "cardano",
  DOT: "polkadot",
  DOGE: "dogecoin",
};
