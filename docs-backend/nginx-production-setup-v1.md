# Nginx Production Setup v1

Nginx native configuration was syntax-tested and activated from the supplied native Nginx installation. It proxies `127.0.0.1:80` to the Docker-bound application at `127.0.0.1:3000`, with gzip, security headers, PWA service-worker handling, and 120-second proxy timeouts.

Verified through the proxy: `/`, all six landing routes, `/admin`, `/api/health/live`, and `/api/health/ready` returned HTTP 200. Configure real `server_name`, certificates, and HTTPS on the Ubuntu VPS before launch.
