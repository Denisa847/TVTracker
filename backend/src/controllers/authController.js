import prisma from '../lib/prisma.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { sendResetCode, sendLoginCode } from '../lib/email.js'
import speakeasy from 'speakeasy'
import QRCode from 'qrcode'
import crypto from 'crypto'

async function createLoginSession(user) {
  const permissions = user.role.permissions.map((p) => p.action)

  const token = jwt.sign(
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

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role.name,
      permissions,
    },
  }
}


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

  if (!passwordIsValid) {
    return res.status(401).json({ message: 'Invalid username or password' })
  }

 const permissions = user.role.permissions.map((p) => p.action)

if (!user.email && user.role.name === 'admin') {
  const token = jwt.sign(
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

  return res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role.name,
      permissions,
    },
  })
}

if (!user.email) {
  return res.status(400).json({ message: 'This user does not have an email set' })
}

const loginCode = Math.floor(100000 + Math.random() * 900000).toString()
const loginCodeExpires = new Date(Date.now() + 10 * 60 * 1000)

await prisma.user.update({
  where: { id: user.id },
  data: {
    loginCode,
    loginCodeExpires,
  },
})

await sendLoginCode(user.email, loginCode)

return res.json({
  message: 'Login code sent to your email',
  username: user.username,
})

}

export async function verifyLoginCode(req, res) {
  const { username, code } = req.body

  if (!username || !code) {
    return res.status(400).json({ message: 'Username and code are required' })
  }

  const user = await prisma.user.findFirst({
    where: {
      username,
      loginCode: code,
      loginCodeExpires: {
        gt: new Date(),
      },
    },
    include: {
      role: {
        include: {
          permissions: true,
        },
      },
    },
  })

  if (!user) {
    return res.status(400).json({ message: 'Invalid or expired login code' })
  }

  const permissions = user.role.permissions.map((p) => p.action)

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role.name,
      permissions,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  )

  if (user.totpEnabled) {
  const mfaToken = crypto.randomBytes(32).toString('hex')
  const mfaTokenExpires = new Date(Date.now() + 5 * 60 * 1000)

  await prisma.user.update({
    where: { id: user.id },
    data: {
      loginCode: null,
      loginCodeExpires: null,
      mfaToken,
      mfaTokenExpires,
    },
  })

  return res.json({
    requiresAuthenticator: true,
    username: user.username,
    mfaToken,
    message: 'Authenticator code required',
  })
}

  await prisma.session.create({
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  })

  await prisma.user.update({
    where: { id: user.id },
    data: {
      loginCode: null,
      loginCodeExpires: null,
    },
  })

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role.name,
      permissions,
    },
  })
}

export async function register(req, res) {
  const { username, email,password } = req.body

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email and password are required' })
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

  const existingEmail = await prisma.user.findUnique({where: { email },})
  
  if (existingEmail) {
    return res.status(400).json({ message: 'Email already exists' })
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      username,
      email,
      password: hashedPassword,
      roleId: userRole.id,
    },
  })

  res.status(201).json({
    message: 'User registered successfully',
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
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
  const { email, username } = req.body

  if (!email && !username) {
    return res.status(400).json({ message: 'Email or username is required' })
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        email ? { email } : undefined,
        username ? { username } : undefined,
      ].filter(Boolean),
    },
  })

  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  const resetCode = Math.floor(100000 + Math.random() * 900000).toString()
  const resetCodeExpires = new Date(Date.now() + 15 * 60 * 1000)

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken: resetCode,
      resetTokenExpires: resetCodeExpires,
    },
  })

  if (user.email) {
    await sendResetCode(user.email, resetCode)

    return res.json({
      message: 'Reset code sent to your email.',
      hasEmail: true,
    })
  }

  return res.json({
    message: 'This account has no email. Demo reset code generated.',
    resetCode,
    hasEmail: false,
  })
}


export async function resetPassword(req, res) {
  const { email, username, code, newPassword } = req.body

  if ((!email && !username) || !code || !newPassword) {
    return res.status(400).json({
      message: 'Email or username, code and new password are required',
    })
  }

  const user = await prisma.user.findFirst({
    where: {
      ...(email ? { email } : {}),
      ...(username ? { username } : {}),
      resetToken: code,
      resetTokenExpires: {
        gt: new Date(),
      },
    },
  })

  if (!user) {
    return res.status(400).json({ message: 'Invalid or expired reset code' })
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

export async function setupAuthenticator(req, res) {
  const userId = req.user.id

  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  let base32Secret = user?.totpSecret

  if (!base32Secret) {
    const secret = speakeasy.generateSecret({
      length: 20,
    })

    base32Secret = secret.base32

    await prisma.user.update({
      where: { id: userId },
      data: {
        totpSecret: base32Secret,
        totpEnabled: false,
      },
    })
  }

  const otpauthUrl = speakeasy.otpauthURL({
    secret: base32Secret,
    label: `WatchList App:${req.user.username}`,
    issuer: 'WatchList App',
    encoding: 'base32',
  })

  const qrCodeUrl = await QRCode.toDataURL(otpauthUrl)

  res.json({
    message: 'Authenticator setup created',
    qrCodeUrl,
    manualKey: base32Secret,
  })
}

export async function enableAuthenticator(req, res) {
  const { code } = req.body
  const userId = req.user.id

  if (!code) {
    return res.status(400).json({ message: 'Authenticator code is required' })
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user || !user.totpSecret) {
    return res.status(400).json({ message: 'Authenticator is not set up' })
  }

  
const cleanCode = code.replace(/\s/g, '')

const isValid = speakeasy.totp.verify({
  secret: user.totpSecret,
  encoding: 'base32',
  token: cleanCode,
  window: 2,
})

  if (!isValid) {
    return res.status(400).json({ message: 'Invalid authenticator code' })
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      totpEnabled: true,
    },
  })

  res.json({ message: 'Authenticator enabled successfully' })
}

export async function verifyAuthenticatorLogin(req, res) {
  const { username, code, mfaToken } = req.body

  if (!username || !code || !mfaToken) {
    return res.status(400).json({
      message: 'Username, authenticator code and MFA token are required',
    })
  }

  const user = await prisma.user.findFirst({
    where: {
      username,
      mfaToken,
      mfaTokenExpires: {
        gt: new Date(),
      },
    },
    include: {
      role: {
        include: {
          permissions: true,
        },
      },
    },
  })

  if (!user || !user.totpSecret || !user.totpEnabled) {
    return res.status(400).json({ message: 'Invalid or expired MFA session' })
  }

  const cleanCode = code.replace(/\s/g, '')

  console.log('LOGIN MFA USERNAME:', username)
console.log('LOGIN MFA TOKEN:', mfaToken)
console.log('LOGIN CODE FROM FRONTEND:', code)
console.log('DB USER FOUND:', user?.username)
console.log('DB TOTP ENABLED:', user?.totpEnabled)
console.log(
  'SERVER EXPECTED LOGIN CODE:',
  user?.totpSecret
    ? speakeasy.totp({
        secret: user.totpSecret,
        encoding: 'base32',
      })
    : 'NO SECRET'
)

const isValid = speakeasy.totp.verify({
  secret: user.totpSecret,
  encoding: 'base32',
  token: cleanCode,
  window: 2,
})

  if (!isValid) {
    return res.status(400).json({ message: 'Invalid authenticator code' })
  }

  const result = await createLoginSession(user)

  await prisma.user.update({
    where: { id: user.id },
    data: {
      mfaToken: null,
      mfaTokenExpires: null,
    },
  })

  res.json(result)
}