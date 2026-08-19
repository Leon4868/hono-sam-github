import { z } from 'zod'

const booleanString = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true')

const runtimeEnvSchema = z
  .object({
    USE_IN_MEMORY_DB: booleanString,
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DATABASE_URL: z.string().min(1).optional(),
    DATABASE_SECRET_ARN: z.string().min(1).optional(),
    DATABASE_HOST: z.string().min(1).optional(),
    DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
    DATABASE_NAME: z.string().min(1).default('github_lab'),
    DATABASE_SSL_MODE: z.enum(['disable', 'require']).default('disable'),
    GITHUB_API_VERSION: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default('2026-03-10'),
  })
  .superRefine((env, context) => {
    if (env.USE_IN_MEMORY_DB || env.DATABASE_URL) return

    const required = ['DATABASE_SECRET_ARN', 'DATABASE_HOST'] as const
    for (const field of required) {
      if (!env[field]) {
        context.addIssue({
          code: 'custom',
          path: [field],
          message: 'PostgreSQL 模式必须配置此字段',
        })
      }
    }
  })

export type RuntimeEnv = z.infer<typeof runtimeEnvSchema>

export function readRuntimeEnv(
  input: NodeJS.ProcessEnv = process.env,
): RuntimeEnv {
  return runtimeEnvSchema.parse(input)
}
