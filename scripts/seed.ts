import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Update ALL existing products to have sizes
  const products = await prisma.product.findMany();
  for (const product of products) {
    const existingSizes = await prisma.productSize.findMany({
      where: { productId: product.id }
    });

    if (existingSizes.length === 0) {
      await prisma.productSize.createMany({
        data: [
          { productId: product.id, size: 'S', stock: 10 },
          { productId: product.id, size: 'M', stock: 15 },
          { productId: product.id, size: 'L', stock: 20 },
          { productId: product.id, size: 'XL', stock: 5 },
        ]
      });
      console.log(`Menambahkan varian ukuran S, M, L, XL untuk produk: ${product.name}`);
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
