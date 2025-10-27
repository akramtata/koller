#!/usr/bin/env node

/**
 * TaTa LMS - Application Test Script
 * This script tests if the application is properly configured and can start
 */

require('dotenv').config({ path: './config.env' });
const mongoose = require('mongoose');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkEnv() {
  log('\n📋 Checking Environment Configuration...', 'blue');
  
  const required = [
    'DATABASE',
    'JWT_SECRET',
    'PORT',
    'NODE_ENV'
  ];
  
  const optional = [
    'EMAIL_HOST',
    'STRIPE_SECRET_KEY',
    'WS_URL',
    'FRONTEND_URL'
  ];
  
  let passed = true;
  
  required.forEach(key => {
    if (!process.env[key]) {
      log(`❌ Missing required: ${key}`, 'red');
      passed = false;
    } else {
      log(`✅ ${key}: ${process.env[key].substring(0, 30)}...`, 'green');
    }
  });
  
  log('\n📋 Optional Configuration:', 'blue');
  optional.forEach(key => {
    if (process.env[key]) {
      log(`✅ ${key}: configured`, 'green');
    } else {
      log(`⚠️  ${key}: not configured (optional)`, 'yellow');
    }
  });
  
  return passed;
}

async function testDatabase() {
  log('\n🗄️  Testing Database Connection...', 'blue');
  
  try {
    const dbUri = process.env.DATABASE;
    
    if (!dbUri) {
      log('❌ DATABASE environment variable not set', 'red');
      return false;
    }
    
    log(`Connecting to: ${dbUri.replace(/\/\/.*@/, '//***:***@')}`, 'yellow');
    
    await mongoose.connect(dbUri, {
      serverSelectionTimeoutMS: 5000
    });
    
    log('✅ Database connection successful!', 'green');
    
    // Test a simple query
    const collections = await mongoose.connection.db.listCollections().toArray();
    log(`✅ Database has ${collections.length} collections`, 'green');
    
    await mongoose.connection.close();
    return true;
  } catch (error) {
    log(`❌ Database connection failed: ${error.message}`, 'red');
    return false;
  }
}

function testModules() {
  log('\n📦 Testing Module Imports...', 'blue');
  
  const modules = [
    { name: 'express', path: 'express' },
    { name: 'mongoose', path: 'mongoose' },
    { name: 'stripe', path: 'stripe' },
    { name: 'nodemailer', path: 'nodemailer' },
    { name: 'jsonwebtoken', path: 'jsonwebtoken' },
    { name: 'bcryptjs', path: 'bcryptjs' },
    { name: 'ws', path: 'ws' }
  ];
  
  let allPassed = true;
  
  modules.forEach(module => {
    try {
      require(module.path);
      log(`✅ ${module.name}: installed`, 'green');
    } catch (error) {
      log(`❌ ${module.name}: not found. Run 'npm install'`, 'red');
      allPassed = false;
    }
  });
  
  return allPassed;
}

function testFiles() {
  log('\n📁 Testing Required Files...', 'blue');
  
  const fs = require('fs');
  const files = [
    'config.env',
    'src/app.js',
    'src/server.js',
    'src/config/websocket.js',
    'src/config/database.js',
    'src/middleware/auth.js',
    'src/middleware/organization.js',
    'src/models/User.js',
    'src/models/Organization.js',
    'src/controllers/paymentController.js',
    'src/utils/emailService.js'
  ];
  
  let allPassed = true;
  
  files.forEach(file => {
    const path = file;
    if (fs.existsSync(path)) {
      log(`✅ ${file}: exists`, 'green');
    } else {
      log(`❌ ${file}: not found`, 'red');
      allPassed = false;
    }
  });
  
  return allPassed;
}

async function runTests() {
  log('\n╔════════════════════════════════════════╗', 'blue');
  log('║   TaTa LMS - Application Test Suite   ║', 'blue');
  log('╚════════════════════════════════════════╝', 'blue');
  
  const results = {
    env: checkEnv(),
    database: false,
    modules: testModules(),
    files: testFiles()
  };
  
  if (results.env) {
    results.database = await testDatabase();
  }
  
  // Summary
  log('\n╔════════════════════════════════════════╗', 'blue');
  log('║           Test Results Summary          ║', 'blue');
  log('╚════════════════════════════════════════╝', 'blue');
  
  log(`Environment Config: ${results.env ? '✅ PASS' : '❌ FAIL'}`, results.env ? 'green' : 'red');
  log(`Database Connection: ${results.database ? '✅ PASS' : '❌ FAIL'}`, results.database ? 'green' : 'red');
  log(`Modules: ${results.modules ? '✅ PASS' : '❌ FAIL'}`, results.modules ? 'green' : 'red');
  log(`Files: ${results.files ? '✅ PASS' : '❌ FAIL'}`, results.files ? 'green' : 'red');
  
  const allPassed = Object.values(results).every(r => r);
  
  log('\n' + '═'.repeat(40), 'blue');
  if (allPassed) {
    log('🎉 All tests passed! Your app is ready to run!', 'green');
    log('\n📝 Next steps:', 'blue');
    log('1. Run: npm run dev', 'yellow');
    log('2. Open: http://localhost:5000/health', 'yellow');
    log('3. Check: http://localhost:5000', 'yellow');
  } else {
    log('⚠️  Some tests failed. Please fix the issues above.', 'red');
    log('\n💡 Quick fixes:', 'blue');
    if (!results.env) {
      log('  - Copy config.env.example to config.env', 'yellow');
      log('  - Fill in required values', 'yellow');
    }
    if (!results.modules) {
      log('  - Run: npm install', 'yellow');
    }
    if (!results.database) {
      log('  - Start MongoDB: docker-compose up -d mongodb', 'yellow');
    }
  }
  log('═'.repeat(40) + '\n', 'blue');
  
  process.exit(allPassed ? 0 : 1);
}

// Run the tests
runTests();

