// import nodemailer from 'nodemailer'

// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
// })

// export async function sendResetCode(email, code) {
//   await transporter.sendMail({
//     from: process.env.EMAIL_USER,
//     to: email,
//     subject: 'Password Reset Code',
//     text: `Your password reset code is: ${code}. It expires in 15 minutes.`,
//   })
// }

// export async function sendLoginCode(email, code) {
//   await transporter.sendMail({
//     from: process.env.EMAIL_USER,
//     to: email,
//     subject: 'Login Verification Code',
//     text: `Your login verification code is: ${code}. It expires in 10 minutes.`,
//   })
// }

// import { Resend } from 'resend'

// const resend = new Resend(process.env.RESEND_API_KEY)

// const FROM_EMAIL = process.env.EMAIL_FROM || 'onboarding@resend.dev'

// export async function sendResetCode(email, code) {
//   await resend.emails.send({
//     from: FROM_EMAIL,
//     to: email,
//     subject: 'Password Reset Code',
//     text: `Your password reset code is: ${code}. It expires in 15 minutes.`,
//   })
// }

// export async function sendLoginCode(email, code) {
//   await resend.emails.send({
//     from: FROM_EMAIL,
//     to: email,
//     subject: 'Login Verification Code',
//     text: `Your login verification code is: ${code}. It expires in 10 minutes.`,
//   })
// }
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: 'smtp-relay.brevo.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.BREVO_SMTP_KEY,
  },
})

export async function sendResetCode(email, code) {
  console.log('Sending reset code to:', email, 'from:', process.env.EMAIL_USER)
  const result = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Password Reset Code',
    text: `Your password reset code is: ${code}. It expires in 15 minutes.`,
  })
  console.log('Email sent:', result)
}

export async function sendLoginCode(email, code) {
  console.log('Sending login code to:', email, 'from:', process.env.EMAIL_USER)
  const result = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Login Verification Code',
    text: `Your login verification code is: ${code}. It expires in 10 minutes.`,
  })
  console.log('Email sent:', result)
}