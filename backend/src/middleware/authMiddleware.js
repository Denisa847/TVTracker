import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma.js'


export async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'Access token required' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const session = await prisma.session.findUnique({
      where: { token },
    })

    if (!session) {
      return res.status(403).json({ message: 'Session expired or logged out' })
    }

    if (session.expiresAt < new Date()) {
      await prisma.session.delete({
        where: { token },
      })

      return res.status(403).json({ message: 'Session expired' })
    }

    req.user = decoded
    next()
  } catch {
    return res.status(403).json({ message: 'Invalid or expired token' })
  }
}

export function authorizePermission(permission){
    return(req,res,next)=>{
        if(!req.user.permissions || !req.user.permissions.includes(permission)){
             return res.status(403).json({ message: 'You do not have permission' })
        }
        next()
    }
}

