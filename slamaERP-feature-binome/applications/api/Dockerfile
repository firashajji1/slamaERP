FROM node:20-bookworm-slim AS base
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY applications/api/package.json applications/api/package.json
COPY packages/config-typescript/package.json packages/config-typescript/package.json
COPY packages/config-eslint/package.json packages/config-eslint/package.json
COPY packages/config-prettier/package.json packages/config-prettier/package.json
COPY packages/types-communs/package.json packages/types-communs/package.json

RUN pnpm install --frozen-lockfile

COPY . .
WORKDIR /app/applications/api
ENV DATABASE_URL=postgresql://slamaerp:slamaerp@postgres:5432/slamaerp?schema=public
RUN pnpm exec prisma generate
WORKDIR /app
RUN pnpm --filter api build

CMD ["pnpm", "--filter", "api", "start:prod"]
