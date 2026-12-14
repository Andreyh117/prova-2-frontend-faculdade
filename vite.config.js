import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Uma entrada por view: cada .html de resources/ vira uma página em public/
const VIEWS = ['index', 'login', 'users', 'profile', 'picture', 'addresses', 'courses', 'enrollment', 'search', 'chat']

export default defineConfig({
    root: 'resources',
    plugins: [react()],
    server: {
        host: true,
        port: 5173,
        // Modo HMR (desenvolvimento): a API e o websocket continuam atrás do Nginx
        proxy: {
            '/api': 'http://nginx-container:80',
            '/socket.io': { target: 'http://nginx-container:80', ws: true }
        }
    },
    build: {
        outDir: '../public',
        emptyOutDir: true,
        rollupOptions: {
            input: Object.fromEntries(VIEWS.map((view) => [view, `resources/${view}.html`]))
        }
    }
})
