import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  // Configuración específica para CLI
  build: {
    target: "node18",
    rollupOptions: {
      input: resolve(__dirname, "index.js"),
      external: [
        // Solo mantener externas las dependencias nativas de Node.js
        "path",
        "fs",
        "os",
        "crypto",
        "http",
        "https",
        "url",
        "querystring",
        "zlib",
        "stream",
        "util",
        "events",
        "child_process",
        "cluster",
        "worker_threads",
        "perf_hooks",
        "v8",
        "vm",
        "assert",
        "buffer",
        "constants",
        "domain",
        "module",
        "process",
        "punycode",
        "string_decoder",
        "sys",
        "timers",
        "tty",
        "readline"
      ],
      output: {
        dir: resolve(__dirname, "dist"),
        format: "es",
        entryFileNames: "index.js",
        banner: "#!/usr/bin/env node",
        sourcemap: false
      }
    },
    // Optimizaciones para CLI
    minify: "terser", // Minificar para producción
    sourcemap: false, // Sin sourcemaps en producción
    emptyOutDir: true,
    outDir: "dist",
    // Configuración específica de terser
    terserOptions: {
      compress: {
        drop_console: false, // Mantener console.log para CLI
        drop_debugger: true,
        pure_funcs: ['console.debug', 'console.trace']
      },
      mangle: {
        toplevel: true,
        reserved: ['process', 'require', 'module', 'exports', '__dirname', '__filename']
      },
      format: {
        comments: false
      }
    }
  },

  // Configuración de desarrollo
  server: {
    port: 3000,
    host: true
  },

  // Optimizaciones para Node.js
  optimizeDeps: {
    exclude: [
      "fs-extra",
      "inquirer",
      "chalk", 
      "minimist",
      "puppeteer",
      "winston"
    ]
  },

  // Configuración de alias para facilitar imports
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
      "@templates": resolve(__dirname, "templates"),
      "@api": resolve(__dirname, "templates/ondeman/api"),
      "@utils": resolve(__dirname, "templates/ondeman/api/utils"),
      "@services": resolve(__dirname, "templates/ondeman/api/services")
    }
  },

  // Configuración para TypeScript (si decides migrar)
  esbuild: {
    target: "node18"
  },

  // Configuración de plugins
  plugins: [
    // Plugin personalizado para manejar archivos de templates y optimizar build
    {
      name: "kitpdf-optimizer",
      closeBundle() {
        // Este hook se ejecuta después del build
        console.log("✅ Build completado - Código minificado y optimizado");
      },
      load(id) {
        // Manejar archivos de templates específicamente
        if (id.includes("/templates/")) {
          return null; // Dejar que Vite maneje normalmente
        }
      }
    }
  ]
});