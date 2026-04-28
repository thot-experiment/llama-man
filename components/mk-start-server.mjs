#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

/**
 * Generate start-server.bat content based on parsed INI configuration
 * @param {Object} config - Parsed INI configuration object
 * @returns {string} Generated batch file content
 */
export function generateServerScript(config) {
  // Validate required configuration values
  if (!config.server || !config.server.host || !config.server.port) {
    throw new Error('Missing required server configuration: host or port');
  }
  
  if (!config.engines || !config.engines.path || !config.engines.default) {
    throw new Error('Missing required engines configuration: path or default');
  }

  // Build the final configuration from INI values - adjust paths for generated script location
  const finalConfig = {
    host: config.server.host,
    port: config.server.port,
    llama_server_path: path.join('..', config.engines.path, config.engines.default, 'llama-server.exe'),
    preset_ini: path.join('../', config.server.preset_ini || 'models.ini'),
    run_ini: path.join('../', config.server.run_ini || 'tmp/run_models.ini')
  };

  // Template function that creates a JavaScript template string and evaluates it
  const generateTemplate = (config) => {
    // This is the actual template as it would be written in JavaScript with backticks
    const template = `@echo off
setlocal
title llama-server

set "TARGET_MODEL=%~1"
set "PRESET_INI=${config.preset_ini}"
set "BASE_INI=${config.preset_ini}"
set "RUN_INI=${config.run_ini}"

if not "%TARGET_MODEL%"=="" (
    powershell -NoProfile -Command "$sec = '[%TARGET_MODEL%]'; $esc = [regex]::Escape($sec); $txt = [IO.File]::ReadAllText('%BASE_INI%'); $txt = $txt -replace $esc, \"$sec\`r\`nload-on-startup = true\"; [IO.File]::WriteAllText('%RUN_INI%', $txt)"
    set "PRESET_INI=%RUN_INI%"
)
@echo on
echo %PRESET_INI%
set "LLAMA_SERVER_PATH=${config.llama_server_path}"

"%LLAMA_SERVER_PATH%" --models-preset "%PRESET_INI%" --metrics --models-max 1 --mmap --mlock -dio --webui-mcp-proxy --tools all --port ${config.port} --host ${config.host}
`;

    // Return the template as a string that can be used directly
    return template;
  };

  // Generate content using the template
  const generatedContent = generateTemplate(finalConfig);
  return generatedContent;
}

/**
 * Write the server script to disk
 * @param {string} content - Generated script content
 * @param {string} outputPath - Path where script should be written
 */
export function writeServerScript(content, outputPath) {
  fs.writeFileSync(outputPath, content);
  console.log(`Generated ${outputPath} based on configuration`);
}
