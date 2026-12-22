import { getAuthenticatedUserId } from '../../utils/authenticated-user'

const maxPhotoBytes = 5 * 1024 * 1024

export default defineEventHandler(async (event) => {
  const userId = await getAuthenticatedUserId(event)
  const photo = await readRawBody(event, false)

  const isJpeg = photo && photo[0] === 0xFF && photo[1] === 0xD8 && photo[2] === 0xFF
  if (!isJpeg || photo.length > maxPhotoBytes) {
    throw createError({
      statusCode: 400,
      message: 'La photo doit être une image JPEG de 5 Mo maximum.',
    })
  }

  const id = crypto.randomUUID()
  await event.context.cloudflare.env.PHOTOS.put(`${userId}/${id}`, new Uint8Array(photo))
  return { url: `/api/photos/${id}` }
})
