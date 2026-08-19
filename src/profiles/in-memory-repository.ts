import { randomUUID } from 'node:crypto'
import type {
  GitHubProfileInput,
  ProfileRepository,
  StoredProfile,
} from './types.js'

export class InMemoryProfileRepository implements ProfileRepository {
  private readonly profiles = new Map<string, StoredProfile>()

  async list(): Promise<StoredProfile[]> {
    return [...this.profiles.values()].sort(
      (left, right) => right.updatedAt.getTime() - left.updatedAt.getTime(),
    )
  }

  async upsert(profile: GitHubProfileInput): Promise<StoredProfile> {
    const existing = [...this.profiles.values()].find(
      (item) => item.githubUserId === profile.githubUserId,
    )
    const now = new Date()
    const stored: StoredProfile = {
      ...profile,
      id: existing?.id ?? randomUUID(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }

    this.profiles.set(stored.id, stored)
    return stored
  }

  async deleteById(id: string): Promise<boolean> {
    return this.profiles.delete(id)
  }
}
