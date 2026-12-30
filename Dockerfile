FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,id=konsepstifin-npm,target=/root/.npm,sharing=locked npm ci --prefer-offline --no-audit --no-fund

FROM deps AS builder
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
# Fail during build, not after rollout, if Node cannot resolve the voucher worker runtime imports.
RUN node -e "import('./src/lib/voucher-service.ts').then(() => console.log('Voucher worker runtime imports OK'))"
RUN node -e "Promise.all([import('./src/lib/starsender-client.ts'), import('./src/lib/integration-settings.ts'), import('./src/lib/mailketing-client.ts')]).then(() => console.log('WhatsApp and email worker runtime imports OK'))"
RUN node -e "import('./src/lib/learning-service.ts').then(() => console.log('Learning worker runtime imports OK'))"
ARG NEXT_PUBLIC_META_PIXEL_ID
RUN --mount=type=cache,id=konsepstifin-next,target=/app/.next/cache,sharing=locked npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
COPY --chown=node:node --from=builder /app/public ./public
COPY --chown=node:node --from=builder /app/private/v15 ./private/v15
COPY --chown=node:node --from=builder /app/.next/standalone ./
COPY --chown=node:node --from=builder /app/.next/static ./.next/static
# Operator commands run from this exact runner, using Node 24 native TypeScript support.
COPY --chown=node:node --from=builder /app/scripts ./scripts
COPY --chown=node:node --from=builder /app/src/lib/email-studio.ts /app/src/lib/education-series.ts ./src/lib/
COPY --chown=node:node --from=builder /app/src/lib/mail-center.ts /app/src/lib/mail-lists.ts ./src/lib/
COPY --chown=node:node --from=builder /app/src/lib/identity ./src/lib/identity
COPY --chown=node:node --from=builder /app/src/lib/network-domain.ts /app/src/lib/network-service.ts ./src/lib/
COPY --chown=node:node --from=builder /app/src/lib/voucher-domain.ts /app/src/lib/voucher-api.ts /app/src/lib/voucher-service.ts ./src/lib/
COPY --chown=node:node --from=deps /app/node_modules/postgres ./node_modules/postgres
COPY --chown=node:node --from=builder /app/src/lib/learning-service.ts /app/src/lib/workshop.ts /app/src/lib/product-readiness.ts /app/src/lib/product-cover-url.ts /app/src/lib/slug.ts /app/src/lib/portal-ui.ts /app/src/lib/starsender-client.ts /app/src/lib/whatsapp-media.ts /app/src/lib/integration-settings.ts /app/src/lib/whatsapp-store.ts /app/src/lib/mailketing-client.ts ./src/lib/
RUN node -e "Promise.all([import('./src/lib/learning-service.ts'), import('./src/lib/voucher-service.ts'), import('./src/lib/starsender-client.ts'), import('./src/lib/integration-settings.ts'), import('./src/lib/mailketing-client.ts')]).then(() => console.log('Runner runtime imports OK'))"
RUN mkdir -p /app/storage/learning /app/storage/stifin-sources /app/.next/cache && chown node:node /app /app/storage /app/storage/learning /app/storage/stifin-sources /app/.next/cache
USER node
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1
CMD ["node", "scripts/start-with-worker.mjs"]
