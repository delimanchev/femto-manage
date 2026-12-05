// PostToolUse hook: after Claude edits a frontend TypeScript file, run ESLint on that file only.
// Exit code 2 returns the lint output to the agent so it fixes the problem before continuing.
import { spawnSync } from 'node:child_process';
import path from 'node:path';

let input = '';
for await (const chunk of process.stdin) input += chunk;

const filePath = JSON.parse(input || '{}').tool_input?.file_path;
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const frontendDir = path.join(projectDir, 'frontend-fm');

if (!filePath || !/\.(ts|tsx)$/.test(filePath)) process.exit(0);
const relative = path.relative(frontendDir, path.resolve(filePath));
if (relative.startsWith('..') || relative.startsWith('node_modules')) process.exit(0);

const result = spawnSync('npx', ['eslint', '--fix', relative], { cwd: frontendDir, encoding: 'utf8' });
if (result.status !== 0) {
  process.stderr.write(`ESLint je našel napake v ${relative}:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
