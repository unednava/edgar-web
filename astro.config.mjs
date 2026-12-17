// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { hasShop } from './src/data/shop.ts';

// `site` es la URL pública de la web. Se usa para la URL canónica, la imagen
// Open Graph y el sitemap. Cámbiala cuando conectes tu dominio propio.
export default defineConfig({
  site: 'https://web.edgar14np.workers.dev',
  output: 'static',
  integrations: [
    sitemap({
      // La tienda solo entra en el sitemap cuando tiene productos; /marca/ es guía interna (noindex).
      filter: (page) => !page.includes('/marca') && (hasShop || !page.includes('/recursos')),
    }),
  ],
});
