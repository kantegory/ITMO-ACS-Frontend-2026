// Одна команда запускает API и Vite; Ctrl+C останавливает обе службы.
import { createServer } from 'vite'
import apiModule from './server.cjs'

const apiPort = Number(process.env.LAB3_API_PORT || 3004)
const api = apiModule.createServer().listen(apiPort, '127.0.0.1')
let vite
try {
  await new Promise((resolve, reject) => {
    api.once('listening', resolve)
    api.once('error', reject)
  })
  vite = await createServer()
  await vite.listen()
  console.log('API: http://127.0.0.1:' + apiPort)
  vite.printUrls()
} catch (error) {
  console.error(
    error.code === 'EADDRINUSE'
      ? 'Порт API занят. Задайте другой LAB3_API_PORT.'
      : error.message,
  )
  api.close()
  if (vite) await vite.close()
  process.exitCode = 1
}
async function stop() {
  if (vite) await vite.close()
  api.closeAllConnections()
  api.close()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
