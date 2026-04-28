#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import ini from 'ini';
import { generateServerScript, writeServerScript } from './components/mk-start-server.mjs';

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
  
  // Also generate for direct folder
  const directGeneratedContent = generateServerScript(config);
  writeServerScript(directGeneratedContent, './direct/start-server.bat');
} catch (error) {
  console.error('Error generating server script:', error.message);
  process.exit(1);
}