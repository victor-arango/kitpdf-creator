/**
 * Servicio de Generación de PDF
 * 
 * Este servicio se encarga de convertir archivos HTML a PDF utilizando Puppeteer.
 * Incluye detección automática de entorno Docker y configuración optimizada
 * para diferentes entornos de ejecución.
 * 
 * @author Victor Arango Dev
 * @version 2.0.0
 * @license MIT
 */

import fs from 'fs';
import path, { format } from 'path';
import puppeteer, { Browser, Page } from 'puppeteer';
import type { 
  PDFGenerationConfig, 
  BrowserLaunchOptions, 
  PDFPageOptions,
  Logger,
  LogFunction 
}from '../../../ondeman/api/types/index.ts';


/**
 * Detecta si la aplicación se está ejecutando dentro de un contenedor Docker
 * 
 * @returns true si está ejecutándose en Docker, false en caso contrario
 * 
 * @example
 * ```typescript
 * if (isRunningInDocker()) {
 *   console.log('Ejecutando en entorno Docker');
 * }
 * ```
 */
function isRunningInDocker(): boolean {
  try {
    return (
      fs.existsSync('/.dockerenv') ||
      fs.readFileSync('/proc/1/cgroup', 'utf8').includes('docker')
    );
  } catch {
    return false;
  }
}

/**
 * Configura las opciones de lanzamiento del navegador según el entorno
 * 
 * @param logger - Logger para registrar información del entorno
 * @returns Configuración optimizada para el navegador
 * 
 * @example
 * ```typescript
 * const launchOptions = getBrowserLaunchOptions(logger);
 * const browser = await puppeteer.launch(launchOptions);
 * ```
 */
function getBrowserLaunchOptions(logger: Logger): BrowserLaunchOptions {
  const baseOptions: BrowserLaunchOptions = {
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
    ],
  };

  if (isRunningInDocker()) {
    baseOptions.executablePath = '/usr/bin/chromium-browser';
    logger.info('🐳 Entorno Docker detectado. Usando ejecutable Chromium.');
  } else {
    logger.info('🖥️ Entorno local detectado. Usando configuración por defecto.');
  }

  return baseOptions;
}

/**
 * Configura las opciones de la página PDF
 * 
 * @param pdfPath - Ruta donde se guardará el PDF
 * @returns Configuración para la generación del PDF
 * 
 * @example
 * ```typescript
 * const pdfOptions = getPDFPageOptions('/path/to/output.pdf');
 * await page.pdf(pdfOptions);
 * ```
 */
function getPDFPageOptions(pdfPath: string): PDFPageOptions {
  return {
    path: pdfPath,
    width: '820px',
    height: '1200px',
    printBackground: true,
  };
}

/**
 * Genera un PDF a partir de un archivo HTML
 * 
 * Esta función es el punto principal para la conversión de HTML a PDF.
 * Maneja automáticamente la detección del entorno, configuración del navegador
 * y optimización de la generación del PDF.
 * 
 * @param htmlPath - Ruta del archivo HTML a convertir
 * @param outputDir - Directorio donde se guardará el PDF
 * @param fileName - Nombre del archivo PDF (sin extensión)
 * @param externalLogger - Logger externo para registrar el proceso (opcional)
 * @returns Promise con la ruta del PDF generado
 * 
 * @throws {Error} Si el archivo HTML no existe
 * @throws {Error} Si hay problemas durante la generación del PDF
 * 
 * @example
 * ```typescript
 * try {
 *   const pdfPath = await generatePDFFromHTML(
 *     '/path/to/template.html',
 *     '/path/to/output',
 *     'invoice',
 *     logger
 *   );
 *   console.log(`PDF generado en: ${pdfPath}`);
 * } catch (error) {
 *   console.error('Error al generar PDF:', error.message);
 * }
 * ```
 */
