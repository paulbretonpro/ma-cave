import type { H3Event } from 'h3'

export async function readCredentials(event: H3Event) {
  const body: unknown = await readBody(event)
  const { email, password } = (body ?? {}) as { email?: unknown; password?: unknown }

  if (
    typeof email !== 'string'
    || typeof password !== 'string'
    || email.length > 254
    || !/^[^\s@]+@[^\s@]+$/.test(email.trim())
    || password.length < 8
    || password.length > 128
  ) {
    throw createError({
      statusCode: 400,
      message: 'Saisissez une adresse e-mail valide et un mot de passe de 8 à 128 caractères.',
    })
  }

  return { email: email.trim().toLowerCase(), password }
}

export async function limitAuthAttempts(event: H3Event) {
  const limiter = event.context.cloudflare.env.AUTH_RATE_LIMITER
  if (!limiter) return

  const { success } = await limiter.limit({ key: getRequestHeader(event, 'cf-connecting-ip') ?? 'unknown' })
  if (!success) {
    throw createError({
      statusCode: 429,
      message: 'Trop de tentatives. Réessayez dans une minute.',
    })
  }
}
