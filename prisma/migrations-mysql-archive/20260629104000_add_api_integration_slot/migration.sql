ALTER TABLE `ApiIntegrationSetting`
  ADD COLUMN `slot` VARCHAR(191) NULL AFTER `id`;

UPDATE `ApiIntegrationSetting`
SET `slot` = CASE
  WHEN `provider` = 'CoinGecko' THEN 'crypto'
  WHEN `provider` = 'ExchangeRate API' THEN 'exchange_rate'
  WHEN `provider` = 'Finnhub' THEN 'stocks'
  WHEN `provider` = 'Metals API' THEN 'metals'
  ELSE LOWER(REPLACE(`provider`, ' ', '_'))
END
WHERE `slot` IS NULL;

ALTER TABLE `ApiIntegrationSetting`
  MODIFY `slot` VARCHAR(191) NOT NULL,
  ADD UNIQUE INDEX `ApiIntegrationSetting_slot_key`(`slot`),
  ADD INDEX `ApiIntegrationSetting_slot_idx`(`slot`);
