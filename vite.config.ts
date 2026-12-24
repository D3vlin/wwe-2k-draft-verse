/// <reference types="vitest/config" />
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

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
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: Object.fromEntries(
      ['components', 'constants', 'context', 'domain', 'hooks', 'pages'].map((folder) => [`@${folder}`, fileURLToPath(new URL(`./src/${folder}`, import.meta.url))])
        .concat([['@types-app', fileURLToPath(new URL('./src/types', import.meta.url))]]),
    ),
  },
  base: '/wwe-2k-draft-verse/',
  define: {
    __APP_VERSION__: JSON.stringify(appVersion()),
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    testTimeout: 20000,
  },
})
