import { compare } from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { useDatabase } from '../../database/client'
import { users } from '../../database/schema'
import { limitAuthAttempts, readCredentials } from '../../utils/credentials'

export default defineEventHandler(async (event) => {
  await limitAuthAttempts(event)
  const { email, password } = await readCredentials(event)
  const database = useDatabase(event)

  const [user] = await database.select().from(users).where(eq(users.email, email))
  // Les comptes repris de Supabase ont un hash bcrypt, remplacé à la première connexion.
  const isSupabaseHash = user?.passwordHash.startsWith('$2') ?? false
  const isValid = user && (isSupabaseHash
    ? await compare(password, user.passwordHash)
    : await verifyPassword(user.passwordHash, password))

  if (!isValid) {
    throw createError({
      statusCode: 401,
      message: 'Adresse e-mail ou mot de passe incorrect.',
    })
  }

  if (isSupabaseHash) {
    await database
      .update(users)
      .set({ passwordHash: await hashPassword(password) })
      .where(eq(users.id, user.id))
  }

  await setUserSession(event, { user: { id: user.id, email: user.email } })
  return { ok: true }
})
