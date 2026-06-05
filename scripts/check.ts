import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient()

async function main() {
  const user = await prisma.user.findUnique({ where: { email: 'admin@afrils.com' } })
  console.log(user)
  if (user) {
    const match = await bcrypt.compare('Naufalraditya13', user.password);
    console.log('Password match:', match);
  }
}

main().finally(() => prisma.$disconnect())
