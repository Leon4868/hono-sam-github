import { getPool } from './db/connection.js'
import { upMigrationSql } from './db/migration-sql.js'
import { readRuntimeEnv } from './env.js'

export async function handler(): Promise<{ ok: true; message: string }> {
  const env = readRuntimeEnv()
  if (env.USE_IN_MEMORY_DB) {
    return { ok: true, message: '内存模式不需要数据库迁移' }
  }

  const pool = await getPool(env)
  await pool.query(upMigrationSql)
  return { ok: true, message: '数据库迁移完成' }
}
