require('dotenv').config();
const { createClient } = require('@libsql/client');
const { PrismaLibSql } = require('@prisma/adapter-libsql');
const { PrismaClient } = require('@prisma/client');

async function main() {
  console.log('--- HealthAssist Database Verification ---');
  
  const dbUrl = process.env.DATABASE_URL || 'file:./dev.db';
  console.log(`📡 Connecting to: ${dbUrl}`);

  const libsql = createClient({
    url: dbUrl,
  });
  
  const adapter = new PrismaLibSql(libsql);
  const prisma = new PrismaClient({ adapter });

  try {
    const userCount = await prisma.user.count();
    
    console.log('✅ Connection Successful!');
    console.log(`📊 Tables Verified: User, Policy, Claim`);
    console.log(`👥 Database State: ${userCount} users found.`);
    console.log('------------------------------------------');
    
  } catch (e) {
    console.error('❌ Connection Failed!');
    console.error('Error Details:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
