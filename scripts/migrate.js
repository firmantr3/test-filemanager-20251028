#!/usr/bin/env node
/**
 * Cross-platform script to run Prisma migrations
 */

const { execSync } = require('child_process');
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

function main() {
  const migrationName = process.argv[2];
  const backendDir = path.resolve(__dirname, '..', 'backend');
  
  try {
    // Check if Docker services are running
    log('📦 Checking Docker services...', colors.yellow);
    try {
      const psOutput = execSync('docker compose ps postgres', { 
        cwd: path.resolve(__dirname, '..'),
        encoding: 'utf-8',
        stdio: 'pipe'
      });
      
      if (!psOutput.includes('Up')) {
        log('⚠️  PostgreSQL is not running. Starting Docker services...', colors.yellow);
        execSync('docker compose up -d', { 
          cwd: path.resolve(__dirname, '..'),
          stdio: 'inherit'
        });
        log('⏳ Waiting for PostgreSQL to be ready...', colors.yellow);
        // Wait 5 seconds for services to be ready
        execSync('node -e "setTimeout(() => {}, 5000)"', { stdio: 'inherit' });
      }
    } catch (error) {
      log('⚠️  Could not check Docker status. Proceeding with migration...', colors.yellow);
    }
    
    // Run migration
    if (migrationName) {
      log(`🔄 Running Prisma migration: ${migrationName}`, colors.green);
      execSync(`bun run prisma migrate dev --name ${migrationName}`, {
        cwd: backendDir,
        stdio: 'inherit'
      });
    } else {
      log('⚠️  No migration name provided. Running without --name flag...', colors.yellow);
      execSync('bun run prisma migrate dev', {
        cwd: backendDir,
        stdio: 'inherit'
      });
    }
    
    log('✅ Migration completed successfully!', colors.green);
  } catch (error) {
    log('❌ Migration failed!', colors.red);
    process.exit(1);
  }
}

main();
