import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        shopify: resolve(import.meta.dirname, 'shopify-store-setup/index.html'),
        marketplaces: resolve(import.meta.dirname, 'amazon-flipkart-listing-setup/index.html'),
        navimumbai: resolve(import.meta.dirname, 'website-design-navi-mumbai/index.html')
      }
    }
  }
});
