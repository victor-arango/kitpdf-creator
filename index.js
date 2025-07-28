#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const inquirer = require('inquirer');
const chalk = require('chalk');

console.log(chalk.cyan('\nConfigurador de PDF Generator\n'));

// 1. Preguntar por el modo de operación
inquirer.prompt([
  {
    type: 'list',
    name: 'mode',
    message: 'Selecciona el modo de operación:',
    choices: ['batch', 'ondemand'],
    default: 'ondemand'
  }
]).then(async answers => {
  const projectRoot = process.cwd();
  
  // 2. Copiar API y Dockerfile
  await fs.copy(path.join(__dirname, 'templates/api'), path.join(projectRoot, 'api'));
  await fs.copy(
    path.join(__dirname, 'templates/Dockerfile'),
    path.join(projectRoot, 'Dockerfile')
  );

  // 3. Copiar configuración según modo
  const templatePath = path.join(__dirname, 'templates', answers.mode);
  await fs.copy(templatePath, path.join(projectRoot, 'template'));

  // 4. Actualizar package.json
  const packagePath = path.join(projectRoot, 'package.json');
  
  if (fs.existsSync(packagePath)) {
    const pkg = require(packagePath);
    
    if (!pkg.scripts) pkg.scripts = {};
    pkg.scripts.server = "node api/cli-generator.js";
    
    fs.writeFileSync(
      packagePath,
      JSON.stringify(pkg, null, 2)
    );
  } else {
    console.warn(chalk.yellow('⚠️  No se encontró package.json en el proyecto'));
  }

  // 5. Mensaje final
  console.log(chalk.green('\n✅ Configuración completada!'));
  console.log(chalk.bold('\nPasos siguientes:'));
  console.log('1. Ejecutar el servidor:', chalk.cyan('npm run server'));
  console.log('2. Personalizar plantillas en:', chalk.cyan('/template'));
  console.log('3. Revisar configuración Docker:', chalk.cyan('Dockerfile\n'));
});