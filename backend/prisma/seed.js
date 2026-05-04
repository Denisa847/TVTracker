import prisma from '../src/lib/prisma.js'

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

   await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: 'admin123',
      roleId: adminRole.id,
    },
  })

  await prisma.user.upsert({
    where: { username: 'user' },
    update: {},
    create: {
      username: 'user',
      password: 'user123',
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