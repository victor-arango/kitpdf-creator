#!/usr/bin/env node

import { build } from 'esbuild';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Iniciando build optimizado para KitPDF Creator...');

try {
  // Limpiar directorio dist
  if (fs.existsSync('dist')) {
    fs.removeSync('dist');
    console.log('🧹 Directorio dist limpiado');
  }

  // Crear directorio dist
  fs.mkdirSync('dist');

  // Configuración de esbuild para CLI
  const result = await build({
    entryPoints: ['src/index.ts'],
    bundle: true,
    minify: true,
    platform: 'node',
    target: 'node18',
    format: 'cjs',
    outfile: 'dist/index.cjs',

    external: [
      // Solo mantener externas las dependencias nativas de Node.js
      'path',
      'fs',
      'os',
      'crypto',
      'http',
      'https',
      'url',
      'querystring',
      'zlib',
      'stream',
      'util',
      'events',
      'child_process',
      'cluster',
      'worker_threads',
      'perf_hooks',
      'v8',
      'vm',
      'assert',
      'buffer',
      'constants',
      'domain',
      'module',
      'process',
      'punycode',
      'string_decoder',
      'sys',
      'timers',
      'tty',
      'readline'
    ],
    define: {
      'process.env.NODE_ENV': '"production"'
    },
    sourcemap: false,
    metafile: false,
    mainFields: ['module', 'main'],
    conditions: ['node', 'import', 'require']
  });

  if (result.errors.length > 0) {
    throw new Error(`Errores de build: ${result.errors.map(e => e.text).join('\n')}`);
  }

  // Copiar templates al directorio dist
  console.log('📁 Copiando templates...');
  fs.copySync('templates', 'dist/templates');

  // Verificar que el archivo principal existe
  if (!fs.existsSync('dist/index.cjs')) {
    throw new Error('❌ El archivo dist/index.cjs no se generó correctamente');
  }

  // Mostrar estadísticas del build
  const stats = fs.statSync('dist/index.cjs');
  const sizeInKB = (stats.size / 1024).toFixed(2);
  
  console.log('✅ Build completado exitosamente!');
  console.log(`📊 Tamaño del archivo principal: ${sizeInKB} KB`);
  console.log('🎯 Código empaquetado y minificado listo para npm');

} catch (error) {
  console.error('❌ Error durante el build:', error.message);
  process.exit(1);
} 