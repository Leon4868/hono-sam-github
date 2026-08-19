import { describe, expect, it, vi } from 'vitest'
import { GitHubApiError, RestGitHubClient } from './github.js'

describe('RestGitHubClient', () => {
  it('sends the token only as an authorization header and maps allowlisted fields', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({
        id: 7,
        login: 'octo-learner',
        name: null,
        avatar_url: 'https://avatars.githubusercontent.com/u/7?v=4',
        html_url: 'https://github.com/octo-learner',
        bio: null,
        company: null,
        location: null,
        public_repos: 1,
        followers: 2,
        following: 3,
        created_at: '2020-01-01T00:00:00Z',
        private_email: 'must-not-be-mapped@example.invalid',
      }), { status: 200 }),
    )
    const client = new RestGitHubClient('2026-03-10', fetcher)
    const fakeToken = 'github_pat_FAKE_ONLY_FOR_TESTS'

    const profile = await client.getAuthenticatedProfile(fakeToken)
    const [, options] = fetcher.mock.calls[0] as [string, RequestInit]
    const serialized = JSON.stringify(profile)

    expect(options.headers).toMatchObject({ Authorization: `Bearer ${fakeToken}` })
    expect(profile.login).toBe('octo-learner')
    expect(serialized).not.toContain(fakeToken)
    expect(serialized).not.toContain('private_email')
  })

  it('returns a safe error for an invalid token', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{}', { status: 401 }))
    const client = new RestGitHubClient('2026-03-10', fetcher)

    await expect(
      client.getAuthenticatedProfile('github_pat_FAKE_ONLY_FOR_TESTS'),
    ).rejects.toEqual(new GitHubApiError(401, 'GitHub Token 无效或已过期'))
  })
})
