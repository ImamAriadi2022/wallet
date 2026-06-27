# VPS Resource Usage v1

## System Resources

| Resource | Total | Used | Available | Usage % |
|----------|-------|------|-----------|---------|
| RAM | 969 MiB | 750 MiB | 77 MiB | 77% |
| Swap | 2.0 GiB | 888 MiB | 1.1 GiB | 43% |
| Disk | 20 GB | 14 GB | 5.4 GB | 72% |
| CPU | 1 Core | — | — | Moderate |

## Docker Container Resources

| Container | CPU % | Memory | Memory Limit | Memory % |
|-----------|-------|--------|-------------|----------|
| wallet-nextjs-1 | 0.11% | 55.34 MiB | 384 MiB | 14.41% |
| wallet-mysql-1 | 0.93% | 31.59 MiB | 384 MiB | 8.23% |

## Analysis

- **RAM**: 750 MiB used out of 969 MiB. With 2 GB swap, the system has effective ~3 GB memory for burst usage.
- **Docker**: Both containers are well within their 384 MiB limits.
- **CPU**: 1 core handles the load adequately during idle. Build process may spike to 100%.
- **Disk**: 14 GB used out of 20 GB. Cleanup of old Docker images recommended.

## Verdict

**✅ LAYAK untuk VPS 1GB RAM.** Resource usage is within acceptable limits.
