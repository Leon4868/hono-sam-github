import { getDatabase } from '../db/connection.js'
import type { RuntimeEnv } from '../env.js'
import { PostgresProfileRepository } from './postgres-repository.js'
import type {
  GitHubProfileInput,
  ProfileRepository,
  StoredProfile,
} from './types.js'

export class LazyPostgresProfileRepository implements ProfileRepository {
  private repository: PostgresProfileRepository | undefined

  constructor(private readonly env: RuntimeEnv) {}

  private async getRepository(): Promise<PostgresProfileRepository> {
    if (!this.repository) {
      this.repository = new PostgresProfileRepository(await getDatabase(this.env))
    }
    return this.repository
  }

  async list(): Promise<StoredProfile[]> {
    return (await this.getRepository()).list()
  }

  async upsert(profile: GitHubProfileInput): Promise<StoredProfile> {
    return (await this.getRepository()).upsert(profile)
  }

  async deleteById(id: string): Promise<boolean> {
    return (await this.getRepository()).deleteById(id)
  }
}
