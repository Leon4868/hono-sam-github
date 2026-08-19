export type GitHubProfileInput = {
  githubUserId: string
  login: string
  name: string | null
  avatarUrl: string | null
  htmlUrl: string
  bio: string | null
  company: string | null
  location: string | null
  publicRepos: number
  followers: number
  following: number
  githubCreatedAt: Date
  fetchedAt: Date
}

export type StoredProfile = GitHubProfileInput & {
  id: string
  createdAt: Date
  updatedAt: Date
}

export interface ProfileRepository {
  list(): Promise<StoredProfile[]>
  upsert(profile: GitHubProfileInput): Promise<StoredProfile>
  deleteById(id: string): Promise<boolean>
}
