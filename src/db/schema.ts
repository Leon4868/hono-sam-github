import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

export const githubProfiles = pgTable(
  'github_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    githubUserId: text('github_user_id').notNull(),
    login: text('login').notNull(),
    name: text('name'),
    avatarUrl: text('avatar_url'),
    htmlUrl: text('html_url').notNull(),
    bio: text('bio'),
    company: text('company'),
    location: text('location'),
    publicRepos: integer('public_repos').notNull().default(0),
    followers: integer('followers').notNull().default(0),
    following: integer('following').notNull().default(0),
    githubCreatedAt: timestamp('github_created_at', {
      withTimezone: true,
      mode: 'date',
    }).notNull(),
    fetchedAt: timestamp('fetched_at', {
      withTimezone: true,
      mode: 'date',
    }).notNull(),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {
      withTimezone: true,
      mode: 'date',
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('github_profiles_github_user_id_unique').on(table.githubUserId),
    index('github_profiles_login_idx').on(table.login),
  ],
)

export type GitHubProfileRow = typeof githubProfiles.$inferSelect
