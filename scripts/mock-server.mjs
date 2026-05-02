import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const graphPath = path.resolve(__dirname, '../mock-data/graph.json')
const port = Number(process.env.MOCK_SERVER_PORT ?? 3001)

const routePattern = /\/api\/v1\/[^/]+\/actions\/blueprints\/[^/]+\/graph/

const server = createServer(async (req, res) => {
  if (req.method === 'GET' && routePattern.test(req.url ?? '')) {
    try {
      const graph = await readFile(graphPath, 'utf8')
      res.writeHead(200, {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      })
      res.end(graph)
      return
    } catch {
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'Failed to load graph fixture' }))
      return
    }
  }

  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ error: 'Resource not found!' }))
})

server.listen(port, '127.0.0.1', () => {
  console.log(`mock server listening on http://127.0.0.1:${port}`)
})
