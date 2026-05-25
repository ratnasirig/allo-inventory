import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create warehouses
  const warehouse1 = await prisma.warehouse.upsert({
    where: { id: 'wh-mumbai' },
    update: {},
    create: {
      id: 'wh-mumbai',
      name: 'Mumbai Warehouse',
      location: 'Mumbai, India',
    },
  })

  const warehouse2 = await prisma.warehouse.upsert({
    where: { id: 'wh-delhi' },
    update: {},
    create: {
      id: 'wh-delhi',
      name: 'Delhi Warehouse',
      location: 'Delhi, India',
    },
  })

  // Create products
  const product1 = await prisma.product.upsert({
    where: { id: 'prod-iphone' },
    update: {},
    create: {
      id: 'prod-iphone',
      name: 'iPhone 15 Pro',
      description: 'Latest Apple iPhone with titanium design',
    },
  })

  const product2 = await prisma.product.upsert({
    where: { id: 'prod-macbook' },
    update: {},
    create: {
      id: 'prod-macbook',
      name: 'MacBook Air M3',
      description: 'Thin and powerful laptop with M3 chip',
    },
  })

  const product3 = await prisma.product.upsert({
    where: { id: 'prod-airpods' },
    update: {},
    create: {
      id: 'prod-airpods',
      name: 'AirPods Pro',
      description: 'Wireless earbuds with noise cancellation',
    },
  })

  // Create stock
  await prisma.stock.upsert({
    where: {
      productId_warehouseId: {
        productId: 'prod-iphone',
        warehouseId: 'wh-mumbai',
      },
    },
    update: {},
    create: {
      productId: 'prod-iphone',
      warehouseId: 'wh-mumbai',
      total: 10,
      reserved: 0,
    },
  })

  await prisma.stock.upsert({
    where: {
      productId_warehouseId: {
        productId: 'prod-iphone',
        warehouseId: 'wh-delhi',
      },
    },
    update: {},
    create: {
      productId: 'prod-iphone',
      warehouseId: 'wh-delhi',
      total: 5,
      reserved: 0,
    },
  })

  await prisma.stock.upsert({
    where: {
      productId_warehouseId: {
        productId: 'prod-macbook',
        warehouseId: 'wh-mumbai',
      },
    },
    update: {},
    create: {
      productId: 'prod-macbook',
      warehouseId: 'wh-mumbai',
      total: 8,
      reserved: 0,
    },
  })

  await prisma.stock.upsert({
    where: {
      productId_warehouseId: {
        productId: 'prod-airpods',
        warehouseId: 'wh-delhi',
      },
    },
    update: {},
    create: {
      productId: 'prod-airpods',
      warehouseId: 'wh-delhi',
      total: 20,
      reserved: 0,
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log(`Warehouses: Mumbai, Delhi`)
  console.log(`Products: iPhone 15 Pro, MacBook Air M3, AirPods Pro`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())