import prisma from '../lib/prisma.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'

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

   await prisma.session.create({
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  })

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


export async function logout(req, res) {
  const result = await prisma.session.deleteMany({
    where: {
      userId: req.user.id,
    },
  })

  console.log('Deleted sessions:', result.count)

  res.json({ message: 'Logged out successfully' })
}


export async function forgotPassword(req, res) {
  const { username } = req.body

  if (!username) {
    return res.status(400).json({ message: 'Username is required' })
  }

  const user = await prisma.user.findUnique({
    where: { username },
  })

  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  const resetToken = crypto.randomBytes(32).toString('hex')
  const resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000)

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken,
      resetTokenExpires,
    },
  })

  res.json({
    message: 'Password reset token generated',
    resetToken,
  })
}

export async function resetPassword(req, res) {
  const { token, newPassword } = req.body

  if (!token || !newPassword) {
    return res.status(400).json({ message: 'Token and new password are required' })
  }

  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExpires: {
        gt: new Date(),
      },
    },
  })

  if (!user) {
    return res.status(400).json({ message: 'Invalid or expired reset token' })
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10)

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpires: null,
    },
  })

  await prisma.session.deleteMany({
    where: { userId: user.id },
  })

  res.json({ message: 'Password reset successfully' })
}