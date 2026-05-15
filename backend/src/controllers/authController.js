import prisma from '../lib/prisma.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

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

   if (!user) {
    return res.status(401).json({ message: 'Invalid username or password' })
  }

  const passwordIsValid = await bcrypt.compare(password, user.password)
  if(!passwordIsValid){
     return res.status(401).json({ message: 'Invalid username or password' })
  }

  const permissions = user.role.permissions.map((p) => p.action)

  const token=jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role.name,
      permissions,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  )

  res.json({
    token,
    user:{
    id: user.id,
    username: user.username,
    role: user.role.name,
    permissions,
    },
  })
}

export async function register(req, res) {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' })
  }

  const existingUser = await prisma.user.findUnique({
    where: { username },
  })

  if (existingUser) {
    return res.status(400).json({ message: 'Username already exists' })
  }

  const userRole = await prisma.role.findUnique({
    where: { name: 'user' },
  })

  if (!userRole) {
  return res.status(500).json({ message: 'Default user role not found' })
}

  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      username,
      password: hashedPassword,
      roleId: userRole.id,
    },
  })

  res.status(201).json({
    message: 'User registered successfully',
    user: {
      id: user.id,
      username: user.username,
    },
  })
}