import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')
  const admin = await prisma.user.upsert({
    where: { email: 'admin@nexai.os' },
    update: {},
    create: {
      email: 'admin@nexai.os',
      name: 'NEXAI Admin',
    },
  })
  console.log('Seeding completed. Admin created:', admin)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
