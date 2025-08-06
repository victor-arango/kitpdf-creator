/**
 * Utilidades de Validación
 * 
 * Este módulo proporciona funciones de validación robustas para los datos
 * de facturación utilizando Zod. Incluye esquemas de validación completos
 * y funciones de validación con manejo de errores detallado.
 * 
 * @author Victor Arango Dev
 * @version 2.0.0
 * @license MIT
 */

import { z } from 'zod';
import type { 
  ValidationResult, 
  InvoiceData
} from '../../types/index.jsindex.js';

// Importar los esquemas directamente
import {
  ChannelDetallesDescuentoSchema,
  ChannelNotasServicesSPDSchema,
  SubscriberConsumptionSchema,
  ChannelGraficaConsumoSchema,
  ChannelServicesSPDSchema,
  ChannelNotasNivelPrincipalSchema,
  DocumentSchema,
  JsonSchema
} from '../../types/index.jsindex.js';

// Re-exportar los esquemas
export {
  ChannelDetallesDescuentoSchema,
  ChannelNotasServicesSPDSchema,
  SubscriberConsumptionSchema,
  ChannelGraficaConsumoSchema,
  ChannelServicesSPDSchema,
  ChannelNotasNivelPrincipalSchema,
  DocumentSchema,
  JsonSchema
};

/**
 * Valida un objeto JSON contra el esquema de facturación
 * 
 * Esta función es el punto principal de validación para los datos de facturación.
 * Utiliza Zod para validar la estructura y tipos de los datos, proporcionando
 * errores detallados en caso de validación fallida.
 * 
 * @param jsonData - Datos JSON a validar
 * @returns Resultado de la validación con datos validados o errores
 * 
 * @example
 * ```typescript
 * const result = validateJson(invoiceData);
 * 
 * if (result.success) {
 *   console.log('Datos válidos:', result.data);
 * } else {
 *   console.error('Errores de validación:', result.errors);
 * }
 * ```
 * 
 * @example
 * ```typescript
 * // Validación con manejo de errores específicos
 * const validation = validateJson(data);
 * 
 * if (!validation.success) {
 *   validation.errors?.forEach(error => {
 *     console.error(`Campo ${error.path.join('.')}: ${error.message}`);
 *   });
 * }
 * ```
 */
export function validateJson(jsonData: unknown): ValidationResult {
  try {
    const result = JsonSchema.parse(jsonData);
    return {
      success: true,
      data: result,
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: null,
        errors: error,
      };
    }
    throw error;
  }
}

/**
 * Valida un documento individual
 * 
 * @param document - Documento a validar
 * @returns Resultado de la validación del documento
 * 
 * @example
 * ```typescript
 * const docValidation = validateDocument(singleDocument);
 * if (docValidation.success) {
 *   console.log('Documento válido');
 * }
 * ```
 */
export function validateDocument(document: unknown): ValidationResult {
  try {
    const result = DocumentSchema.parse(document);
    return {
      success: true,
      data: { Documents: [result] },
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: null,
        errors: error,
      };
    }
    throw error;
  }
}

/**
 * Valida servicios SPD del canal
 * 
 * @param services - Servicios SPD a validar
 * @returns Resultado de la validación
 * 
 * @example
 * ```typescript
 * const servicesValidation = validateChannelServicesSPD(channelServices);
 * if (servicesValidation.success) {
 *   console.log('Servicios válidos');
 * }
 * ```
 */
export function validateChannelServicesSPD(services: unknown): { success: boolean; data: any; errors: z.ZodError | null } {
  try {
    const result = z.array(ChannelServicesSPDSchema).parse(services);
    return {
      success: true,
      data: result,
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: null,
        errors: error,
      };
    }
    throw error;
  }
}

/**
 * Valida notas de nivel principal
 * 
 * @param notes - Notas a validar
 * @returns Resultado de la validación
 * 
 * @example
 * ```typescript
 * const notesValidation = validateChannelNotasNivelPrincipal(notes);
 * if (notesValidation.success) {
 *   console.log('Notas válidas');
 * }
 * ```
 */
export function validateChannelNotasNivelPrincipal(notes: unknown): { success: boolean; data: any; errors: z.ZodError | null } {
  try {
    const result = z.array(ChannelNotasNivelPrincipalSchema).parse(notes);
    return {
      success: true,
      data: result,
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: null,
        errors: error,
      };
    }
    throw error;
  }
}

/**
 * Valida detalles de descuento del canal
 * 
 * @param discounts - Descuentos a validar
 * @returns Resultado de la validación
 * 
 * @example
 * ```typescript
 * const discountValidation = validateChannelDetallesDescuento(discounts);
 * if (discountValidation.success) {
 *   console.log('Descuentos válidos');
 * }
 * ```
 */
