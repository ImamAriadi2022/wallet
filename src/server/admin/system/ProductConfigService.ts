import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";
import type { ProductConfig } from "@/types";

const PRODUCT_CONFIG_KEY = "global";

const DEFAULT_CONFIG: ProductConfig = {
  maintenanceMode: false,
  registrationEnabled: true,
  billingEnabled: true,
  aiEnabled: true,
  publicSharingEnabled: true,
  teamsEnabled: true,
  travelEnabled: true,
  goalsEnabled: true,
  aiGeminiEndpoint: "",
  aiGeminiKey: "",
  aiDeepseekEndpoint: "",
  aiDeepseekKey: "",
  aiGrokEndpoint: "",
  aiGrokKey: "",
  apiCoinGeckoKey: "",
  apiCoinGeckoEndpoint: "",
  apiExchangeRateKey: "",
  apiExchangeRateEndpoint: "",
  apiFinnhubKey: "",
  apiFinnhubEndpoint: "",
  apiMetalsKey: "",
  apiMetalsEndpoint: "",
};

function normalizeConfig(input: Partial<ProductConfig> | null | undefined): ProductConfig {
  return {
    ...DEFAULT_CONFIG,
    ...(input || {}),
  };
}

export class ProductConfigService {
  async getConfig(): Promise<ProductConfig> {
    const row = await prisma.productConfigSetting.findUnique({ where: { configKey: PRODUCT_CONFIG_KEY } });
    if (!row) {
      await prisma.productConfigSetting.create({
        data: {
          configKey: PRODUCT_CONFIG_KEY,
          configJson: JSON.stringify(DEFAULT_CONFIG),
        },
      });
      return DEFAULT_CONFIG;
    }

    try {
      const parsed = JSON.parse(row.configJson) as Partial<ProductConfig>;
      return normalizeConfig(parsed);
    } catch {
      return DEFAULT_CONFIG;
    }
  }

  async updateConfig(patch: Partial<ProductConfig>): Promise<ProductConfig> {
    const current = await this.getConfig();
    const next = normalizeConfig({ ...current, ...patch });

    const result = await prisma.productConfigSetting.upsert({
      where: { configKey: PRODUCT_CONFIG_KEY },
      create: {
        configKey: PRODUCT_CONFIG_KEY,
        configJson: JSON.stringify(next),
      },
      update: {
        configJson: JSON.stringify(next),
      },
    });

    if (!result) {
      throw new AppError(500, "Failed to save product configuration");
    }

    return next;
  }
}
