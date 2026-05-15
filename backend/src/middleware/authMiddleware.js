import jwt from 'jsonwebtoken'

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'Access token required' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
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