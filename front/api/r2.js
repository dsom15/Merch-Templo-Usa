import { S3Client } from '@aws-sdk/client-s3'

export function configuracionR2() {
  const cuenta = process.env.R2_ACCOUNT_ID || ''
  const acceso = process.env.R2_ACCESS_KEY_ID || ''
  const secreto = process.env.R2_SECRET_ACCESS_KEY || ''
  const bucket = process.env.R2_BUCKET || ''
  const publico = String(process.env.R2_PUBLIC_URL || '').replace(/\/$/, '')
  const faltan = []
  if (!cuenta) faltan.push('R2_ACCOUNT_ID')
  if (!acceso) faltan.push('R2_ACCESS_KEY_ID')
  if (!secreto) faltan.push('R2_SECRET_ACCESS_KEY')
  if (!bucket) faltan.push('R2_BUCKET')
  if (!publico) faltan.push('R2_PUBLIC_URL')
  return { cuenta, acceso, secreto, bucket, publico, faltan }
}

export function clienteR2(config) {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${config.cuenta}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.acceso,
      secretAccessKey: config.secreto,
    },
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  })
}
