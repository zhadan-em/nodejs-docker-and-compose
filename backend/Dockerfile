FROM node:24-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME/bin:$PNPM_HOME:$PATH"
RUN corepack enable

WORKDIR /app


FROM base AS builder

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

RUN pnpm prune --prod


FROM base AS production

WORKDIR /app

COPY --from=builder /app/package.json ./

RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm add -g pm2@7.1.4

COPY --from=builder /app/dist ./dist/
COPY --from=builder /app/node_modules ./node_modules/
COPY ./ecosystem.config.js ./

EXPOSE 4000

CMD ["pm2-runtime", "ecosystem.config.js"]
