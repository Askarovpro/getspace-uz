FROM node:22-bookworm-slim

ENV NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --include=dev

ARG BUILD_DATABASE_URL
ENV DATABASE_URL=$BUILD_DATABASE_URL

COPY . ./
RUN npx prisma generate && npm run build && npm prune --omit=dev

ENV NODE_ENV=production

RUN chown -R node:node /app
USER node

EXPOSE 3000

CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0", "--port", "3000"]
