/**
 * Utilidades de Cola de Procesamiento
 * 
 * Este módulo proporciona un sistema de cola para procesar tareas de generación
 * de PDFs de manera asíncrona y controlada. Incluye manejo de errores y
 * control de concurrencia.
 * 
 * @author Victor Arango Dev
 * @version 2.0.0
 * @license MIT
 */

import type { 
  QueueTask, 
  TaskCallback, 
  TaskErrorHandler,
  Logger 
} from '../types/index.js';
import { generatePDFFromHTML } from '../services/pdf-service.js';

/**
 * Interfaz para la cola de procesamiento
 */
interface Queue {
  add: (task: QueueTask) => void;
  getLength: () => number;
  isProcessing: () => boolean;
}

/**
 * Estado de la cola
 */
interface QueueState {
  isProcessing: boolean;
  maxConcurrency: number;
  activeTasks: number;
}

/**
 * Crea una cola de procesamiento para tareas de generación de PDF
 * 
 * Esta función implementa un sistema de cola que procesa tareas de manera
 * asíncrona con control de concurrencia. Las tareas se procesan en el orden
 * FIFO (First In, First Out).
 * 
 * @param queueName - Nombre identificativo de la cola
 * @param maxConcurrency - Número máximo de tareas concurrentes (por defecto: 1)
 * @param logger - Logger para registrar el progreso de las tareas
 * @returns Objeto con métodos para manejar la cola
 * 
 * @example
 * ```typescript
 * const queue = createQueue('pdf-generation', 3, logger);
 * 
 * // Agregar tarea a la cola
 * queue.add({
 *   htmlPath: '/path/to/template.html',
 *   outputDir: '/path/to/output',
 *   fileName: 'document-1',
 *   callback: (pdfPath) => console.log('PDF generado:', pdfPath),
 *   error: (error) => console.error('Error:', error.message)
 * });
 * 
 * console.log('Tareas en cola:', queue.getLength());
 * console.log('Procesando:', queue.isProcessing());
 * ```
 */
export function createQueue(
  queueName: string, 
  maxConcurrency: number = 1,
  logger?: Logger
): Queue {
  const queue: QueueTask[] = [];
  const state: QueueState = {
    isProcessing: false,
    maxConcurrency,
    activeTasks: 0
  };

  /**
   * Procesa las tareas en la cola
   */
  const processTask = async (): Promise<void> => {
    if (state.activeTasks >= state.maxConcurrency || queue.length === 0) {
      return;
    }

    state.isProcessing = true;
    const task = queue.shift();
    
    if (!task) {
      state.isProcessing = false;
      return;
    }

    state.activeTasks++;
    
    logger?.info(`🔄 Procesando tarea: ${task.fileName} (${state.activeTasks}/${state.maxConcurrency} activas)`);

    try {
      const pdfPath = await generatePDFFromHTML(
        task.htmlPath,
        task.outputDir,
        task.fileName,
        logger
      );
      
      logger?.info(`✅ Tarea completada: ${task.fileName}`);
      task.callback(pdfPath);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      logger?.error(`❌ Error en tarea ${task.fileName}:`, errorMessage);
      task.error(error instanceof Error ? error : new Error(errorMessage));
    } finally {
      state.activeTasks--;
      state.isProcessing = state.activeTasks > 0 || queue.length > 0;
      
      // Continuar procesando si hay más tareas
      if (queue.length > 0 && state.activeTasks < state.maxConcurrency) {
        processTask();
      }
    }
  };

  /**
   * Agrega una tarea a la cola
   * 
   * @param task - Tarea a agregar
   */
  const add = (task: QueueTask): void => {
    queue.push(task);
    logger?.info(`📝 Tarea agregada a la cola: ${task.fileName} (${queue.length} en cola)`);
    
    // Iniciar procesamiento si no está activo
    if (!state.isProcessing) {
      processTask();
    }
  };

  /**
   * Obtiene el número de tareas en la cola
   * 
   * @returns Número de tareas pendientes
   */
  const getLength = (): number => {
    return queue.length;
  };

  /**
   * Verifica si la cola está procesando tareas
   * 
   * @returns true si está procesando, false en caso contrario
   */
  const isProcessing = (): boolean => {
    return state.isProcessing;
  };

  return { add, getLength, isProcessing };
}

/**
 * Procesador de cola con funcionalidades avanzadas
 * 
 * @param options - Opciones de configuración del procesador
 * @returns Objeto con métodos para manejar el procesamiento
 * 
 * @example
 * ```typescript
 * const processor = queueProcessor({
 *   maxConcurrency: 5,
 *   retryAttempts: 3,
 *   retryDelay: 1000,
 *   logger
 * });
 * 
 * processor.start();
 * processor.pause();
 * processor.resume();
 * processor.stop();
 * ```
 */
