import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { fs: { deny: ['.env', '.env.*', '**/.git/**', '**/.english-lab/**', '**/*.sqlite*', '**/english-lab-progress*.json', '**/*.{crt,pem}'] } },
  build: { target: 'es2022' },
})
