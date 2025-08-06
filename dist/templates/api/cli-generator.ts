#!/usr/bin/env node

/**
 * CLI Generator - Generador de PDFs desde línea de comandos
 * 
 * Este módulo es el punto de entrada principal para la generación de PDFs
 * desde línea de comandos. Procesa argumentos, valida datos y coordina
 * todo el proceso de generación.
 * 
 * @author Victor Arango Dev
 * @version 2.0.0
 * @license MIT
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';
import minimist from 'minimist';
import chalk from 'chalk';

import { generatePDFFromHTML } from '../../src/services/pdf-service.js';
import { getLogger } from '../../src/utils/logger.js';
import { validateJson, formatValidationErrors } from '../../src/utils/validation.js';
import { setupOutputDirectory, getHTMLPath } from '../../src/utils/file.js';
import type { Logger, InvoiceData, Document } from './ondeman/types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Convierte la función exec a una versión que devuelve una Promise
 */
const execAsync = promisify(exec);

/**
 * Interfaz para los argumentos de línea de comandos
 */
interface CLIArgs {
  input?: string;
  output?: string;
  log?: string;
  help?: boolean;
  version?: boolean;
}

/**
 * Interfaz para la configuración del proceso
 */
interface ProcessConfig {
  inputPath: string;
  outputDir: string;
  logFile: string;
  logger: Logger;
}

/**
 * Muestra la ayuda del CLI
 */
function showHelp(): void {
  console.log(chalk.cyan(`
📄 KitPDF Creator - Generador de PDFs

Uso: node cli-generator.js [opciones]

Opciones:
  --input <ruta>     Ruta del archivo JSON de entrada (requerido)
  --output <ruta>    Directorio de salida para los PDFs (requerido)
  --log <archivo>    Nombre del archivo de log (opcional, por defecto: conversion.log)
  --help             Muestra esta ayuda
  --version          Muestra la versión

Ejemplos:
  node cli-generator.js --input="/ruta/entrada.json" --output="/ruta/salida/"
  node cli-generator.js --input="data.json" --output="./pdfs" --log="mi-log.txt"

Para más información, visita: https://github.com/victorarango/kitpdf-creator
`));
}

/**
 * Muestra la versión del CLI
 */
function showVersion(): void {
  console.log(chalk.green('KitPDF Creator v1.0.2'));
}

/**
 * Valida los argumentos de línea de comandos
 * 
 * @param args - Argumentos parseados
 * @returns Configuración validada del proceso
 * 
 * @throws {Error} Si faltan argumentos requeridos
 */
function validateArgs(args: CLIArgs): ProcessConfig {
  const { input: inputPath, output: outputDir, log: logFile = 'conversion.log' } = args;

  if (!inputPath || !outputDir) {
    console.error(chalk.red('❌ Error: Faltan argumentos requeridos'));
    console.error(chalk.yellow('ℹ️  Uso: node cli-generator.js --input="/ruta/entrada.json" --output="/ruta/salida/" --log="nombre_log.txt"'));
    process.exit(1);
  }

  return {
    inputPath,
    outputDir,
    logFile,
    logger: getLogger(outputDir, logFile)
  };
}

/**
 * Lee y valida el archivo JSON de entrada
 * 
 * @param inputPath - Ruta del archivo JSON
 * @param logger - Logger para registrar el proceso
 * @returns Datos validados del JSON
 * 
 * @throws {Error} Si el archivo no existe o es inválido
 */
