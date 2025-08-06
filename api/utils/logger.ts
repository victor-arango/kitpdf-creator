/**
 * Utilidad de Logging
 * 
 * Este módulo proporciona un sistema de logging robusto basado en Winston
 * que permite registrar información tanto en consola como en archivos.
 * Incluye rotación automática de archivos y configuración flexible.
 * 
 * @author Victor Arango Dev
 * @version 2.0.0
 * @license MIT
 */

import winston, { Logger as WinstonLogger } from 'winston';
import path from 'path';
import type { Logger, LoggerConfig } from '../types/index.js';

/**
 * Instancia global del logger para evitar múltiples inicializaciones
 */
let currentLogger: WinstonLogger | null = null;

/**
 * Configuración por defecto del logger
 */
const DEFAULT_LOGGER_CONFIG: Partial<LoggerConfig> = {
  logFileName: 'conversion.log',
  level: 'info'
};

/**
 * Crea un formato personalizado para los logs de consola
 * 
 * @returns Formato de Winston para consola
 */
function createConsoleFormat() {
  return winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const metaStr = Object.keys(meta).length ? JSON.stringify(meta, null, 2) : '';
      return `${timestamp} [${level}]: ${message} ${metaStr}`;
    })
  );
}

/**
 * Crea un formato personalizado para los logs de archivo
 * 
 * @returns Formato de Winston para archivo
 */
function createFileFormat() {
  return winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  );
}

/**
 * Configura los transportes del logger
 * 
 * @param logFilePath - Ruta completa del archivo de log
 * @param level - Nivel de logging
 * @returns Array de transportes configurados
 */
function createTransports(logFilePath: string, level: string) {
  return [
    // Transporte para consola
    new winston.transports.Console({
      level,
      format: createConsoleFormat()
    }),
    
    // Transporte para archivo con rotación
    new winston.transports.File({
      filename: logFilePath,
      level,
      format: createFileFormat(),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      tailable: true
    })
  ];
}

/**
 * Inicializa y obtiene una instancia del logger
 * 
 * Esta función implementa el patrón Singleton para evitar crear múltiples
 * instancias del logger durante la ejecución de la aplicación.
 * 
 * @param logDirectory - Directorio donde se guardarán los logs
 * @param logFileName - Nombre del archivo de log (opcional, por defecto: 'conversion.log')
 * @returns Instancia configurada del logger
 * 
 * @example
 * ```typescript
 * // Inicializar logger
 * const logger = getLogger('/path/to/logs', 'app.log');
 * 
 * // Usar el logger
 * logger.info('Aplicación iniciada');
 * logger.error('Error crítico', { error: 'details' });
 * ```
 */
export function getLogger(
  logDirectory: string, 
  logFileName: string = DEFAULT_LOGGER_CONFIG.logFileName!
): Logger {
  // Si ya tenemos un logger configurado, lo retornamos
  if (currentLogger) {
    return currentLogger as Logger;
  }

  // Crear la ruta completa del archivo de log
  const logFilePath = path.join(logDirectory, logFileName);

  // Crear la instancia del logger
  currentLogger = winston.createLogger({
    level: DEFAULT_LOGGER_CONFIG.level || 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true })
    ),
    transports: createTransports(logFilePath, DEFAULT_LOGGER_CONFIG.level!),
    // Manejar excepciones no capturadas
    exceptionHandlers: [
      new winston.transports.File({ 
        filename: path.join(logDirectory, 'exceptions.log') 
      })
    ],
    // Manejar rechazos de promesas no manejados
    rejectionHandlers: [
      new winston.transports.File({ 
        filename: path.join(logDirectory, 'rejections.log') 
      })
    ]
  });

  // Configurar manejo de errores del logger
  currentLogger.on('error', (err: Error) => {
    console.error('Error en Winston Logger:', err);
  });

  return currentLogger as Logger;
}

/**
 * Crea un logger temporal para operaciones específicas
 * 
 * @param config - Configuración del logger temporal
 * @returns Nueva instancia del logger
 * 
 * @example
 * ```typescript
 * const tempLogger = createTemporaryLogger({
 *   logDirectory: '/temp/logs',
 *   logFileName: 'temp-operation.log',
 *   level: 'debug'
 * });
 * 
 * tempLogger.debug('Operación temporal iniciada');
 * ```
 */
export function createTemporaryLogger(config: LoggerConfig): Logger {
  const logFilePath = path.join(config.logDirectory, config.logFileName || 'temp.log');
  
  return winston.createLogger({
    level: config.level || 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true })
    ),
    transports: createTransports(logFilePath, config.level || 'info')
  }) as Logger;
}

/**
 * Cierra el logger actual y libera recursos
 * 
 * @example
 * ```typescript
 * // Al finalizar la aplicación
 * closeLogger();
 * ```
 */
export function closeLogger(): void {
  if (currentLogger) {
    currentLogger.close();
    currentLogger = null;
  }
}

/**
 * Obtiene estadísticas del logger actual
 * 
 * @returns Información sobre el estado del logger
 * 
 * @example
 * ```typescript
 * const stats = getLoggerStats();
 * console.log('Logger activo:', stats.isActive);
 * console.log('Nivel actual:', stats.level);
 * ```
 */
export function getLoggerStats(): { isActive: boolean; level?: string } {
  if (!currentLogger) {
    return { isActive: false };
  }

  return {
    isActive: true,
    level: currentLogger.level
  };
}

/**
 * Cambia el nivel de logging dinámicamente
 * 
 * @param newLevel - Nuevo nivel de logging
 * 
 * @example
 * ```typescript
 * setLogLevel('debug'); // Para desarrollo
 * setLogLevel('error'); // Para producción
 * ```
 */
export function setLogLevel(newLevel: 'error' | 'warn' | 'info' | 'debug'): void {
  if (currentLogger) {
    currentLogger.level = newLevel;
  }
} 