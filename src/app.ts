import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import { z } from 'zod'
import type { ProfileRepository } from './profiles/types.js'
import { GitHubApiError, type GitHubClient } from './services/github.js'
import { renderPage } from './ui/page.js'

const importProfileSchema = z.object({
  token: z.string().trim().min(8, 'Token 长度不正确').max(255, 'Token 长度不正确'),
})

const profileIdSchema = z.object({
  id: z.string().uuid('资料 ID 必须是 UUID'),
})

type AppDependencies = {
  repository: ProfileRepository
  githubClient: GitHubClient
  storageMode: 'memory' | 'postgres'
}

function validationError(message: string) {
  return { error: { code: 'VALIDATION_ERROR', message } }
}

export function createApp(dependencies: AppDependencies): Hono {
  const app = new Hono()

  app.use('*', async (context, next) => {
    await next()
    context.header('X-Content-Type-Options', 'nosniff')
    context.header('X-Frame-Options', 'DENY')
    context.header('Referrer-Policy', 'no-referrer')
    context.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    context.header(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' https://avatars.githubusercontent.com data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    )
  })

  app.get('/', (context) => {
    context.header('Cache-Control', 'no-store')
    return context.html(renderPage(dependencies.storageMode))
  })

  app.get('/api/health', (context) =>
    context.json({
      ok: true,
      service: 'hono-sam-github-lab',
      storageMode: dependencies.storageMode,
    }),
  )

  app.get('/api/profiles', async (context) => {
    const profiles = await dependencies.repository.list()
    return context.json({ data: profiles })
  })

  app.post(
    '/api/profiles/import',
    zValidator('json', importProfileSchema, (result, context) => {
      if (result.success) return
      return context.json(validationError('请输入格式正确的 Token'), 400)
    }),
    async (context) => {
      context.header('Cache-Control', 'no-store')
      const { token } = context.req.valid('json')
      try {
        const profile = await dependencies.githubClient.getAuthenticatedProfile(token)
        const stored = await dependencies.repository.upsert(profile)
        return context.json({ data: stored }, 201)
      } catch (error) {
        if (error instanceof GitHubApiError) {
          const status = error.status === 401 ? 401 : error.status === 403 ? 403 : 502
          return context.json(
            { error: { code: 'GITHUB_API_ERROR', message: error.message } },
            status,
          )
        }
        if (error instanceof z.ZodError) {
          return context.json(
            { error: { code: 'GITHUB_RESPONSE_ERROR', message: 'GitHub 返回了无法识别的数据' } },
            502,
          )
        }
        throw error
      }
    },
  )

  app.delete(
    '/api/profiles/:id',
    zValidator('param', profileIdSchema, (result, context) => {
      if (result.success) return
      return context.json(validationError('资料 ID 格式不正确'), 400)
    }),
    async (context) => {
      const deleted = await dependencies.repository.deleteById(
        context.req.valid('param').id,
      )
      if (!deleted) {
        return context.json(
          { error: { code: 'PROFILE_NOT_FOUND', message: '没有找到这条资料' } },
          404,
        )
      }
      return context.json({ data: { deleted: true } })
    },
  )

  app.notFound((context) =>
    context.json({ error: { code: 'NOT_FOUND', message: '接口不存在' } }, 404),
  )

  app.onError((error, context) => {
    console.error('Unhandled application error:', error.name, error.message)
    return context.json(
      { error: { code: 'INTERNAL_ERROR', message: '服务暂时不可用' } },
      500,
    )
  })

  return app
}
