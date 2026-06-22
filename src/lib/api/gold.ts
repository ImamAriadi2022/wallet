export interface MetalsPrice {
  success: boolean;
  rates: { XAU: number; XAG: number };
}

export async function getGoldPrice(
  apiKey: string,
  baseUrl: string
): Promise<number | null> {
  try {
    const url = `${baseUrl}/latest?access_key=${apiKey}&base=USD&symbols=XAU`;
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data: MetalsPrice = await res.json();
    if (!data.success) return null;
    return data.rates.XAU;
  } catch {
    return null;
  }
}
