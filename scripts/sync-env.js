#!/usr/bin/env node
/**
 * Cross-platform script to sync environment variables
 * Syncs from root .env to backend/.env and frontend/.env
 */

const fs = require('fs');
const path = require('path');

const colors = {
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  reset: '\x1b[0m'
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const env = {};
  
  content.split('\n').forEach(line => {
    line = line.trim();
    if (!line || line.startsWith('#')) return;
    
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      let value = match[2].trim();
      
      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) || 
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      
      env[key] = value;
    }
  });
  
  return env;
}

function main() {
  log('🔄 Syncing environment variables...\n', colors.green);
  
  const rootDir = path.resolve(__dirname, '..');
  const rootEnvPath = path.join(rootDir, '.env');
  const rootEnvExamplePath = path.join(rootDir, '.env.example');
  const backendEnvPath = path.join(rootDir, 'backend', '.env');
  const frontendEnvPath = path.join(rootDir, 'frontend', '.env');
  
  // Check if root .env exists, create from example if not
  if (!fs.existsSync(rootEnvPath)) {
    log('❌ Root .env file not found!', colors.red);
    if (fs.existsSync(rootEnvExamplePath)) {
      log('Creating from .env.example...', colors.yellow);
      fs.copyFileSync(rootEnvExamplePath, rootEnvPath);
    } else {
      log('❌ .env.example also not found!', colors.red);
      process.exit(1);
    }
  }
  
  // Parse root .env
  const env = parseEnvFile(rootEnvPath);
  
  // Create backend/.env directory if it doesn't exist
  const backendDir = path.dirname(backendEnvPath);
  if (!fs.existsSync(backendDir)) {
    fs.mkdirSync(backendDir, { recursive: true });
  }
  
  // Create frontend/.env directory if it doesn't exist
  const frontendDir = path.dirname(frontendEnvPath);
  if (!fs.existsSync(frontendDir)) {
    fs.mkdirSync(frontendDir, { recursive: true });
  }
  
  // Create backend/.env
  const backendEnvContent = `# Backend Environment Configuration
# Auto-generated from root .env - DO NOT EDIT MANUALLY
# Run 'bun run sync-env' to regenerate

# PostgreSQL Configuration
POSTGRES_HOST=${env.POSTGRES_HOST || 'localhost'}
POSTGRES_PORT=${env.POSTGRES_PORT || '5432'}
POSTGRES_USER=${env.POSTGRES_USER || 'user'}
POSTGRES_PASSWORD=${env.POSTGRES_PASSWORD || 'pass'}
POSTGRES_DB=${env.POSTGRES_DB || 'filemanager'}

# Meilisearch Configuration
MEILISEARCH_HOST=${env.MEILISEARCH_HOST || 'localhost'}
MEILISEARCH_PORT=${env.MEILISEARCH_PORT || '7700'}
MEILISEARCH_KEY=${env.MEILISEARCH_KEY || 'masterKey'}

# Backend Server Configuration
PORT=${env.PORT || '3000'}
NODE_ENV=${env.NODE_ENV || 'development'}

# Constructed URLs
DATABASE_URL=postgresql://\${POSTGRES_USER}:\${POSTGRES_PASSWORD}@\${POSTGRES_HOST}:\${POSTGRES_PORT}/\${POSTGRES_DB}
MEILISEARCH_URL=http://\${MEILISEARCH_HOST}:\${MEILISEARCH_PORT}
`;
  
  fs.writeFileSync(backendEnvPath, backendEnvContent);
  
  // Create frontend/.env with VITE_ prefixed variables
  const frontendEnvContent = `# Frontend Environment Configuration
# Auto-generated from root .env - DO NOT EDIT MANUALLY
# Run 'bun run sync-env' to regenerate

# API Configuration (must be prefixed with VITE_ for Vite)
VITE_API_URL=${env.VITE_API_URL || env.BACKEND_URL + '/api' || 'http://localhost:3000/api'}
`;
  
  fs.writeFileSync(frontendEnvPath, frontendEnvContent);
  
  log('✅ Environment variables synced successfully!\n', colors.green);
  log('Synced configuration:');
  log(`  PostgreSQL:   ${env.POSTGRES_HOST || 'localhost'}:${env.POSTGRES_PORT || '5432'}`);
  log(`  Meilisearch:  ${env.MEILISEARCH_HOST || 'localhost'}:${env.MEILISEARCH_PORT || '7700'}`);
  log(`  Backend Port: ${env.PORT || '3000'}`);
  log(`  Frontend API: ${env.VITE_API_URL || env.BACKEND_URL + '/api' || 'http://localhost:3000/api'}`);
}

main();
