import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import { createClient } from '@libsql/client'
import path from 'path'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Windows-safe absolute path: must use file:/// followed by the path with forward slashes
const rawPath = path.join(process.cwd(), 'dev.db').replace(/\\/g, '/');
const absoluteDbPath = `file:///${rawPath}`;

console.log('--- DB CONNECTION ATTEMPT ---');
console.log('Path:', absoluteDbPath);

const libsql = createClient({
  url: absoluteDbPath
})

const adapter = new PrismaLibSql(libsql)

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
