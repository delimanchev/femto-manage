import type { FemtoConfig } from './config.js'

type Fetch = typeof fetch
type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

export type Overlap = { title: string; startAt: string; endAt: string }

export class FemtoApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: Record<string, string> = {},
    readonly overlaps: Overlap[] = [],
  ) {
    super(message)
  }
}

/**
 * Talks to the FemtoManage backend as the dedicated agent account.
 * The backend uses a server-side session (JSESSIONID) and a session-bound CSRF token,
 * and rotates the session on login, so the CSRF token is fetched again after logging in.
 */
export class FemtoClient {
  private cookies = new Map<string, string>()
  private session: Promise<void> | null = null

  constructor(private readonly config: FemtoConfig, private readonly fetchImpl: Fetch = fetch) {}

  async request<T>(method: Method, path: string, body?: unknown): Promise<T> {
    const session = this.ensureSession()
    await session
    try {
      return await this.send<T>(method, path, body)
    } catch (error) {
      // The session expires when the backend restarts (e.g. after a deploy); log in once more.
      if (!(error instanceof FemtoApiError) || error.status !== 401) throw error
      if (this.session === session) this.session = null
      await this.ensureSession()
      return this.send<T>(method, path, body)
    }
  }

  // Tools send parallel requests; they must share one login, because each login replaces the session cookie.
  private ensureSession(): Promise<void> {
    if (!this.session) {
      const session = this.login()
      this.session = session
      session.catch(() => { if (this.session === session) this.session = null })
    }
    return this.session
  }

  private async login(): Promise<void> {
    this.cookies.clear()
    try {
      await this.send('POST', '/api/auth/login', { email: this.config.email, password: this.config.password })
    } catch (error) {
      if (error instanceof FemtoApiError && (error.status === 401 || error.status === 400)) {
        throw new FemtoApiError(error.status, 'Prijava agentovega računa ni uspela. Preveri FEMTO_AGENT_EMAIL in FEMTO_AGENT_PASSWORD.')
      }
      throw error
    }
  }

  private async send<T>(method: Method, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (method !== 'GET') {
      const csrf = await this.raw<{ headerName: string; token: string }>('GET', '/api/auth/csrf', headers)
      headers[csrf.headerName] = csrf.token
      headers['Content-Type'] = 'application/json'
    }
    return this.raw<T>(method, path, headers, body)
  }

  private async raw<T>(method: Method, path: string, headers: Record<string, string>, body?: unknown): Promise<T> {
    let response: Response
    try {
      response = await this.fetchImpl(`${this.config.apiUrl}${path}`, {
        method,
        headers: { ...headers, ...(this.cookies.size ? { Cookie: this.cookieHeader() } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: 'manual',
      })
    } catch {
      throw new FemtoApiError(0, `Backend FemtoManage na ${this.config.apiUrl} ni dosegljiv.`)
    }
    this.storeCookies(response)
    if (!response.ok) {
      const error = await response.json().catch(() => ({})) as { message?: string; fields?: Record<string, string>; overlaps?: Overlap[] }
      throw new FemtoApiError(response.status, error.message ?? `Zahteva ${method} ${path} ni uspela (${response.status}).`, error.fields, error.overlaps)
    }
    if (response.status === 204) return undefined as T
    return await response.json() as T
  }

  private storeCookies(response: Response) {
    for (const cookie of response.headers.getSetCookie()) {
      const [pair] = cookie.split(';')
      const separator = pair.indexOf('=')
      if (separator > 0) this.cookies.set(pair.slice(0, separator).trim(), pair.slice(separator + 1).trim())
    }
  }

  private cookieHeader() {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ')
  }
}
