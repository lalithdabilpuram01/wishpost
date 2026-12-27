import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { localGreetings } from './server/local.js'

export default defineConfig({
  plugins:[react(), {
    name:'wishpost-local-greetings',
    configureServer:localGreetings,
    configurePreviewServer:localGreetings
  }],
  server:{
    fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.wishpost/**']}
  }
})