async function readAndValidateJSON(inputPath: string, logger: Logger): Promise<InvoiceData> {
  try {
    logger.info(`📥 Leyendo archivo JSON desde: ${inputPath}`);
    
    const jsonContent = await fs.readFile(inputPath, 'utf-8');
    const jsonData = JSON.parse(jsonContent);
    
    // Validar el JSON contra el esquema
    const validation = validateJson(jsonData);
    
    if (!validation.success) {
      logger.error('❌ Datos JSON inválidos');
      const formattedErrors = formatValidationErrors(validation.errors!);
      formattedErrors.forEach(error => logger.error(`  - ${error}`));
      throw new Error('Datos JSON no cumplen con el esquema requerido');
    }
    
    logger.info('✅ Datos JSON validados correctamente');
    return validation.data!;
    
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Error de sintaxis JSON: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Ejecuta el build de Astro
 * 
 * @param logger - Logger para registrar el proceso
 * @returns Tiempo de ejecución del build
 * 
 * @throws {Error} Si el build falla
 */
async function executeAstroBuild(logger: Logger): Promise<number> {
  try {
    logger.info('🔧 Ejecutando build de Astro...');
    const buildStart = Date.now();
    
    await execAsync('npm run build');
    
    const buildEnd = Date.now();
    const buildDuration = ((buildEnd - buildStart) / 1000);
    
    logger.info(`⏱️ Tiempo de build: ${buildDuration.toFixed(2)} segundos`);
    return buildDuration;
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    logger.error(`❌ Error durante el build de Astro: ${errorMessage}`);
    throw new Error(`Build de Astro falló: ${errorMessage}`);
  }
}

/**
 * Procesa un documento individual
 * 
 * @param document - Documento a procesar
 * @param outputDir - Directorio de salida
 * @param logger - Logger para registrar el proceso
 * @returns Ruta del PDF generado
 * 
 * @throws {Error} Si hay problemas durante la generación
 */
async function processDocument(
  document: Document, 
  outputDir: string, 
  logger: Logger
): Promise<string> {
  const { IdUnico = 'default', NombrePDFSinExtension = 'factura' } = document;
  
  try {
    // Obtener la ruta del archivo HTML
    const htmlPath = await getHTMLPath(IdUnico);
    
    // Generar el PDF
    logger.info(`📄 Generando PDF para documento: ${IdUnico}`);
    const htmlStart = Date.now();
    
    const finalPdfPath = await generatePDFFromHTML(
      htmlPath, 
      outputDir, 
      NombrePDFSinExtension, 
      logger
    );
    
    const htmlEnd = Date.now();
    const htmlDuration = ((htmlEnd - htmlStart) / 1000);
    logger.info(`⏱️ Tiempo de generación del PDF: ${htmlDuration.toFixed(2)} segundos`);
    
    logger.info(`✅ PDF generado correctamente: ${finalPdfPath}`);
    return finalPdfPath;
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    logger.error(`❌ Error procesando documento ${IdUnico}: ${errorMessage}`);
    throw error;
  }
}

/**
 * Función principal que ejecuta todo el proceso de generación
 * 
 * @param config - Configuración del proceso
 */
async function runGenerationProcess(config: ProcessConfig): Promise<void> {
  const { inputPath, outputDir, logger } = config;
  const totalStartTime = Date.now();

  try {
    // 1. Leer y validar el JSON de entrada
    const invoiceData = await readAndValidateJSON(inputPath, logger);
    
    // 2. Copiar el archivo JSON al directorio de datos de Astro
    const invoiceDataPath = path.resolve(__dirname, '../src/data/invoice.json');
    await fs.copyFile(inputPath, invoiceDataPath);
    logger.info(`📄 Archivo copiado a: ${invoiceDataPath}`);
    
    // 3. Ejecutar build de Astro
    await executeAstroBuild(logger);
    
    // 4. Procesar cada documento
    const documents = invoiceData.Documents;
    if (!documents || documents.length === 0) {
      throw new Error('No se encontraron documentos para procesar');
    }
    
    logger.info(`📋 Procesando ${documents.length} documento(s)`);
    
    const results: string[] = [];
    const errors: Error[] = [];
    
    for (let i = 0; i < documents.length; i++) {
      const document = documents[i];
      if (!document) continue;
      try {
        const pdfPath = await processDocument(document, outputDir, logger);
        results.push(pdfPath);
        logger.info(`✅ Documento ${i + 1}/${documents.length} completado`);
      } catch (error) {
        const err = error instanceof Error ? error : new Error('Error desconocido');
        errors.push(err);
        logger.error(`❌ Documento ${i + 1}/${documents.length} falló: ${err.message}`);
      }
    }
    
    // 5. Mostrar resumen final
    const totalEndTime = Date.now();
    const totalDuration = ((totalEndTime - totalStartTime) / 1000);
    
    logger.info(chalk.green('\n🎉 Proceso completado!'));
    logger.info(`📊 Resumen:`);
    logger.info(`   - Total de documentos: ${documents.length}`);
    logger.info(`   - PDFs generados exitosamente: ${results.length}`);
    logger.info(`   - Errores: ${errors.length}`);
    logger.info(`   - Tiempo total: ${totalDuration.toFixed(2)} segundos`);
    
    if (errors.length > 0) {
      logger.warn(`⚠️ ${errors.length} documento(s) fallaron durante el proceso`);
      process.exit(1);
    }
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    logger.error(`❌ ERROR CRÍTICO: ${errorMessage}`);
    process.exit(1);
  } finally {
    const totalEndTime = Date.now();
    const totalDuration = ((totalEndTime - totalStartTime) / 1000);
    logger.info(`⏱️ Tiempo total de ejecución: ${totalDuration.toFixed(2)} segundos`);
  }
}

/**
 * Función principal del CLI
 */
async function main(): Promise<void> {
  try {
    // Parsear argumentos de línea de comandos
    const args = minimist<CLIArgs>(process.argv.slice(2));
    
    // Mostrar ayuda o versión si se solicita
    if (args.help) {
      showHelp();
      return;
    }
    
    if (args.version) {
      showVersion();
      return;
    }
    
    // Validar argumentos
    const config = validateArgs(args);
    
    // Mostrar información inicial
    console.log(chalk.cyan('\n🚀 KitPDF Creator - Iniciando proceso de generación\n'));
    
    // Ejecutar el proceso principal
    await runGenerationProcess(config);
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    console.error(chalk.red(`❌ Error fatal: ${errorMessage}`));
    process.exit(1);
  }
}

// Ejecutar la función principal
main().catch((error) => {
  console.error(chalk.red('❌ Error no manejado:'), error);
  process.exit(1);
}); 