# Friheim site: Astro builds to static HTML/CSS/JS; production serves
# files with a tiny stdlib server and proxies /api/* to the API
# container (admorelli/friheim-api). No Node in production, no
# database credentials or database network access here.
FROM docker.io/library/node:22-bookworm-slim AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY astro.config.mjs ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM docker.io/library/ubuntu:22.04
RUN apt-get update -qq \
    && apt-get install -y -qq --no-install-recommends python3 curl \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /srv/friheim-site
COPY server.py /usr/local/bin/friheim-site
COPY --from=build /build/dist /srv/friheim-site
RUN chmod 755 /usr/local/bin/friheim-site
ENV FRIHEIM_SITE_ROOT=/srv/friheim-site FRIHEIM_SITE_PORT=8080 \
    FRIHEIM_API_UPSTREAM=http://api:8081
EXPOSE 8080
USER nobody
HEALTHCHECK --interval=10s --timeout=3s --retries=3 \
    CMD curl -fsS http://127.0.0.1:8080/ >/dev/null || exit 1
ENTRYPOINT ["python3", "/usr/local/bin/friheim-site"]