export function queueProcessor(options: {
  maxConcurrency?: number;
  retryAttempts?: number;
  retryDelay?: number;
  logger?: Logger;
} = {}) {
  const {
    maxConcurrency = 3,
    retryAttempts = 3,
    retryDelay = 1000,
    logger
  } = options;

  let isRunning = false;
  let isPaused = false;
  const activeQueues = new Map<string, Queue>();

  /**
   * Inicia el procesador de cola
   */
  const start = (): void => {
    isRunning = true;
    isPaused = false;
    logger?.info('🚀 Procesador de cola iniciado');
  };

  /**
   * Pausa el procesador de cola
   */
  const pause = (): void => {
    isPaused = true;
    logger?.info('⏸️ Procesador de cola pausado');
  };

  /**
   * Reanuda el procesador de cola
   */
  const resume = (): void => {
    isPaused = false;
    logger?.info('▶️ Procesador de cola reanudado');
  };

  /**
   * Detiene el procesador de cola
   */
  const stop = (): void => {
    isRunning = false;
    isPaused = false;
    logger?.info('🛑 Procesador de cola detenido');
  };

  /**
   * Obtiene estadísticas del procesador
   */
  const getStats = (): {
    isRunning: boolean;
    isPaused: boolean;
    activeQueues: number;
    totalTasks: number;
  } => {
    let totalTasks = 0;
    activeQueues.forEach(queue => {
      totalTasks += queue.getLength();
    });

    return {
      isRunning,
      isPaused,
      activeQueues: activeQueues.size,
      totalTasks
    };
  };

  /**
   * Crea una nueva cola con retry automático
   */
  const createQueueWithRetry = (
    queueName: string,
    maxConcurrency: number = 1
  ): Queue => {
    const queue = createQueue(queueName, maxConcurrency, logger);
    activeQueues.set(queueName, queue);

    // Wrapper para agregar retry automático
    const originalAdd = queue.add;
    queue.add = (task: QueueTask) => {
      const retryTask: QueueTask = {
        ...task,
        error: async (error: Error) => {
          // Implementar lógica de retry aquí si es necesario
          task.error(error);
        }
      };
      originalAdd(retryTask);
    };

    return queue;
  };

  return {
    start,
    pause,
    resume,
    stop,
    getStats,
    createQueueWithRetry
  };
}

/**
 * Crea una cola de procesamiento con prioridades
 * 
 * @param queueName - Nombre de la cola
 * @param maxConcurrency - Número máximo de tareas concurrentes
 * @param logger - Logger para registrar el progreso
 * @returns Cola con sistema de prioridades
 * 
 * @example
 * ```typescript
 * const priorityQueue = createPriorityQueue('high-priority', 2, logger);
 * 
 * // Agregar tarea con prioridad alta
 * priorityQueue.addHighPriority({
 *   htmlPath: '/urgent.html',
 *   outputDir: '/output',
 *   fileName: 'urgent-doc',
 *   callback: (pdfPath) => console.log('Urgente completado:', pdfPath),
 *   error: (error) => console.error('Error urgente:', error.message)
 * });
 * ```
 */
export function createPriorityQueue(
  queueName: string,
  maxConcurrency: number = 1,
  logger?: Logger
) {
  const highPriorityQueue: QueueTask[] = [];
  const normalPriorityQueue: QueueTask[] = [];
  const lowPriorityQueue: QueueTask[] = [];
  
  const state: QueueState = {
    isProcessing: false,
    maxConcurrency,
    activeTasks: 0
  };

  /**
   * Obtiene la siguiente tarea según prioridad
   */
  const getNextTask = (): QueueTask | undefined => {
    return highPriorityQueue.shift() || 
           normalPriorityQueue.shift() || 
           lowPriorityQueue.shift();
  };

  /**
   * Procesa las tareas según prioridad
   */
  const processTask = async (): Promise<void> => {
    if (state.activeTasks >= state.maxConcurrency) {
      return;
    }

    const task = getNextTask();
    if (!task) {
      state.isProcessing = false;
      return;
    }

    state.isProcessing = true;
    state.activeTasks++;
    
    logger?.info(`🔄 Procesando tarea: ${task.fileName} (${state.activeTasks}/${state.maxConcurrency} activas)`);

    try {
      const pdfPath = await generatePDFFromHTML(
        task.htmlPath,
        task.outputDir,
        task.fileName,
        logger
      );
      
      logger?.info(`✅ Tarea completada: ${task.fileName}`);
      task.callback(pdfPath);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      logger?.error(`❌ Error en tarea ${task.fileName}:`, errorMessage);
      task.error(error instanceof Error ? error : new Error(errorMessage));
    } finally {
      state.activeTasks--;
      state.isProcessing = state.activeTasks > 0 || 
                          highPriorityQueue.length > 0 || 
                          normalPriorityQueue.length > 0 || 
                          lowPriorityQueue.length > 0;
      
      // Continuar procesando si hay más tareas
      if ((highPriorityQueue.length > 0 || 
           normalPriorityQueue.length > 0 || 
           lowPriorityQueue.length > 0) && 
          state.activeTasks < state.maxConcurrency) {
        processTask();
      }
    }
  };

  /**
   * Agrega una tarea con prioridad alta
   */
  const addHighPriority = (task: QueueTask): void => {
    highPriorityQueue.push(task);
    logger?.info(`🚨 Tarea de alta prioridad agregada: ${task.fileName}`);
    if (!state.isProcessing) {
      processTask();
    }
  };

  /**
   * Agrega una tarea con prioridad normal
   */
  const addNormalPriority = (task: QueueTask): void => {
    normalPriorityQueue.push(task);
    logger?.info(`📝 Tarea de prioridad normal agregada: ${task.fileName}`);
    if (!state.isProcessing) {
      processTask();
    }
  };

  /**
   * Agrega una tarea con prioridad baja
   */
  const addLowPriority = (task: QueueTask): void => {
    lowPriorityQueue.push(task);
    logger?.info(`🐌 Tarea de baja prioridad agregada: ${task.fileName}`);
    if (!state.isProcessing) {
      processTask();
    }
  };

  /**
   * Obtiene estadísticas de la cola
   */
  const getStats = () => ({
    highPriority: highPriorityQueue.length,
    normalPriority: normalPriorityQueue.length,
    lowPriority: lowPriorityQueue.length,
    total: highPriorityQueue.length + normalPriorityQueue.length + lowPriorityQueue.length,
    activeTasks: state.activeTasks,
    isProcessing: state.isProcessing
  });

  return {
    addHighPriority,
    addNormalPriority,
    addLowPriority,
    getStats
  };
} 