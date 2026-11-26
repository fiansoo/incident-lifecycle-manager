FROM postgres:18-alpine

# The backup scheduler does not invoke the upstream entrypoint or switch users.
RUN apk upgrade --no-cache libxml2 \
    && apk add --no-cache bash curl jq \
    && rm -f /usr/local/bin/gosu

WORKDIR /scripts

COPY infra/vault/vault-fetch.sh /usr/local/bin/vault-fetch.sh
COPY infra/database/db-backup-service/db.backup.sh ./
COPY infra/database/db-backup-service/entrypoint.sh ./

RUN chmod +x ./db.backup.sh ./entrypoint.sh /usr/local/bin/vault-fetch.sh

ENTRYPOINT ["/scripts/entrypoint.sh"]
