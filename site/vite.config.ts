import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  // The guide shows the real ESPHome file from the folder above.
  server: { fs: { allow: ['..'] } },
  plugins: [tanstackStart(), nitro(), viteReact()],
})
