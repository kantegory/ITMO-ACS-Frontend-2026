import { mkdir, copyFile } from 'node:fs/promises'
import { constants } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createNotesServer } from './app.js'

const dataDirectory = new URL('../.data/', import.meta.url)
const file = fileURLToPath(new URL('db.json', dataDirectory))
await mkdir(dataDirectory, { recursive: true })
try {
  await copyFile(new URL('./seed.json', import.meta.url), file, constants.COPYFILE_EXCL)
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
const server = createNotesServer({ file })
server.on('error', (error) => { console.error(`Не удалось запустить API: ${error.message}`); process.exit(1) })
server.listen(3000, () => console.log('Notes API: http://localhost:3000/notes'))
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close(() => process.exit(0)))
