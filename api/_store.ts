export type Submission = { walletAddress: string; xUsername: string; submittedAt: string }
const memory = new Map<string, Submission>()
const PREFIX = 'husshero:submission:'
const env = (name: string) => (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name]
const configured = () => Boolean(env('KV_REST_API_URL') && env('KV_REST_API_TOKEN'))
async function command<T>(...args: unknown[]): Promise<T> {
  const base = env('KV_REST_API_URL')!.replace(/\/$/, '')
  const response = await fetch(`${base}/${args.map(x => encodeURIComponent(String(x))).join('/')}`, { headers: { Authorization: `Bearer ${env('KV_REST_API_TOKEN')}` } })
  if (!response.ok) throw new Error('KV request failed')
  const body = await response.json() as { result: T }
  return body.result
}
export async function getSubmission(wallet: string): Promise<Submission | null> {
  if (!configured()) return memory.get(wallet.toLowerCase()) ?? null
  return await command<Submission | null>('GET', PREFIX + wallet.toLowerCase())
}
export async function saveSubmission(row: Submission): Promise<boolean> {
  const key = row.walletAddress.toLowerCase()
  if (!configured()) { if (memory.has(key)) return false; memory.set(key, row); return true }
  const result = await command<'OK' | null>('SET', PREFIX + key, JSON.stringify(row), 'NX')
  return result === 'OK'
}
export async function allSubmissions(): Promise<Submission[]> {
  if (!configured()) return [...memory.values()].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
  const keys = await command<string[]>('KEYS', PREFIX + '*')
  if (!keys.length) return []
  const values = await Promise.all(keys.map(key => command<Submission | null>('GET', key)))
  return values.filter((row): row is Submission => Boolean(row)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
}
