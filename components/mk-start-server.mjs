#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

export const generateServerScript = (config, templatePath = 'components/start-server.bat.jsts') => {
  if (!config.server?.host || !config.server?.port) throw new Error('Missing server host/port');
  if (!config.engines?.path || !config.engines?.default) throw new Error('Missing engines path/default');

  const finalConfig = {
    host: config.server.host,
    port: config.server.port,
    llamaServerPath: path.join('.', config.engines.path, config.engines.default, 'llama-server.exe'),
    presetIni: path.join('./', config.server.preset_ini || 'models.ini'),
    baseIni: path.join('./', config.server.preset_ini || 'models.ini'),
    runIni: path.join('./', config.server.run_ini || 'tmp/run_models.ini')
  };

  // 1. Load the raw jsts template
  // 2. Escape \, `, and $ to prevent JS from evaluating powershell literals
  // 3. Map {{key}} to ${config.key} for JS template interpolation
  const templateStr = fs.readFileSync(templatePath, 'utf8')
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$/g, '\\$')
    .replace(/\{\{\s*(\w+)\s*\}\}/g, '${config.$1}');

  // Evaluate as a native JS template string
  return new Function('config', `return \`${templateStr}\`;`)(finalConfig);
};

export const writeServerScript = (content, outputPath) => {
  fs.writeFileSync(outputPath, content);
  console.log(`Generated ${outputPath}`);
};
