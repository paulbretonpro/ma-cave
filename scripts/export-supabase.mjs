// Exporte les comptes, bouteilles et photos de Supabase vers des fichiers importables par Wrangler.
// Usage : NUXT_DATABASE_URL=postgresql://… node scripts/export-supabase.mjs
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import postgres from 'postgres'

const outputDirectory = '.migration'
const jpegPrefix = 'data:image/jpeg;base64,'
const maxStatementBytes = 100_000

const databaseUrl = process.env.NUXT_DATABASE_URL
if (!databaseUrl) throw new Error('La variable NUXT_DATABASE_URL est requise.')

const literal = (value) => {
  if (value === null || value === undefined) return 'NULL'
  if (value instanceof Date) return String(value.getTime())
  return `'${String(value).replaceAll('\'', '\'\'')}'`
}

const insert = (table, row) => {
  const statement = `INSERT INTO ${table} (${Object.keys(row).join(', ')}) VALUES (${Object.values(row).map(literal).join(', ')});`
  if (Buffer.byteLength(statement) > maxStatementBytes) {
    throw new Error(`La ligne ${row.id ?? row.bottle_id} de ${table} dépasse la limite de 100 Ko de D1.`)
  }
  return statement
}

const sql = postgres(databaseUrl, { max: 1, prepare: false })
try {
  const users = await sql`
    select id, lower(email) as email, encrypted_password as password_hash, created_at
    from auth.users
    where email is not null and encrypted_password <> ''
  `
  const bottles = await sql`
    select id, name, appellation, region, year, color, pairing, bought_at, tasted_at, note, image
    from public.bottles
  `
  const userBottles = await sql`
    select user_id, bottle_id, shelf, consumed_at, recommended_from_bottle_id, updated_at
    from public.user_bottles
  `

  const owners = new Map(userBottles.map((row) => [row.bottle_id, row.user_id]))
  const photos = []
  const bottleRows = bottles.map((bottle) => {
    const owner = owners.get(bottle.id)
    if (!owner || !bottle.image.startsWith(jpegPrefix)) return bottle

    const photoId = randomUUID()
    photos.push({ key: `${owner}/${photoId}`, value: bottle.image.slice(jpegPrefix.length), base64: true })
    return { ...bottle, image: `/api/photos/${photoId}` }
  })

  await mkdir(outputDirectory, { recursive: true })
  await writeFile(`${outputDirectory}/data.sql`, [
    ...users.map((row) => insert('users', row)),
    ...bottleRows.map((row) => insert('bottles', row)),
    ...userBottles.map((row) => insert('user_bottles', row)),
  ].join('\n') + '\n')
  await writeFile(`${outputDirectory}/photos.json`, JSON.stringify(photos))
  console.log(`${users.length} compte(s), ${bottles.length} bouteille(s) et ${photos.length} photo(s) exportés dans ${outputDirectory}/.`)
} finally {
  await sql.end()
}
