#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

/**
 * Generate start-server.bat content based on parsed INI configuration
 * @param {Object} config - Parsed INI configuration object
 * @returns {string} Generated batch file content
 */
export function generateServerScript(config) {
  // Default values
  const defaults = {
    host: '127.0.0.1',
    port: '8080',
    llama_server_path: './engines/default/llama-server.exe',
    preset_ini: './models.ini',
    run_ini: './tmp/run_models.ini'
  };

  // Merge with defaults
  const finalConfig = {
    host: config.server?.host || defaults.host,
    port: config.server?.port || defaults.port,
    llama_server_path: (config.engines?.path || './engines/') + (config.engines?.default || 'default') || defaults.llama_server_path,
    preset_ini: config.server?.preset_ini || defaults.preset_ini,
    run_ini: config.server?.run_ini || defaults.run_ini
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
