export interface FinnhubQuote {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
  t: number;
}

export async function getStockQuote(
  symbol: string,
  apiKey: string,
  baseUrl: string
): Promise<FinnhubQuote | null> {
  try {
    const url = `${baseUrl}/quote?symbol=${symbol}&token=${apiKey}`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
