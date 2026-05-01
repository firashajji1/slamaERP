FROM node:20-alpine
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY applications/web/package.json applications/web/package.json
COPY packages/config-typescript/package.json packages/config-typescript/package.json
COPY packages/config-eslint/package.json packages/config-eslint/package.json
COPY packages/config-prettier/package.json packages/config-prettier/package.json

RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm --filter web build

CMD ["pnpm", "--filter", "web", "preview", "--host", "0.0.0.0", "--port", "5173"]
