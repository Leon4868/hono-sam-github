import { desc, eq } from 'drizzle-orm'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import * as schema from '../db/schema.js'
import { githubProfiles } from '../db/schema.js'
import type {
  GitHubProfileInput,
  ProfileRepository,
  StoredProfile,
} from './types.js'

function toStoredProfile(row: schema.GitHubProfileRow): StoredProfile {
  return {
    id: row.id,
    githubUserId: row.githubUserId,
    login: row.login,
    name: row.name,
    avatarUrl: row.avatarUrl,
    htmlUrl: row.htmlUrl,
    bio: row.bio,
    company: row.company,
    location: row.location,
    publicRepos: row.publicRepos,
    followers: row.followers,
    following: row.following,
    githubCreatedAt: row.githubCreatedAt,
    fetchedAt: row.fetchedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export class PostgresProfileRepository implements ProfileRepository {
  constructor(private readonly db: NodePgDatabase<typeof schema>) {}

  async list(): Promise<StoredProfile[]> {
    const rows = await this.db
      .select()
      .from(githubProfiles)
      .orderBy(desc(githubProfiles.updatedAt))
      .limit(100)
    return rows.map(toStoredProfile)
  }

  async upsert(profile: GitHubProfileInput): Promise<StoredProfile> {
    const [row] = await this.db
      .insert(githubProfiles)
      .values(profile)
      .onConflictDoUpdate({
        target: githubProfiles.githubUserId,
        set: {
          login: profile.login,
          name: profile.name,
          avatarUrl: profile.avatarUrl,
          htmlUrl: profile.htmlUrl,
          bio: profile.bio,
          company: profile.company,
          location: profile.location,
          publicRepos: profile.publicRepos,
          followers: profile.followers,
          following: profile.following,
          githubCreatedAt: profile.githubCreatedAt,
          fetchedAt: profile.fetchedAt,
          updatedAt: new Date(),
        },
      })
      .returning()

    if (!row) throw new Error('保存 GitHub 资料后没有返回记录')
    return toStoredProfile(row)
  }

  async deleteById(id: string): Promise<boolean> {
    const rows = await this.db
      .delete(githubProfiles)
      .where(eq(githubProfiles.id, id))
      .returning({ id: githubProfiles.id })
    return rows.length > 0
  }
}
