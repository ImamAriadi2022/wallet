export interface ExchangeRateResponse {
  result: string;
  conversion_rates: { IDR: number };
}

export async function getUsdToIdrRate(
  apiKey: string,
  baseUrl: string
): Promise<number | null> {
  try {
    const url = `${baseUrl}/${apiKey}/latest/USD`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data: ExchangeRateResponse = await res.json();
    if (data.result !== "success") return null;
    return data.conversion_rates.IDR;
  } catch {
    return null;
  }
}
