import { getAuthenticatedUserId } from '../../utils/authenticated-user'

export default defineEventHandler(async (event) => {
  const userId = await getAuthenticatedUserId(event)
  const id = getRouterParam(event, 'id')
  const photo = await event.context.cloudflare.env.PHOTOS.get(`${userId}/${id}`, 'arrayBuffer')

  if (!photo) throw createError({ statusCode: 404, message: 'Photo introuvable.' })

  setResponseHeaders(event, {
    'Content-Type': 'image/jpeg',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, max-age=31536000, immutable',
  })
  return new Uint8Array(photo)
})
