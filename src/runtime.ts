import type { ProfileRepository } from './profiles/types.js'
import { createApp } from './app.js'
import { readRuntimeEnv } from './env.js'
import { InMemoryProfileRepository } from './profiles/in-memory-repository.js'
import { LazyPostgresProfileRepository } from './profiles/lazy-postgres-repository.js'
import { RestGitHubClient } from './services/github.js'

const env = readRuntimeEnv()
const repository: ProfileRepository = env.USE_IN_MEMORY_DB
  ? new InMemoryProfileRepository()
  : new LazyPostgresProfileRepository(env)

export const app = createApp({
  repository,
  githubClient: new RestGitHubClient(env.GITHUB_API_VERSION),
  storageMode: env.USE_IN_MEMORY_DB ? 'memory' : 'postgres',
})

export { env }
