import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function appVersion() {
  try {
    const [latest] = execSync('git tag --list "v*" --sort=-v:refname', {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).split('\n')
    if (latest) return latest.trim().slice(1)
  } catch {
    // git is not available
  }
  return JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')).version
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/wwe-2k-draft-verse/',
  define: {
    __APP_VERSION__: JSON.stringify(appVersion()),
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    testTimeout: 20000,
  },
})
