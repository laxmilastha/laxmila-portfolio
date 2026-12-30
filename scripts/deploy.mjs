// Publishes dist/ to the gh-pages branch without touching your working files.
import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { join, resolve } from 'node:path'

const run = (args, env = {}) => execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'inherit'] }).trim()
const index = join(resolve(run(['rev-parse', '--git-dir'])), 'deploy-index')
const env = { GIT_INDEX_FILE: index, GIT_WORK_TREE: resolve('dist') }

rmSync(index, { force: true })
run(['add', '--all', '--force', '.'], env)
const tree = run(['write-tree'], env)
rmSync(index, { force: true })
const commit = run(['commit-tree', tree, '-m', `Deploy ${run(['rev-parse', '--short', 'HEAD'])}`])
run(['push', '--force', 'origin', `${commit}:refs/heads/gh-pages`])
console.log('Published. The live site updates in a minute or two.')
