import type { H3Event } from 'h3'

export async function getAuthenticatedUserId(event: H3Event) {
  const { user } = await requireUserSession(event, {
    message: 'Une connexion valide est requise.',
  })
  return user.id
}
