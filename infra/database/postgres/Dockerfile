FROM --platform=$BUILDPLATFORM golang:1.27-alpine3.24 AS gosu-build
ARG TARGETARCH
ARG TARGETVARIANT
WORKDIR /src
# gosu 1.20, rebuilt with a supported Go toolchain.
ADD https://github.com/tianon/gosu.git#29b939aa5bd4dc588af765b8248f6e39150d2565 .
RUN variant="${TARGETVARIANT:-v7}" \
    && CGO_ENABLED=0 GOOS=linux GOARCH="$TARGETARCH" GOARM="${variant#v}" \
      go build -trimpath -o /out/gosu .

FROM postgres:18

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl jq \
    && apt-get install -y --no-install-recommends --only-upgrade libzstd1 zstd \
    && rm -rf /var/lib/apt/lists/*

COPY --from=gosu-build /out/gosu /usr/local/bin/gosu
COPY infra/vault/vault-fetch.sh /usr/local/bin/vault-fetch.sh
COPY infra/database/postgres/entrypoint.sh /usr/local/bin/vault-entrypoint.sh

RUN chmod +x /usr/local/bin/vault-entrypoint.sh /usr/local/bin/vault-fetch.sh

ENTRYPOINT ["/usr/local/bin/vault-entrypoint.sh"]
CMD ["postgres"]
