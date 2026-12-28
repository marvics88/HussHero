import type { IncomingMessage, ServerResponse } from 'node:http'
import { allSubmissions } from './_store.js'
type Request = IncomingMessage & { headers: IncomingMessage['headers']; query?: Record<string, string | string[] | undefined> }
export default async function handler(req: Request, res: ServerResponse) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); res.statusCode = 405; return res.end(JSON.stringify({ error: 'Method not allowed.' })) }
  const expected = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env?.ADMIN_PASSWORD
  const queryPassword = typeof req.query?.password === 'string' ? req.query.password : ''
  const supplied = req.headers['x-admin-password'] || req.headers.authorization?.replace(/^Bearer\s+/i, '') || queryPassword
  res.setHeader('Content-Type', 'application/json')
  if (!expected || supplied !== expected) { res.statusCode = 401; return res.end(JSON.stringify({ error: 'Unauthorized.' })) }
  try { const submissions = await allSubmissions(); res.statusCode = 200; return res.end(JSON.stringify({ submissions, total: submissions.length })) }
  catch { res.statusCode = 500; return res.end(JSON.stringify({ error: 'Could not load submissions.' })) }
}
