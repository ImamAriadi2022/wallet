import { ApiIntegrationRepository } from "@/server/admin/system/ApiIntegrationRepository";

const DEFAULT_INTEGRATIONS = [
  {
    slot: "crypto",
    name: "Crypto Prices",
    provider: "CoinGecko",
    apiKey: "",
    endpoint: "",
  },
  {
    slot: "exchange_rate",
    name: "Currency Exchange",
    provider: "ExchangeRate API",
    apiKey: "",
    endpoint: "",
  },
  {
    slot: "stocks",
    name: "US Stock Prices",
    provider: "Finnhub",
    apiKey: "",
    endpoint: "",
  },
  {
    slot: "metals",
    name: "Gold Prices",
    provider: "Metals API",
    apiKey: "",
    endpoint: "",
  },
] as const;

export type ApiIntegrationItem = {
  id: string;
  slot: string;
  provider: string;
  name: string;
  apiKey: string;
  endpoint: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type ApiIntegrationInput = {
  id?: string;
  slot: string;
  provider: string;
  name: string;
  apiKey?: string | null;
  endpoint?: string | null;
  isActive?: boolean;
};

type FlatApiIntegrationConfig = {
  apiCoinGeckoKey: string;
  apiCoinGeckoEndpoint: string;
  apiExchangeRateKey: string;
  apiExchangeRateEndpoint: string;
  apiFinnhubKey: string;
  apiFinnhubEndpoint: string;
  apiMetalsKey: string;
  apiMetalsEndpoint: string;
};

function getDefaultConfig(): FlatApiIntegrationConfig {
  return {
    apiCoinGeckoKey: "",
    apiCoinGeckoEndpoint: "",
    apiExchangeRateKey: "",
    apiExchangeRateEndpoint: "",
    apiFinnhubKey: "",
    apiFinnhubEndpoint: "",
    apiMetalsKey: "",
    apiMetalsEndpoint: "",
  };
}

function mapRowsToFlatConfig(rows: Array<{ slot: string; apiKey: string | null; endpoint: string | null; isActive: boolean }>) {
  const config = getDefaultConfig();
  for (const row of rows) {
    if (!row.isActive) continue;
    if (row.slot === "crypto") {
      config.apiCoinGeckoKey = row.apiKey || "";
      config.apiCoinGeckoEndpoint = row.endpoint || "";
    }
    if (row.slot === "exchange_rate") {
      config.apiExchangeRateKey = row.apiKey || "";
      config.apiExchangeRateEndpoint = row.endpoint || "";
    }
    if (row.slot === "stocks") {
      config.apiFinnhubKey = row.apiKey || "";
      config.apiFinnhubEndpoint = row.endpoint || "";
    }
    if (row.slot === "metals") {
      config.apiMetalsKey = row.apiKey || "";
      config.apiMetalsEndpoint = row.endpoint || "";
    }
  }
  return config;
}

function normalizeIntegration(item: ApiIntegrationInput) {
  return {
    slot: item.slot.trim(),
    provider: item.provider.trim(),
    name: item.name.trim(),
    apiKey: item.apiKey ?? null,
    endpoint: item.endpoint ?? null,
    isActive: item.isActive ?? true,
  };
}

export class ApiIntegrationService {
  private repository: ApiIntegrationRepository;

  constructor() {
    this.repository = new ApiIntegrationRepository();
  }

  async ensureDefaults() {
    const existing = await this.repository.findMany();
    const existingSlots = new Set(existing.map((row) => row.slot));
    const missing = DEFAULT_INTEGRATIONS.filter((item) => !existingSlots.has(item.slot));

    if (missing.length > 0) {
      await Promise.all(
        missing.map((item) =>
          this.repository.create({
            slot: item.slot,
            provider: item.provider,
            name: item.name,
            apiKey: item.apiKey,
            endpoint: item.endpoint,
            isActive: true,
          })
        )
      );
    }
  }

  async getAll(): Promise<ApiIntegrationItem[]> {
    await this.ensureDefaults();
    const rows = await this.repository.findMany({ orderBy: { slot: "asc" } });
    return rows.map((row) => ({
      id: row.id,
      slot: row.slot,
      provider: row.provider,
      name: row.name,
      apiKey: row.apiKey || "",
      endpoint: row.endpoint || "",
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }

  async getConfig() {
    const rows = await this.getAll();
    return mapRowsToFlatConfig(rows);
  }

  async saveAll(items: ApiIntegrationInput[]) {
    await this.ensureDefaults();
    const incomingSlots = new Set(items.map((item) => item.slot.trim()).filter(Boolean));

    const results = await Promise.all(
      items.map(async (item) => {
        const normalized = normalizeIntegration(item);
        const current = await this.repository.findBySlot(normalized.slot);
        if (current) {
          return this.repository.update(current.id, {
            provider: normalized.provider,
            name: normalized.name,
            apiKey: normalized.apiKey,
            endpoint: normalized.endpoint,
            isActive: normalized.isActive,
          });
        }
        return this.repository.create({
          slot: normalized.slot,
          provider: normalized.provider,
          name: normalized.name,
          apiKey: normalized.apiKey,
          endpoint: normalized.endpoint,
          isActive: normalized.isActive,
        });
        })
    );

    const existing = await this.repository.findMany();
    await Promise.all(
      existing
        .filter((row) => !incomingSlots.has(row.slot))
        .map((row) => this.repository.delete(row.id))
    );

    return results.map((row) => ({
      id: row.id,
      slot: row.slot,
      provider: row.provider,
      name: row.name,
      apiKey: row.apiKey || "",
      endpoint: row.endpoint || "",
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }
}
