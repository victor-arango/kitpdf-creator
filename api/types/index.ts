/**
 * Tipos principales para el KitPDF Creator
 * @author Victor Arango Dev
 */

import { z } from 'zod';

// ============================================================================
// TIPOS DE CONFIGURACIÓN
// ============================================================================

/**
 * Modos de operación disponibles
 */
export type OperationMode = 'batch' | 'ondeman';

/**
 * Configuración de la aplicación CLI
 */
export interface CLIConfig {
  mode: OperationMode;
  inputPath?: string;
  outputDir?: string;
  logFile?: string;
}

/**
 * Configuración del logger
 */
export interface LoggerConfig {
  logDirectory: string;
  logFileName?: string;
  level?: 'error' | 'warn' | 'info' | 'debug';
}

// ============================================================================
// TIPOS DE VALIDACIÓN (Zod Schemas)
// ============================================================================

/**
 * Esquema para detalles de descuento del canal
 */
export const ChannelDetallesDescuentoSchema = z.object({
  ConceptoDetalleDescuento: z.string().optional(),
  ValorDetalleDescuento: z.string().optional(),
}).optional();

/**
 * Esquema para notas de servicios SPD
 */
export const ChannelNotasServicesSPDSchema = z.object({
  DescripcionNotaServices: z.string(),
  ValorNotaServices: z.string(),
});

/**
 * Esquema para consumo del suscriptor
 */
export const SubscriberConsumptionSchema = z.object({
  DescripcionNotaServices_SubscriberConsumption: z.string(),
  ValorNotaServices_SubscriberConsumption: z.string(),
});

/**
 * Esquema para gráfica de consumo del canal
 */
export const ChannelGraficaConsumoSchema = z.object({
  TotalInvoicedQuantity_Consummonth: z.string(),
  UnitCode_TotalInvoicedQuantity_Consummonth: z.string(),
  StartDate_Consummonth: z.string().optional(),
  EndDate_Consummonth: z.string(),
  PeriodPayableAmount_Consummonth: z.string(),
});

/**
 * Esquema para servicios SPD del canal
 */
export const ChannelServicesSPDSchema = z.object({
  Producto: z.string().optional(),
  ValorProducto: z.string().optional(),
  conceptoDetalle: z.string(),
  NumeroMedidor: z.string(),
  ConsumoPromedio: z.string(),
  Category_ServiceSPD: z.string(),
  Estrato_ServiceSPD: z.string(),
  valorUnidadConsumo: z.string(),
  CostoUnidadConsumo: z.string(),
  TotalValorConsumo: z.string(),
  TotalValorTablaConceptos: z.string(),
  ChannelDetallesDescuento: z.array(ChannelDetallesDescuentoSchema),
  ChannelNotasServicesSPD: z.array(ChannelNotasServicesSPDSchema),
  ChannelNotasServicesSPD_SubscriberConsumption: z.array(SubscriberConsumptionSchema),
  ChannelGraficaConsumo: z.array(ChannelGraficaConsumoSchema),
});

/**
 * Esquema para notas de nivel principal
 */
export const ChannelNotasNivelPrincipalSchema = z.object({
  DescripcionNota: z.string(),
  ValorNota: z.string(),
});

/**
 * Esquema principal para cada documento
 */
