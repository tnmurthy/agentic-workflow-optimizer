import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('mermaid') || id.includes('cytoscape') || id.includes('katex')) return 'vendor-mermaid'
          if (id.includes('jspdf') || id.includes('html2canvas')) return 'vendor-export'
          if (id.includes('chart.js') || id.includes('react-chartjs-2') || id.includes('react-google-charts')) return 'vendor-charts'
          if (id.includes('react') || id.includes('styled-components')) return 'vendor-react'
          return undefined
        }
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.jsx',
    css: true
  }
})
