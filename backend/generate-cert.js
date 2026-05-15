import fs from 'fs'
import selfsigned from 'selfsigned'

const attrs = [{ name: 'commonName', value: 'localhost' }]

const pems = await selfsigned.generate(attrs, {
  days: 365,
  keySize: 2048,
  extensions: [
    {
      name: 'subjectAltName',
      altNames: [
        {
          type: 2,
          value: 'localhost',
        },
        {
          type: 7,
          ip: '127.0.0.1',
        },
      ],
    },
  ],
})

if (!fs.existsSync('./cert')) {
  fs.mkdirSync('./cert')
}

fs.writeFileSync('./cert/key.pem', pems.private)
fs.writeFileSync('./cert/cert.pem', pems.cert)

console.log('Certificate generated successfully')