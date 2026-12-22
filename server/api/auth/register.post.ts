import { useDatabase } from '../../database/client'
import { users } from '../../database/schema'
import { limitAuthAttempts, readCredentials } from '../../utils/credentials'

export default defineEventHandler(async (event) => {
  if (!useRuntimeConfig(event).public.allowRegistration) {
    throw createError({
      statusCode: 403,
      message: 'La création de compte est désactivée.',
    })
  }

  await limitAuthAttempts(event)
  const { email, password } = await readCredentials(event)

  const [user] = await useDatabase(event)
    .insert(users)
    .values({
      id: crypto.randomUUID(),
      email,
      passwordHash: await hashPassword(password),
      createdAt: new Date(),
    })
    .onConflictDoNothing({ target: users.email })
    .returning({ id: users.id, email: users.email })

  if (!user) {
    throw createError({
      statusCode: 409,
      message: 'Un compte existe déjà avec cette adresse e-mail.',
    })
  }

  await setUserSession(event, { user })
  return { ok: true }
})
