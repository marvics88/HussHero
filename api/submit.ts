import type { IncomingMessage, ServerResponse } from 'node:http'
import { saveSubmission, type Submission } from './_store.js'
type Request = IncomingMessage & { body?: unknown }
const send = (res: ServerResponse, status: number, body: object) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)) }
export default async function handler(req: Request, res: ServerResponse) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(res, 405, { error: 'Method not allowed.' }) }
  let body = req.body
  if (!body) { try { const chunks: Uint8Array[] = []; for await (const chunk of req) chunks.push(typeof chunk === 'string' ? new TextEncoder().encode(chunk) : chunk); body = JSON.parse(new TextDecoder().decode(Buffer.concat(chunks))) } catch { return send(res, 400, { error: 'Invalid JSON payload.' }) } }
  const input = body as Partial<Submission> | null
  const walletAddress = typeof input?.walletAddress === 'string' ? input.walletAddress.trim() : ''
  const xUsername = typeof input?.xUsername === 'string' ? input.xUsername.trim() : ''
  if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) return send(res, 400, { error: 'Enter a valid EVM wallet address.' })
  if (!/^@[A-Za-z0-9_]{1,30}$/.test(xUsername)) return send(res, 400, { error: 'Enter a valid X username.' })
  try { const row: Submission = { walletAddress, xUsername, submittedAt: new Date().toISOString() }; if (!await saveSubmission(row)) return send(res, 409, { error: 'This wallet has already been registered.' }); return send(res, 201, { submission: row }) }
  catch { return send(res, 500, { error: 'Could not store your submission.' }) }
}
