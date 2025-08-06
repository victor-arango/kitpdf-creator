#!/usr/bin/env node

import { execSync } from 'child_process';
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

  // Ejecutar build de Vite
  console.log('📦 Ejecutando build de Vite...');
  execSync('vite build --config vite.configurarion.ts', { stdio: 'inherit' });

  // Copiar templates al directorio dist
  console.log('📁 Copiando templates...');
  fs.copySync('templates', 'dist/templates');

  // Verificar que el archivo principal existe
  if (!fs.existsSync('dist/index.js')) {
    throw new Error('❌ El archivo dist/index.js no se generó correctamente');
  }

  // Mostrar estadísticas del build
  const stats = fs.statSync('dist/index.js');
  const sizeInKB = (stats.size / 1024).toFixed(2);
  
  console.log('✅ Build completado exitosamente!');
  console.log(`📊 Tamaño del archivo principal: ${sizeInKB} KB`);
  console.log('🎯 Código minificado y optimizado listo para npm');

} catch (error) {
  console.error('❌ Error durante el build:', error.message);
  process.exit(1);
} 