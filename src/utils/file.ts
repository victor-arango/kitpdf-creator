/**
 * Utilidades de Manejo de Archivos
 * 
 * Este módulo proporciona funciones utilitarias para el manejo de archivos
 * y directorios, incluyendo creación de directorios de salida, validación
 * de rutas y manejo de archivos HTML.
 * 
 * @author Victor Arango Dev
 * @version 2.0.0
 * @license MIT
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * Obtiene el directorio actual del módulo
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Configura y crea el directorio de salida para los PDFs
 * 
 * Esta función crea el directorio de salida si no existe y retorna
 * la ruta completa del directorio configurado.
 * 
 * @returns Promise con la ruta del directorio de salida
 * 
 * @throws {Error} Si no se puede crear el directorio
 * 
 * @example
 * ```typescript
 * try {
 *   const outputDir = await setupOutputDirectory();
 *   console.log('Directorio de salida:', outputDir);
 * } catch (error) {
 *   console.error('Error al crear directorio:', error.message);
 * }
 * ```
 */
export async function setupOutputDirectory(): Promise<string> {
  try {
    const outputDir = path.join(__dirname, '..', '..', 'PDF');
    await fs.mkdir(outputDir, { recursive: true });
    return outputDir;
  } catch (error) {
    throw new Error(`No se pudo crear el directorio de salida: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

/**
 * Obtiene la ruta del archivo HTML y verifica su existencia
 * 
 * @param IdUnico - Identificador único del documento
 * @returns Promise con la ruta del archivo HTML
 * 
 * @throws {Error} Si el archivo HTML no existe en la ruta esperada
 * 
 * @example
 * ```typescript
 * try {
 *   const htmlPath = await getHTMLPath('document-123');
 *   console.log('Archivo HTML encontrado en:', htmlPath);
 * } catch (error) {
 *   console.error('Error:', error.message);
 * }
 * ```
 */
export async function getHTMLPath(IdUnico: string): Promise<string> {
  const htmlPath = path.join(__dirname, '..', '..', 'dist', IdUnico, 'index.html');
  
  try {
    await fs.access(htmlPath);
    return htmlPath;
  } catch (error) {
    throw new Error(`No se encontró el archivo HTML en la ruta esperada: ${htmlPath}`);
  }
}

/**
 * Verifica si un archivo existe
 * 
 * @param filePath - Ruta del archivo a verificar
 * @returns Promise con true si el archivo existe, false en caso contrario
 * 
 * @example
 * ```typescript
 * const exists = await fileExists('/path/to/file.txt');
 * if (exists) {
 *   console.log('El archivo existe');
 * }
 * ```
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Verifica si un directorio existe
 * 
 * @param dirPath - Ruta del directorio a verificar
 * @returns Promise con true si el directorio existe, false en caso contrario
 * 
 * @example
 * ```typescript
 * const exists = await directoryExists('/path/to/directory');
 * if (exists) {
 *   console.log('El directorio existe');
 * }
 * ```
 */
export async function directoryExists(dirPath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(dirPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Crea un directorio y todos sus subdirectorios si no existen
 * 
 * @param dirPath - Ruta del directorio a crear
 * @returns Promise con la ruta del directorio creado
 * 
 * @throws {Error} Si no se puede crear el directorio
 * 
 * @example
 * ```typescript
 * try {
 *   const createdDir = await ensureDirectoryExists('/path/to/nested/directory');
 *   console.log('Directorio creado:', createdDir);
 * } catch (error) {
 *   console.error('Error al crear directorio:', error.message);
 * }
 * ```
 */
export async function ensureDirectoryExists(dirPath: string): Promise<string> {
  try {
    await fs.mkdir(dirPath, { recursive: true });
    return dirPath;
  } catch (error) {
    throw new Error(`No se pudo crear el directorio: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

/**
 * Lee el contenido de un archivo como texto
 * 
 * @param filePath - Ruta del archivo a leer
 * @param encoding - Codificación del archivo (por defecto: 'utf-8')
 * @returns Promise con el contenido del archivo
 * 
 * @throws {Error} Si no se puede leer el archivo
 * 
 * @example
 * ```typescript
 * try {
 *   const content = await readFileContent('/path/to/file.txt');
 *   console.log('Contenido del archivo:', content);
 * } catch (error) {
 *   console.error('Error al leer archivo:', error.message);
 * }
 * ```
 */
export async function readFileContent(filePath: string, encoding: BufferEncoding = 'utf-8'): Promise<string> {
  try {
    return await fs.readFile(filePath, encoding);
  } catch (error) {
    throw new Error(`No se pudo leer el archivo ${filePath}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

/**
 * Escribe contenido en un archivo
 * 
 * @param filePath - Ruta del archivo a escribir
 * @param content - Contenido a escribir
 * @param encoding - Codificación del archivo (por defecto: 'utf-8')
 * @returns Promise que se resuelve cuando se completa la escritura
 * 
 * @throws {Error} Si no se puede escribir el archivo
 * 
 * @example
 * ```typescript
 * try {
 *   await writeFileContent('/path/to/file.txt', 'Contenido del archivo');
 *   console.log('Archivo escrito exitosamente');
 * } catch (error) {
 *   console.error('Error al escribir archivo:', error.message);
 * }
 * ```
 */
export async function writeFileContent(
  filePath: string, 
  content: string, 
  encoding: BufferEncoding = 'utf-8'
): Promise<void> {
  try {
    await fs.writeFile(filePath, content, encoding);
  } catch (error) {
    throw new Error(`No se pudo escribir el archivo ${filePath}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

/**
 * Copia un archivo de una ubicación a otra
 * 
 * @param sourcePath - Ruta del archivo origen
 * @param destinationPath - Ruta del archivo destino
 * @returns Promise que se resuelve cuando se completa la copia
 * 
 * @throws {Error} Si no se puede copiar el archivo
 * 
 * @example
 * ```typescript
 * try {
 *   await copyFile('/source/file.txt', '/destination/file.txt');
 *   console.log('Archivo copiado exitosamente');
 * } catch (error) {
 *   console.error('Error al copiar archivo:', error.message);
 * }
 * ```
 */
export async function copyFile(sourcePath: string, destinationPath: string): Promise<void> {
  try {
    await fs.copyFile(sourcePath, destinationPath);
  } catch (error) {
    throw new Error(`No se pudo copiar el archivo de ${sourcePath} a ${destinationPath}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

/**
 * Obtiene información sobre un archivo
 * 
 * @param filePath - Ruta del archivo
 * @returns Promise con información del archivo (tamaño, fecha de modificación, etc.)
 * 
 * @throws {Error} Si no se puede obtener la información del archivo
 * 
 * @example
 * ```typescript
 * try {
 *   const stats = await getFileStats('/path/to/file.txt');
 *   console.log('Tamaño del archivo:', stats.size, 'bytes');
 *   console.log('Fecha de modificación:', stats.mtime);
 * } catch (error) {
 *   console.error('Error al obtener estadísticas:', error.message);
 * }
 * ```
 */
export async function getFileStats(filePath: string): Promise<any> {
  try {
    return await fs.stat(filePath);
  } catch (error) {
    throw new Error(`No se pudo obtener información del archivo ${filePath}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

/**
 * Lista los archivos en un directorio
 * 
 * @param dirPath - Ruta del directorio
 * @returns Promise con array de nombres de archivos
 * 
 * @throws {Error} Si no se puede leer el directorio
 * 
 * @example
 * ```typescript
 * try {
 *   const files = await listDirectoryFiles('/path/to/directory');
 *   console.log('Archivos en el directorio:', files);
 * } catch (error) {
 *   console.error('Error al listar archivos:', error.message);
 * }
 * ```
 */
export async function listDirectoryFiles(dirPath: string): Promise<string[]> {
  try {
    return await fs.readdir(dirPath);
  } catch (error) {
    throw new Error(`No se pudo leer el directorio ${dirPath}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

/**
 * Elimina un archivo
 * 
 * @param filePath - Ruta del archivo a eliminar
 * @returns Promise que se resuelve cuando se completa la eliminación
 * 
 * @throws {Error} Si no se puede eliminar el archivo
 * 
 * @example
 * ```typescript
 * try {
 *   await deleteFile('/path/to/file.txt');
 *   console.log('Archivo eliminado exitosamente');
 * } catch (error) {
 *   console.error('Error al eliminar archivo:', error.message);
 * }
 * ```
 */
export async function deleteFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    throw new Error(`No se pudo eliminar el archivo ${filePath}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

/**
 * Obtiene la extensión de un archivo
 * 
 * @param filePath - Ruta del archivo
 * @returns Extensión del archivo (sin el punto)
 * 
 * @example
 * ```typescript
 * const extension = getFileExtension('/path/to/file.txt');
 * console.log('Extensión:', extension); // 'txt'
 * ```
 */
export function getFileExtension(filePath: string): string {
  return path.extname(filePath).slice(1);
}

/**
 * Obtiene el nombre del archivo sin extensión
 * 
 * @param filePath - Ruta del archivo
 * @returns Nombre del archivo sin extensión
 * 
 * @example
 * ```typescript
 * const name = getFileNameWithoutExtension('/path/to/file.txt');
 * console.log('Nombre:', name); // 'file'
 * ```
 */
export function getFileNameWithoutExtension(filePath: string): string {
  const basename = path.basename(filePath);
  return path.parse(basename).name;
} 