export const DocumentSchema = z.object({
  IdUnico: z.string().optional(),
  Canal_Datos: z.string().optional(),
  Ordenamiento: z.string().optional(),
  Agrupamiento: z.string().optional(),
  Nombre: z.string().optional(),
  Direccion: z.string().optional(),
  Ciudad: z.string().optional(),
  Departamento: z.string().optional(),
  Barrio: z.string().optional(),
  Nit: z.string().optional(),
  Factura: z.string().optional(),
  FechaProceso: z.string().optional(),
  UCID: z.string().optional(),
  Producto: z.string().optional(),
  Segmento: z.string().optional(),
  IdProceso: z.string().optional(),
  Archivo: z.string().optional(),
  Cufe: z.string().optional(),
  QR: z.string().optional(),
  statusCode: z.string().optional(),
  statusMessage: z.string().optional(),
  statusDescription: z.string().optional(),
  Date: z.string().optional(),
  validationDate: z.string().optional(),
  validationTime: z.string().optional(),
  uuidReference: z.string().optional(),
  udid: z.string().optional(),
  Paquete: z.string().optional(),
  PaqueteSheet: z.string().optional(),
  Ciclo: z.string().optional(),
  ChannelServicesSPD: z.array(ChannelServicesSPDSchema).optional(),
  ChannelNotasNivelPrincipal: z.array(ChannelNotasNivelPrincipalSchema).optional(),
  Referente: z.string().optional(),
  NumeroDocumentoDIAN: z.string().optional(),
  IssueDate: z.string().optional(),
  IssueTime: z.string().optional(),
  TipoDocumento: z.string().optional(),
  Qr: z.string().optional(),
  FechaGeneracion: z.string().optional(),
  NombreUsuario: z.string().optional(),
  NitUsuario: z.string().optional(),
  NitEmisor: z.string().optional(),
  RazonSocialEmisor: z.string().optional(),
  NumeroCompleto: z.string().optional(),
  NombreComercialEmisor: z.string().optional(),
  trackId: z.string().optional(),
  NombreArchivo: z.string().optional(),
  Cedula: z.string().optional(),
  ciudad_Departamento: z.string().optional(),
  Direccion_RepGrafica: z.string().optional(),
  Clase: z.string().optional(),
  Clase_Estrato: z.string().optional(),
  Telefono: z.string().optional(),
  fechaCorte: z.string().optional(),
  mesCorte: z.string().optional(),
  mesFactura: z.string().optional(),
  anioFactura: z.string().optional(),
  mesanioFactura: z.string().optional(),
  mesanioFactura_NomPE: z.string().optional(),
  TipoEnvio: z.string().optional(),
  ReferenciaPago: z.string().optional(),
  DocumentoRelacionado: z.string().optional(),
  Opcional1: z.string().optional(),
  Opcional2: z.string().optional(),
  Opcional3: z.string().optional(),
  Correria: z.string().optional(),
  FechaVencimiento: z.string().optional(),
  FechaInsercion: z.string().optional(),
  Glacier: z.string().optional(),
  ArchivedId: z.string().optional(),
  IdentificadorUnico_PE: z.string().optional(),
  hideDocument: z.string().optional(),
  detalleProducto: z.string().optional(),
  Email: z.string().optional(),
  EmailFE: z.string().optional(),
  Contrato: z.string().optional(),
  CuponPago: z.string().optional(),
  TotalPagar: z.string().optional(),
  Channel: z.string().optional(),
  ChannelEN: z.string().optional(),
  PlantillaEmail: z.string().optional(),
  PrefijoNombrePDF: z.string().optional(),
  NitEmisorPadded: z.string().optional(),
  CodigoProveedorTecnologico: z.string().optional(),
  AnioNombrePDF: z.string().optional(),
  ConsecutivoDocumentoNombrePDF: z.string().optional(),
  NombrePDF: z.string().optional(),
  NombrePDFPE: z.string().optional(),
  NombrePDFSinExtension: z.string().optional(),
  RutaPDF: z.string().optional(),
});

/**
 * Esquema para el objeto JSON completo
 */
export const JsonSchema = z.object({
  Documents: z.array(DocumentSchema),
});

// ============================================================================
// TIPOS INFERIDOS DE LOS SCHEMAS
// ============================================================================

/**
 * Tipo para detalles de descuento del canal
 */
export type ChannelDetallesDescuento = z.infer<typeof ChannelDetallesDescuentoSchema>;

/**
 * Tipo para notas de servicios SPD
 */
export type ChannelNotasServicesSPD = z.infer<typeof ChannelNotasServicesSPDSchema>;

/**
 * Tipo para consumo del suscriptor
 */
export type SubscriberConsumption = z.infer<typeof SubscriberConsumptionSchema>;

/**
 * Tipo para gráfica de consumo del canal
 */
export type ChannelGraficaConsumo = z.infer<typeof ChannelGraficaConsumoSchema>;

/**
 * Tipo para servicios SPD del canal
 */
export type ChannelServicesSPD = z.infer<typeof ChannelServicesSPDSchema>;

/**
 * Tipo para notas de nivel principal
 */
export type ChannelNotasNivelPrincipal = z.infer<typeof ChannelNotasNivelPrincipalSchema>;

/**
 * Tipo para un documento individual
 */
export type Document = z.infer<typeof DocumentSchema>;

/**
 * Tipo para el objeto JSON completo
 */
export type InvoiceData = z.infer<typeof JsonSchema>;

// ============================================================================
// TIPOS DE SERVICIOS
// ============================================================================

/**
 * Configuración para la generación de PDF
 */
export interface PDFGenerationConfig {
  htmlPath: string;
  outputDir: string;
  fileName: string;
  width?: string;
  height?: string;
  printBackground?: boolean;
}

/**
 * Opciones de lanzamiento del navegador
 */
export interface BrowserLaunchOptions {
  headless: 'new' | boolean;
  args: string[];
  executablePath?: string;
}

/**
 * Configuración de la página PDF
 */
export interface PDFPageOptions {
  path: string;
  width: string;
  height: string;
  printBackground: boolean;
}

// ============================================================================
// TIPOS DE UTILIDADES
// ============================================================================

/**
 * Función de callback para tareas de la cola
 */
export type TaskCallback = (pdfPath: string) => void;

/**
 * Función de manejo de errores para tareas de la cola
 */
export type TaskErrorHandler = (error: Error) => void;

/**
 * Tarea en la cola de procesamiento
 */
export interface QueueTask {
  htmlPath: string;
  outputDir: string;
  fileName: string;
  callback: TaskCallback;
  error: TaskErrorHandler;
}

/**
 * Resultado de validación
 */
export interface ValidationResult {
  success: boolean;
  data: InvoiceData | null;
  errors: z.ZodError | null;
}

// ============================================================================
// TIPOS DE LOGGER
// ============================================================================

/**
 * Interfaz del logger
 */
export interface Logger {
  info(message: string, ...meta: any[]): void;
  error(message: string, ...meta: any[]): void;
  warn(message: string, ...meta: any[]): void;
  debug(message: string, ...meta: any[]): void;
}

/**
 * Función de logging
 */
export type LogFunction = (...args: any[]) => void; 