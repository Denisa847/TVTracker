import prisma from '../lib/prisma.js'

export async function login(req, res) {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' })
  }

  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      role: {
        include: {
          permissions: true,
        },
      },
    },
  })

  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'Invalid username or password' })
  }

  res.json({
    id: user.id,
    username: user.username,
    role: user.role.name,
    permissions: user.role.permissions.map((permission) => permission.action),
  })
}