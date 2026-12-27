import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { greetingHandler } from './greetings.js'

// Local development and preview never write into the deployed Blob store.
export function localGreetings(server) {
  const dir = join(server.config.root, '.wishpost')
  const filename = id => join(dir, id + '.txt')
  const handler = greetingHandler({
    async write(id, hash) {
      await mkdir(dir, { recursive:true, mode:0o700 })
      await writeFile(filename(id), hash, {flag:'wx',mode:0o600})
    },
    async read(id) {
      try { return await readFile(filename(id), 'utf8') }
      catch (error) { if (error.code === 'ENOENT') return null; throw error }
    }
  })
  server.middlewares.use('/api/greetings', handler)
}
