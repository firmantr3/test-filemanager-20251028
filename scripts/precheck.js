#!/usr/bin/env node
/**
 * Cross-platform script to check prerequisites before starting dev
 */

const { execSync } = require('child_process');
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

function checkCommand(command, name) {
  try {
    execSync(`${command}`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

function main() {
  log('🔍 Checking prerequisites...\n', colors.green);
  
  let hasErrors = false;
  
  // Check if Bun is installed
  if (!checkCommand('bun --version', 'Bun')) {
    log('❌ Bun is not installed. Please install Bun first:', colors.red);
    log('   curl -fsSL https://bun.sh/install | bash');
    hasErrors = true;
  } else {
    log('✅ Bun is installed', colors.green);
  }
  
  // Check if Docker is running
  if (!checkCommand('docker info', 'Docker')) {
    log('❌ Docker is not running. Please start Docker first.', colors.red);
    hasErrors = true;
  } else {
    log('✅ Docker is running', colors.green);
  }
  
  // Check if .env exists
  const rootDir = path.resolve(__dirname, '..');
  const envPath = path.join(rootDir, '.env');
  const envExamplePath = path.join(rootDir, '.env.example');
  
  if (!fs.existsSync(envPath)) {
    log('⚠️  .env not found. Copying from .env.example...', colors.yellow);
    if (fs.existsSync(envExamplePath)) {
      fs.copyFileSync(envExamplePath, envPath);
      log('✅ Created .env from .env.example', colors.green);
    } else {
      log('❌ .env.example not found!', colors.red);
      hasErrors = true;
    }
  } else {
    log('✅ .env file exists', colors.green);
  }
  
  // Check if node_modules exist
  const needsInstall = [
    path.join(rootDir, 'node_modules'),
    path.join(rootDir, 'frontend', 'node_modules'),
    path.join(rootDir, 'backend', 'node_modules')
  ].some(dir => !fs.existsSync(dir));
  
  if (needsInstall) {
    log('⚠️  Some dependencies are missing. Run: bun run install:all', colors.yellow);
  } else {
    log('✅ All dependencies installed', colors.green);
  }
  
  if (hasErrors) {
    log('\n❌ Prerequisites check failed. Please fix the errors above.', colors.red);
    process.exit(1);
  }
  
  log('\n✅ All prerequisites met!', colors.green);
}

main();
