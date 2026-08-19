import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import type { RuntimeEnv } from '../env.js'
import * as schema from './schema.js'

type DatabaseSecret = {
  username: string
  password: string
}

let cachedPool: Pool | undefined
let cachedDatabase: NodePgDatabase<typeof schema> | undefined

function parseDatabaseSecret(value: string): DatabaseSecret {
  const parsed = JSON.parse(value) as Partial<DatabaseSecret>
  if (!parsed.username || !parsed.password) {
    throw new Error('数据库 Secret 缺少 username 或 password 字段')
  }
  return { username: parsed.username, password: parsed.password }
}

async function resolveConnectionString(env: RuntimeEnv): Promise<string> {
  if (env.DATABASE_URL) return env.DATABASE_URL
  if (!env.DATABASE_SECRET_ARN || !env.DATABASE_HOST) {
    throw new Error('缺少 PostgreSQL 连接配置')
  }

  const client = new SecretsManagerClient({})
  const result = await client.send(
    new GetSecretValueCommand({ SecretId: env.DATABASE_SECRET_ARN }),
  )
  if (!result.SecretString) {
    throw new Error('数据库 Secret 没有字符串内容')
  }

  const secret = parseDatabaseSecret(result.SecretString)
  const username = encodeURIComponent(secret.username)
  const password = encodeURIComponent(secret.password)
  const database = encodeURIComponent(env.DATABASE_NAME)
  const sslMode = env.DATABASE_SSL_MODE === 'require' ? '?sslmode=require' : ''

  return `postgresql://${username}:${password}@${env.DATABASE_HOST}:${env.DATABASE_PORT}/${database}${sslMode}`
}

export async function getPool(env: RuntimeEnv): Promise<Pool> {
  if (cachedPool) return cachedPool

  cachedPool = new Pool({
    connectionString: await resolveConnectionString(env),
    max: 2,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 10_000,
  })
  return cachedPool
}

export async function getDatabase(
  env: RuntimeEnv,
): Promise<NodePgDatabase<typeof schema>> {
  if (cachedDatabase) return cachedDatabase
  cachedDatabase = drizzle(await getPool(env), { schema })
  return cachedDatabase
}
