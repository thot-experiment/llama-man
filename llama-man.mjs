#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import ini from 'ini';
import { generateServerScript, writeServerScript } from './components/mk-start-server.mjs';
import { generateDirectBats, writeDirectBats } from './components/mk-direct-bats.mjs';
import { generateRoutedBats, writeRoutedBats } from './components/mk-routed-bats.mjs';
import { generateOpencode, writeOpencode } from './components/mk-opencode.mjs';

// Read the configuration file relative to this script's location
const configPath = path.join(process.cwd(), 'llama-man.ini');
let configContent = '';
try {
  configContent = fs.readFileSync(configPath, 'utf8');
} catch (error) {
  console.error('Error reading llama-man.ini:', error.message);
  process.exit(1);
}

// Parse configuration using proper INI parser
const config = ini.parse(configContent);

// Generate and write the server script for scripts folder
try {
  const generatedContent = generateServerScript(config);
  writeServerScript(generatedContent, './scripts/start-server.bat');
} catch (error) {
  console.error('Error generating server script:', error.message);
  process.exit(1);
}

// Read models.ini and generate direct batch scripts
const modelsIniPath = path.join(process.cwd(), 'models.ini');
let modelsIniContent = '';
try {
  modelsIniContent = fs.readFileSync(modelsIniPath, 'utf-8');
} catch (error) {
  console.error('Error reading models.ini:', error.message);
  process.exit(1);
}

const modelsConfig = ini.parse(modelsIniContent);

try {
  const launcherConfig = {
    port: config.server?.port || '8080',
    host: config.server?.host || '0.0.0.0'
  };
  const enginesConfig = {
    path: config.engines?.path || './engines/',
    default: config.engines?.default || 'default'
  };
  const results = generateDirectBats(modelsIniContent, launcherConfig, enginesConfig);
  writeDirectBats(results);
} catch (error) {
  console.error('Error generating direct batch scripts:', error.message);
  process.exit(1);
}

// Generate routed batch scripts
try {
  const routedResults = generateRoutedBats(modelsIniContent);
  writeRoutedBats(routedResults);
} catch (error) {
  console.error('Error generating routed batch scripts:', error.message);
  process.exit(1);
}

// Generate opencode config
try {
  const host = config.server?.host || '127.0.0.1';
  const port = config.server?.port || '8080';
  const opencodeConfig = {
    providerName: config.opencode?.providerName || 'llama.cpp',
    npm: config.opencode?.npm || '@ai-sdk/openai-compatible',
    providerLabel: config.opencode?.providerLabel || 'llama-server (local)',
    baseURL: `http://${host}:${port}/v1`,
  };
  const jsonContent = generateOpencode(opencodeConfig, modelsIniContent);
  writeOpencode(jsonContent);
} catch (error) {
  console.error('Error generating opencode config:', error.message);
  process.exit(1);
}
