import { get, put } from '@vercel/blob'
import { greetingHandler } from '../server/greetings.js'

const filename = id => 'wishpost/v1/' + id + '.txt'

export default greetingHandler({
  async write(id, hash) {
    await put(filename(id), hash, {
      access:'private', addRandomSuffix:false, allowOverwrite:false, contentType:'text/plain'
    })
  },
  async read(id) {
    const result = await get(filename(id), {access:'private'})
    return result?.statusCode === 200 ? new Response(result.stream).text() : null
  }
})
