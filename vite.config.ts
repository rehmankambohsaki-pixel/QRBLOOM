import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        manifestFilename: 'site.webmanifest',
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: [
          'qrbloom-icon-192.png',
          'qrbloom-icon-512.png',
          'qrbloom-icon-maskable-512.png',
          'offline.html',
          'favicon-v2.svg',
          'favicon-v2-32x32.png',
          'apple-touch-icon-v2.png',
        ],
        manifest: {
          id: '/',
          name: 'QRBloom',
          short_name: 'QRBloom',
          description:
            'Free online QR code generator and customizer. Create permanent static QR codes for links, WiFi, WhatsApp, UPI, vCards, and more.',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          theme_color: '#1D4ED8',
          background_color: '#ffffff',
          icons: [
            {
              src: '/qrbloom-icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/qrbloom-icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/qrbloom-icon-maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        injectManifest: {
          rollupFormat: 'iife',
          buildPlugins: {
            vite: [
              {
                name: 'prepend-monetag-sw',
                enforce: 'post',
                generateBundle(_options, bundle) {
                  for (const chunk of Object.values(bundle)) {
                    if (chunk.type === 'chunk' && chunk.fileName === 'sw.js') {
                      chunk.code =
                        'self.options = {\n' +
                        '    "domain": "3nbf4.com",\n' +
                        '    "zoneId": 12601402\n' +
                        '}\n' +
                        'self.lary = ""\n' +
                        'try {\n' +
                        "    importScripts('https://3nbf4.com/act/files/service-worker.min.js?r=sw')\n" +
                        '} catch (e) {}\n' +
                        'self.options = {\n' +
                        '    "domain": "5gvci.com",\n' +
                        '    "zoneId": 12595990\n' +
                        '}\n' +
                        'self.lary = ""\n' +
                        'try {\n' +
                        "    importScripts('https://5gvci.com/act/files/service-worker.min.js?r=sw')\n" +
                        '} catch (e) {}\n' +
                        chunk.code;
                    }
                  }
                },
              },
            ],
          },
          globPatterns: [
            'assets/*.{js,css,woff2}',
            'fonts/*.woff2',
            'offline.html',
            'qrbloom-icon-*.png',
          ],
          globIgnores: [
            '**/89bdfbff7b4e541e1e1e48c1a868cf78.txt',
            '**/ads.txt',
            '**/sitemap.xml',
            '**/robots.txt',
            '**/jspdf*.js',
            '**/html2canvas*.js',
            '**/jsQR*.js',
            '**/jszip*.js',
            '**/index.es-*.js',
            '**/purify*.js',
            '**/BlogPage-*.js',
            '**/GuidesPage-*.js',
            '**/LegalPages-*.js',
            '**/qrTypeLandingData-*.js',
            '**/seoData-*.js',
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'non-blocking-main-css',
        apply: 'build',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            return html.replace(
              /<link\s+rel="stylesheet"\s+crossorigin\s+href="([^"]+\.css)">/g,
              '<link rel="preload" as="style" crossorigin href="$1" onload="this.onload=null;this.rel=\'stylesheet\'" /><noscript><link rel="stylesheet" crossorigin href="$1" /></noscript>'
            );
          },
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: [
        'react',
        'react-dom',
        'react-router',
        'react-router-dom',
        'react-helmet-async',
      ],
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react-router',
        'react-router-dom',
        'react-helmet-async',
        'lucide-react',
        'qrcode',
        'jspdf',
        'jsqr',
        'jszip',
        'web-vitals',
      ],
    },
    build: {
      modulePreload: {
        resolveDependencies(_filename, deps) {
          return deps.filter(
            (dep) =>
              !/(QRCustomizationPanel|csvParser|jspdf|html2canvas|jsqr|jszip|ToolsPage|ToolsScannerTab|ToolsBulkTab|ToolsBarcodeTab|QrScannerPage|BulkQrPage|BarcodeGeneratorPage|BlogPage|TemplatesPage|AboutPage|FaqPage|ContactPage|LegalPages|HtmlSitemapPage|LandingGeneratorPage|UtmBuilderPage|QrSizeCalculatorPage|NotFoundPage|barcodeRenderer|purify)/i.test(
                dep
              )
          );
        },
      },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-router') ||
              id.includes('node_modules/react-helmet-async')
            ) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/qrcode') || id.includes('node_modules/lucide-react')) {
              return 'qr-core';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
