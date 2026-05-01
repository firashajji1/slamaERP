$ErrorActionPreference = 'Stop'

pnpm.cmd --filter api exec prisma db seed
