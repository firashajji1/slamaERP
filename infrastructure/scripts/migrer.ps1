$ErrorActionPreference = 'Stop'

pnpm.cmd --filter api exec prisma generate
pnpm.cmd --filter api exec prisma migrate dev
