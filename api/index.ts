#!/usr/bin/env node

/**
 * KitPDF Creator - Configurador de PDF Generator
 * 
 * Este es el punto de entrada principal de la aplicación CLI que permite
 * configurar y generar PDFs en modo batch o ondemand.
 * 
 * @author Victor Arango Dev
 * @version 2.0.0
 * @license MIT
 */

import fs from 'fs-extra';
import path from 'path';
import inquirer from 'inquirer';
import chalk from 'chalk';
import type { OperationMode } from './types/index.js';

/**
 * Interfaz para las respuestas del usuario
 */
interface UserAnswers {
  mode: OperationMode;
}

/**
 * Interfaz para la configuración del proyecto
 */
interface ProjectConfig {
  scripts?: Record<string, string>;
  [key: string]: any;
}

/**
 * Muestra el banner de bienvenida de la aplicación
 */
function showWelcomeBanner(): void {
  console.log(chalk.cyan('\nConfigurador de PDF Generator\n'));
}

/**
 * Solicita al usuario que seleccione el modo de operación
 * @returns Promise con la respuesta del usuario
 */
async function promptForOperationMode(): Promise<UserAnswers> {
  return inquirer.prompt<UserAnswers>([
    {
      type: 'list',
      name: 'mode',
      message: 'Selecciona el modo de operación:',
      choices: ['batch', 'ondeman'],
      default: 'ondeman'
    }
  ]);
}

/**
 * Copia los archivos de la API y Dockerfile al proyecto
 * @param projectRoot - Ruta raíz del proyecto
 * @param __dirname - Directorio actual del script
 */
async function copyAPIFiles(projectRoot: string, baseDir: string): Promise<void> {
  try {
    // Copiar API desde ondeman
    await fs.copy(
      path.join(baseDir, 'templates/ondeman/api'), 
      path.join(projectRoot, 'api')
    );
    
    // Intentar copiar Dockerfile si existe
    const dockerfilePath = path.join(baseDir, 'templates/Dockerfile');
    if (await fs.pathExists(dockerfilePath)) {
      await fs.copy(dockerfilePath, path.join(projectRoot, 'Dockerfile'));
    }
  } catch (error) {
    console.error(chalk.red('❌ Error al copiar archivos de API:'), error);
    throw error;
  }
}

/**
 * Copia las plantillas según el modo seleccionado
 * @param projectRoot - Ruta raíz del proyecto
 * @param __dirname - Directorio actual del script
 * @param mode - Modo de operación seleccionado
 */
async function copyTemplates(projectRoot: string, __dirname: string, mode: OperationMode): Promise<void> {
  try {
    const templatePath = path.join(__dirname, 'templates', mode);
    await fs.copy(templatePath, path.join(projectRoot, 'template'));
  } catch (error) {
    console.error(chalk.red('❌ Error al copiar plantillas:'), error);
    throw error;
  }
}

/**
 * Actualiza el package.json del proyecto con el script del servidor
 * @param projectRoot - Ruta raíz del proyecto
 */
async function updatePackageJson(projectRoot: string): Promise<void> {
  const packagePath = path.join(projectRoot, 'package.json');
  
  try {
    if (await fs.pathExists(packagePath)) {
      const packageContent = await fs.readFile(packagePath, 'utf-8');
      const pkg: ProjectConfig = JSON.parse(packageContent);
      
      // Inicializar scripts si no existe
      if (!pkg.scripts) {
        pkg.scripts = {};
      }
      
      // Agregar script del servidor
      pkg.scripts.server = "node api/cli-generator.ts";
      
      // Escribir el archivo actualizado
      await fs.writeFile(packagePath, JSON.stringify(pkg, null, 2));
      console.log(chalk.green('✅ package.json actualizado correctamente'));
    } else {
      console.warn(chalk.yellow('⚠️  No se encontró package.json en el proyecto'));
    }
  } catch (error) {
    console.error(chalk.red('❌ Error al actualizar package.json:'), error);
    throw error;
  }
}

/**
 * Muestra las instrucciones finales al usuario
 */
function showFinalInstructions(): void {
  console.log(chalk.green('\n✅ Configuración completada!'));
}

/**
 * Función principal que ejecuta todo el proceso de configuración
 */
async function main(): Promise<void> {
  try {
    showWelcomeBanner();
    
    // Obtener el modo de operación del usuario
    const answers = await promptForOperationMode();
    const projectRoot = process.cwd();
    
    console.log(chalk.blue('🔄 Iniciando configuración...'));
    
    // Copiar archivos de API y Dockerfile
    await copyAPIFiles(projectRoot, path.resolve(__dirname, '..'));
    
    // Copiar plantillas según el modo
    await copyTemplates(projectRoot, path.resolve(__dirname, '..'), answers.mode);
    
    // Actualizar package.json
    await updatePackageJson(projectRoot);
    
    // Mostrar instrucciones finales
    showFinalInstructions();
    
  } catch (error) {
    console.error(chalk.red('❌ Error durante la configuración:'), error);
    process.exit(1);
  }
}

// Ejecutar la función principal
main().catch((error) => {
  console.error(chalk.red('❌ Error fatal:'), error);
  process.exit(1);
}); 