import {defineConfig} from 'vite';
export default defineConfig({
  base:'./',
  build:{rollupOptions:{input:{lab:'index.html',example:'examples/index.html'}}}
});
