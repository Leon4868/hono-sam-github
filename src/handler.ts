import { handle } from 'hono/aws-lambda'
import { app } from './runtime.js'

export const handler = handle(app)
