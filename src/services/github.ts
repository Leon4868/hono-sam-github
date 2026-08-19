import { z } from 'zod'
import type { GitHubProfileInput } from '../profiles/types.js'

const githubUserSchema = z.object({
  id: z.number().int().nonnegative(),
  login: z.string().min(1),
  name: z.string().nullable().optional(),
  avatar_url: z.string().url().nullable().optional(),
  html_url: z.string().url(),
  bio: z.string().nullable().optional(),
  company: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  public_repos: z.number().int().nonnegative(),
  followers: z.number().int().nonnegative(),
  following: z.number().int().nonnegative(),
  created_at: z.string().datetime(),
})

export class GitHubApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'GitHubApiError'
  }
}

export interface GitHubClient {
  getAuthenticatedProfile(token: string): Promise<GitHubProfileInput>
}

export class RestGitHubClient implements GitHubClient {
  constructor(
    private readonly apiVersion: string,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  async getAuthenticatedProfile(token: string): Promise<GitHubProfileInput> {
    const response = await this.fetcher('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': this.apiVersion,
        'User-Agent': 'hono-sam-github-profile-lab',
      },
      signal: AbortSignal.timeout(8_000),
    })

    if (!response.ok) {
      const message =
        response.status === 401
          ? 'GitHub Token 无效或已过期'
          : response.status === 403
            ? 'GitHub 拒绝请求，可能已触发限流'
            : 'GitHub API 暂时不可用'
      throw new GitHubApiError(response.status, message)
    }

    const user = githubUserSchema.parse(await response.json())
    return {
      githubUserId: String(user.id),
      login: user.login,
      name: user.name ?? null,
      avatarUrl: user.avatar_url ?? null,
      htmlUrl: user.html_url,
      bio: user.bio ?? null,
      company: user.company ?? null,
      location: user.location ?? null,
      publicRepos: user.public_repos,
      followers: user.followers,
      following: user.following,
      githubCreatedAt: new Date(user.created_at),
      fetchedAt: new Date(),
    }
  }
}
