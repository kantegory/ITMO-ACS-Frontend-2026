import { createServer } from 'node:http'
import { readFile, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'

export function createNotesServer({ file }) {
  // Serialize writes so simultaneous POSTs cannot overwrite each other.
  let writes = Promise.resolve()
  return createServer(async (request, response) => {
    const send = (status, body) => {
      response.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      })
      response.end(JSON.stringify(body))
    }
    try {
      if (request.method === 'OPTIONS') return send(204)
      if (request.url !== '/notes') return send(404, { message: 'Маршрут не найден.' })
      if (request.method === 'GET') {
        await writes
        const database = JSON.parse(await readFile(file, 'utf8'))
        return send(200, database.notes)
      }
      if (request.method !== 'POST') return send(405, { message: 'Метод не поддерживается.' })
      let body = ''
      for await (const chunk of request) {
        body += chunk
        if (body.length > 16000) return send(413, { message: 'Слишком большой запрос.' })
      }
      let data
      try { data = JSON.parse(body) } catch { return send(400, { message: 'Некорректный JSON.' }) }
      if (typeof data?.name !== 'string' || !data.name.trim() || data.name.trim().length > 100 || typeof data.text !== 'string' || !data.text.trim() || data.text.trim().length > 2000) {
        return send(400, { message: 'Укажите название (до 100 символов) и текст (до 2000 символов).' })
      }
      const note = { id: randomUUID(), name: data.name.trim(), text: data.text.trim(), userId: 1 }
      const commit = writes.then(async () => {
        const database = JSON.parse(await readFile(file, 'utf8'))
        database.notes.push(note)
        await writeFile(file, JSON.stringify(database, null, 2) + '\n')
      })
      writes = commit.catch(() => {})
      await commit
      return send(201, note)
    } catch (error) {
      console.error('Notes API:', error.message)
      return send(500, { message: 'Не удалось прочитать или сохранить заметки.' })
    }
  })
}
