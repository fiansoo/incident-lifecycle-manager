FROM owasp/modsecurity-crs:nginx

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends --only-upgrade \
      libgssapi-krb5-2 libk5crypto3 libkrb5-3 libkrb5support0 libzstd1 \
    && rm -rf /var/lib/apt/lists/*
USER nginx

COPY default.conf /etc/nginx/templates/conf.d/default.conf.template
COPY modsecurity.conf /etc/nginx/modsecurity/main.conf

RUN mkdir -p /etc/nginx/certs && \
    openssl req -x509 -nodes -newkey rsa:2048 \
      -keyout /etc/nginx/certs/server.key \
      -out /etc/nginx/certs/server.crt \
      -days 365 \
      -subj "/CN=localhost"