export async function generatePDFFromHTML(
  htmlPath: string,
  outputDir: string,
  fileName: string,
  externalLogger: Logger | Console = console
): Promise<string> {
  // Crear función de logging compatible
  const log: LogFunction = (...args: any[]) => {
    if ('info' in externalLogger && typeof externalLogger.info === 'function') {
      externalLogger.info(args.join(' '));
    } else {
      console.log(...args);
    }
  };

  const fileUrl = `file://${htmlPath}`;
  const pdfPath = path.join(outputDir, `${fileName}.pdf`);

  let browser: Browser | undefined;

  try {
    log('🚀 Iniciando generación de PDF...');
    
    // Verificar que el archivo HTML existe
    if (!fs.existsSync(htmlPath)) {
      throw new Error(`Archivo HTML no encontrado en: ${htmlPath}`);
    }

    // Obtener configuración del navegador según el entorno
    const launchOptions = getBrowserLaunchOptions(externalLogger as Logger);
    
    // Lanzar el navegador
    browser = await puppeteer.launch(launchOptions as any);
    const page: Page = await browser.newPage();

    // Configurar la página para optimizar la generación
    await page.setCacheEnabled(false);
    
    // Navegar al archivo HTML
    await page.goto(fileUrl, { 
      waitUntil: 'load', 
      timeout: 30000 
    });

    // Configurar el tipo de medio para pantalla
    await page.emulateMediaType('screen');
    
    // Generar el PDF con las opciones configuradas
    const pdfOptions = getPDFPageOptions(pdfPath);
    await page.pdf(pdfOptions);

    log(`✅ PDF generado exitosamente: ${pdfPath}`);
    return pdfPath;
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    log('❌ Error al generar PDF:', errorMessage);
    throw error;
  } finally {
    // Cerrar el navegador para liberar recursos
    if (browser) {
      await browser.close();
      log('🧹 Navegador cerrado.');
    }
  }
}

/**
 * Genera múltiples PDFs en paralelo
 * 
 * @param tasks - Array de tareas de generación de PDF
 * @param maxConcurrency - Número máximo de tareas concurrentes (por defecto: 3)
 * @param logger - Logger para registrar el progreso
 * @returns Promise con un array de rutas de PDFs generados
 * 
 * @example
 * ```typescript
 * const tasks = [
 *   { htmlPath: '/path1.html', outputDir: '/output', fileName: 'doc1' },
 *   { htmlPath: '/path2.html', outputDir: '/output', fileName: 'doc2' }
 * ];
 * 
 * const pdfPaths = await generateMultiplePDFs(tasks, 2, logger);
 * console.log(`Generados ${pdfPaths.length} PDFs`);
 * ```
 */
export async function generateMultiplePDFs(
  tasks: Array<{ htmlPath: string; outputDir: string; fileName: string }>,
  maxConcurrency: number = 3,
  logger: Logger
): Promise<string[]> {
  const results: string[] = [];
  const errors: Error[] = [];

  // Procesar tareas en lotes para controlar la concurrencia
  for (let i = 0; i < tasks.length; i += maxConcurrency) {
    const batch = tasks.slice(i, i + maxConcurrency);
    
    logger.info(`📦 Procesando lote ${Math.floor(i / maxConcurrency) + 1}/${Math.ceil(tasks.length / maxConcurrency)}`);
    
    const batchPromises = batch.map(async (task) => {
      try {
        const pdfPath = await generatePDFFromHTML(
          task.htmlPath,
          task.outputDir,
          task.fileName,
          logger
        );
        return pdfPath;
      } catch (error) {
        const err = error instanceof Error ? error : new Error('Error desconocido');
        errors.push(err);
        logger.error(`❌ Error en tarea ${task.fileName}:`, err.message);
        return null;
      }
    });

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults.filter((result): result is string => result !== null));
  }

  if (errors.length > 0) {
    logger.warn(`⚠️ ${errors.length} errores durante la generación de PDFs`);
  }

  logger.info(`✅ Generación completada: ${results.length}/${tasks.length} PDFs exitosos`);
  return results;
} 