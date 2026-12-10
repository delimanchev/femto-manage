export type FemtoConfig = {
  apiUrl: string
  email: string
  password: string
  defaultTimeZone: string
}

export class ConfigError extends Error {}

export function readConfig(env: NodeJS.ProcessEnv): FemtoConfig {
  const missing = ['FEMTO_AGENT_EMAIL', 'FEMTO_AGENT_PASSWORD'].filter(name => !env[name]?.trim())
  if (missing.length) {
    throw new ConfigError(`Manjkajo okoljske spremenljivke: ${missing.join(', ')}. Glej mcp-server/README.md.`)
  }
  const apiUrl = (env.FEMTO_API_URL?.trim() || 'http://localhost:8080').replace(/\/+$/, '')
  if (!/^https?:\/\//.test(apiUrl)) throw new ConfigError('FEMTO_API_URL mora se začeti s http:// ali https://.')
  return {
    apiUrl,
    email: env.FEMTO_AGENT_EMAIL!.trim(),
    password: env.FEMTO_AGENT_PASSWORD!,
    defaultTimeZone: env.FEMTO_TIME_ZONE?.trim() || 'Europe/Ljubljana',
  }
}
