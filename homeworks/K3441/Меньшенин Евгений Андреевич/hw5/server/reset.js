import { mkdir, copyFile } from 'node:fs/promises'

const dataDirectory = new URL('../.data/', import.meta.url)
await mkdir(dataDirectory, { recursive: true })
await copyFile(new URL('./seed.json', import.meta.url), new URL('db.json', dataDirectory))
console.log('Учебные заметки восстановлены. Обновите страницу приложения.')
