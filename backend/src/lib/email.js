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

export async function sendResetCode(email, code) {
  await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: { email: process.env.EMAIL_FROM, name: 'TV Tracker' },
      to: [{ email }],
      subject: 'Password Reset Code',
      textContent: `Your password reset code is: ${code}. It expires in 15 minutes.`,
    }),
  })
}

export async function sendLoginCode(email, code) {
  console.log('Attempting to send login code to:', email)
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: { email: process.env.EMAIL_FROM, name: 'TV Tracker' },
      to: [{ email }],
      subject: 'Login Verification Code',
      textContent: `Your login verification code is: ${code}. It expires in 10 minutes.`,
    }),
  })
  const data = await response.json()
  console.log('Brevo response:', JSON.stringify(data))
}