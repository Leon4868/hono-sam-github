import { describe, expect, it, vi } from 'vitest'
import { createApp } from './app.js'
import { InMemoryProfileRepository } from './profiles/in-memory-repository.js'
import { GitHubApiError, type GitHubClient } from './services/github.js'

const fakeProfile = {
  githubUserId: '42',
  login: 'learning-user',
  name: 'Learning User',
  avatarUrl: 'https://avatars.githubusercontent.com/u/42?v=4',
  htmlUrl: 'https://github.com/learning-user',
  bio: 'Learning Hono and AWS',
  company: null,
  location: 'Internet',
  publicRepos: 6,
  followers: 2,
  following: 3,
  githubCreatedAt: new Date('2020-01-01T00:00:00.000Z'),
  fetchedAt: new Date('2026-08-19T00:00:00.000Z'),
}

function makeApp(githubClient: GitHubClient) {
  return createApp({
    repository: new InMemoryProfileRepository(),
    githubClient,
    storageMode: 'memory',
  })
}

describe('Hono application', () => {
  it('renders the interactive HTML learning page', async () => {
    const app = makeApp({ getAuthenticatedProfile: vi.fn() })
    const response = await app.request('/')
    const html = await response.text()

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(html).toContain('Hono')
    expect(html).toContain('Drizzle ORM')
    expect(html).toContain('GitHub Actions')
  })

  it('imports, lists, updates and deletes a profile without persisting the token', async () => {
    const githubClient = {
      getAuthenticatedProfile: vi.fn().mockResolvedValue(fakeProfile),
    }
    const app = makeApp(githubClient)
    const fakeToken = 'github_pat_FAKE_ONLY_FOR_TESTS'

    const imported = await app.request('/api/profiles/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: fakeToken }),
    })
    const importedBody = await imported.json() as { data: { id: string; login: string } }

    expect(imported.status).toBe(201)
    expect(importedBody.data.login).toBe('learning-user')
    expect(JSON.stringify(importedBody)).not.toContain(fakeToken)

    githubClient.getAuthenticatedProfile.mockResolvedValue({
      ...fakeProfile,
      name: 'Updated Learning User',
      publicRepos: 7,
    })
    const updated = await app.request('/api/profiles/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: fakeToken }),
    })
    const updatedBody = await updated.json() as {
      data: { id: string; name: string; publicRepos: number }
    }
    expect(updatedBody.data.id).toBe(importedBody.data.id)
    expect(updatedBody.data.name).toBe('Updated Learning User')
    expect(updatedBody.data.publicRepos).toBe(7)

    const listed = await app.request('/api/profiles')
    const listedText = await listed.text()
    expect(listed.status).toBe(200)
    expect(listedText).toContain('learning-user')
    expect(listedText).not.toContain(fakeToken)
    expect((JSON.parse(listedText) as { data: unknown[] }).data).toHaveLength(1)

    const deleted = await app.request(`/api/profiles/${importedBody.data.id}`, {
      method: 'DELETE',
    })
    expect(deleted.status).toBe(200)

    const afterDelete = await app.request('/api/profiles')
    expect(await afterDelete.json()).toEqual({ data: [] })

    const missing = await app.request(`/api/profiles/${importedBody.data.id}`, {
      method: 'DELETE',
    })
    expect(missing.status).toBe(404)
  })

  it('validates input and maps GitHub authentication failures', async () => {
    const app = makeApp({
      getAuthenticatedProfile: vi.fn().mockRejectedValue(
        new GitHubApiError(401, 'GitHub Token 无效或已过期'),
      ),
    })

    const invalid = await app.request('/api/profiles/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: 'short' }),
    })
    expect(invalid.status).toBe(400)

    const unauthorized = await app.request('/api/profiles/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: 'github_pat_FAKE_ONLY_FOR_TESTS' }),
    })
    expect(unauthorized.status).toBe(401)

    const rateLimitedApp = makeApp({
      getAuthenticatedProfile: vi.fn().mockRejectedValue(
        new GitHubApiError(403, 'GitHub 拒绝请求，可能已触发限流'),
      ),
    })
    const rateLimited = await rateLimitedApp.request('/api/profiles/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: 'github_pat_FAKE_ONLY_FOR_TESTS' }),
    })
    expect(rateLimited.status).toBe(403)
  })
})
