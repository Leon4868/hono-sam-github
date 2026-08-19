import { serve } from '@hono/node-server'
import { app, env } from './runtime.js'

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.log(`Hono learning lab: http://localhost:${info.port}`)
})
