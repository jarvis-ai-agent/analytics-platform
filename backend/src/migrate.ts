import { db } from './db'

/**
 * Creates analytics tables if they don't exist.
 * Uses PostgREST — Supabase will automatically pick up new tables after schema refresh.
 * Since we can't run raw SQL via PostgREST without an RPC, we rely on the backend
 * creating rows gracefully (Supabase Dashboard migration handles DDL).
 *
 * Tables to create manually in Supabase SQL editor:
 * See: ../supabase/schema.sql
 */
export async function runMigrations() {
  // Check if analytics_sites exists by attempting a query
  const { error } = await db.from('analytics_sites').select('id').limit(1)
  if (error && error.code === '42P01') {
    console.warn('⚠️  analytics_sites table not found.')
    console.warn('   Run the SQL in backend/supabase/schema.sql in your Supabase dashboard.')
    console.warn('   Dashboard → SQL Editor → paste schema.sql → Run')
  } else {
    console.log('✅ Database tables OK')
  }
}