export function validateChannelDetallesDescuento(discounts: unknown): { success: boolean; data: any; errors: z.ZodError | null } {
  try {
    const result = z.array(ChannelDetallesDescuentoSchema).parse(discounts);
    return {
      success: true,
      data: result,
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: null,
        errors: error,
      };
    }
    throw error;
  }
}

/**
 * Valida gráfica de consumo del canal
 * 
 * @param consumption - Datos de consumo a validar
 * @returns Resultado de la validación
 * 
 * @example
 * ```typescript
 * const consumptionValidation = validateChannelGraficaConsumo(consumption);
 * if (consumptionValidation.success) {
 *   console.log('Datos de consumo válidos');
 * }
 * ```
 */
export function validateChannelGraficaConsumo(consumption: unknown): { success: boolean; data: any; errors: z.ZodError | null } {
  try {
    const result = z.array(ChannelGraficaConsumoSchema).parse(consumption);
    return {
      success: true,
      data: result,
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: null,
        errors: error,
      };
    }
    throw error;
  }
}

/**
 * Valida notas de servicios SPD
 * 
 * @param notes - Notas de servicios a validar
 * @returns Resultado de la validación
 * 
 * @example
 * ```typescript
 * const serviceNotesValidation = validateChannelNotasServicesSPD(serviceNotes);
 * if (serviceNotesValidation.success) {
 *   console.log('Notas de servicios válidas');
 * }
 * ```
 */
export function validateChannelNotasServicesSPD(notes: unknown): { success: boolean; data: any; errors: z.ZodError | null } {
  try {
    const result = z.array(ChannelNotasServicesSPDSchema).parse(notes);
    return {
      success: true,
      data: result,
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: null,
        errors: error,
      };
    }
    throw error;
  }
}

/**
 * Valida consumo del suscriptor
 * 
 * @param consumption - Consumo del suscriptor a validar
 * @returns Resultado de la validación
 * 
 * @example
 * ```typescript
 * const subscriberValidation = validateSubscriberConsumption(subscriberData);
 * if (subscriberValidation.success) {
 *   console.log('Datos del suscriptor válidos');
 * }
 * ```
 */
export function validateSubscriberConsumption(consumption: unknown): { success: boolean; data: any; errors: z.ZodError | null } {
  try {
    const result = z.array(SubscriberConsumptionSchema).parse(consumption);
    return {
      success: true,
      data: result,
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: null,
        errors: error,
      };
    }
    throw error;
  }
}

/**
 * Formatea los errores de validación de Zod en un formato legible
 * 
 * @param zodError - Error de Zod
 * @returns Array de mensajes de error formateados
 * 
 * @example
 * ```typescript
 * const result = validateJson(data);
 * if (!result.success && result.errors) {
 *   const formattedErrors = formatValidationErrors(result.errors);
 *   formattedErrors.forEach(error => console.error(error));
 * }
 * ```
 */
export function formatValidationErrors(zodError: z.ZodError): string[] {
  return (zodError as any).errors.map((error: any) => {
    const path = error.path.join('.');
    return `Campo "${path}": ${error.message}`;
  });
}

/**
 * Valida campos requeridos en un documento
 * 
 * @param document - Documento a validar
 * @param requiredFields - Array de campos requeridos
 * @returns true si todos los campos requeridos están presentes
 * 
 * @example
 * ```typescript
 * const hasRequiredFields = validateRequiredFields(document, [
 *   'IdUnico', 'Nombre', 'Direccion'
 * ]);
 * 
 * if (!hasRequiredFields) {
 *   console.error('Faltan campos requeridos');
 * }
 * ```
 */
export function validateRequiredFields(
  document: Record<string, any>, 
  requiredFields: string[]
): boolean {
  return requiredFields.every(field => {
    const value = document[field];
    return value !== undefined && value !== null && value !== '';
  });
}

/**
 * Sanitiza los datos de entrada eliminando campos vacíos o nulos
 * 
 * @param data - Datos a sanitizar
 * @returns Datos sanitizados
 * 
 * @example
 * ```typescript
 * const cleanData = sanitizeData(rawData);
 * const validation = validateJson(cleanData);
 * ```
 */
export function sanitizeData(data: Record<string, any>): Record<string, any> {
  const sanitized: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(data)) {
    if (value !== null && value !== undefined && value !== '') {
      if (typeof value === 'object' && !Array.isArray(value)) {
        sanitized[key] = sanitizeData(value);
      } else {
        sanitized[key] = value;
      }
    }
  }
  
  return sanitized;
} 