import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.loginAttempt.deleteMany();
  console.log("Unlocked!");
}

main().finally(() => prisma.$disconnect());
