import prisma from '../src/lib/prisma.js'
import bcrypt from 'bcrypt'

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin' },
  })

  const userRole = await prisma.role.upsert({
    where: { name: 'user' },
    update: {},
    create: { name: 'user' },
  })

  const adminActions = ['create', 'read', 'update', 'delete', 'generator']
  const userActions = ['create', 'read', 'update', 'delete']

 
  for (const action of adminActions) {
    await prisma.permission.upsert({
      where: {
        action_roleId: {
          action,
          roleId: adminRole.id,
        },
      },
      update: {},
      create: {
        action,
        roleId: adminRole.id,
      },
    })
  }

  for (const action of userActions) {
    await prisma.permission.upsert({
      where: {
        action_roleId: {
          action,
          roleId: userRole.id,
        },
      },
      update: {},
      create: {
        action,
        roleId: userRole.id,
      },
    })
  }

  const hashedAdminPassword = await bcrypt.hash('admin123', 10)
const hashedUserPassword = await bcrypt.hash('user123', 10)

await prisma.user.upsert({
  where: { username: 'admin' },
  update: {
    password: hashedAdminPassword,
    roleId: adminRole.id,
  },
  create: {
    username: 'admin',
    password: hashedAdminPassword,
    roleId: adminRole.id,
  },
})

await prisma.user.upsert({
  where: { username: 'user' },
  update: {
    password: hashedUserPassword,
    roleId: userRole.id,
  },
  create: {
    username: 'user',
    password: hashedUserPassword,
    roleId: userRole.id,
  },
})

  console.log('Seed completed')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })