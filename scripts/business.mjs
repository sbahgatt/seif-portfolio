// Runs Vite for the business version of the site (see the README), on any system:
//   node scripts/business.mjs          dev server on port 5210
//   node scripts/business.mjs build    production build in dist-business/
//   node scripts/business.mjs preview  serves dist-business/ on port 5211
import { spawn } from 'node:child_process'

const cmd = process.argv[2]
const env = { ...process.env, SITE_AUDIENCE: 'business', SITE_OUT: process.env.SITE_OUT || 'dist-business' }
// --bypass-lock: Vite allows one dev or preview server per project; the career one may already be running.
const args = cmd === 'build' ? ['build'] : [...(cmd ? [cmd] : []), '--bypass-lock']
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', ...args], { stdio: 'inherit', env })
vite.on('exit', (code) => process.exit(code ?? 0))
