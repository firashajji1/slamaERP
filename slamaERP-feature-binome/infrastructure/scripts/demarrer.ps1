$ErrorActionPreference = 'Stop'

pnpm.cmd install
pnpm.cmd prisma:generate
pnpm.cmd prisma:migrate
pnpm.cmd seed
