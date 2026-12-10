#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { ConfigError, readConfig } from './config.js'
import { FemtoClient } from './femtoClient.js'
import { registerResources } from './resources.js'
import { registerTools } from './tools.js'

// stdout carries the MCP protocol, so all diagnostics go to stderr.
try {
  const config = readConfig(process.env)
  const client = new FemtoClient(config)
  const server = new McpServer({ name: 'femto-manage', version: '1.0.0' })
  registerTools(server, client, config)
  registerResources(server, client)
  await server.connect(new StdioServerTransport())
  console.error(`FemtoManage MCP strežnik teče (backend ${config.apiUrl}).`)
} catch (error) {
  console.error(error instanceof ConfigError ? error.message : error)
  process.exit(1)
}
