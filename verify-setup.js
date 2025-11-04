#!/usr/bin/env node

/**
 * Setup Verification Script
 * Verifies that the Tuma-Africa backend is properly configured and running
 */

import fetch from 'node-fetch';
import fs from 'fs/promises';
import path from 'path';

const BASE_URL = 'http://localhost:5000/api';

async function verifySetup() {
  console.log('🔍 Verifying Tuma-Africa Backend Setup...\n');

  const checks = [];

  try {
    // 1. Check if server is running
    console.log('1. 🌐 Checking server status...');
    try {
      const response = await fetch(`${BASE_URL}/health`);
      const data = await response.json();
      
      if (data.success) {
        console.log('   ✅ Server is running');
        console.log(`   📊 Environment: ${data.environment}`);
        checks.push({ name: 'Server Status', status: 'PASS' });
      } else {
        throw new Error('Health check failed');
      }
    } catch (error) {
      console.log('   ❌ Server is not responding');
      console.log('   💡 Make sure to run: npm run dev');
      checks.push({ name: 'Server Status', status: 'FAIL' });
    }

    // 2. Check environment configuration
    console.log('\n2. ⚙️  Checking environment configuration...');
    try {
      await fs.access('.env');
      console.log('   ✅ .env file exists');
      
      const envContent = await fs.readFile('.env', 'utf-8');
      const requiredVars = ['NODE_ENV', 'PORT', 'MONGODB_URI', 'JWT_SECRET'];
      const missingVars = [];
      
      for (const varName of requiredVars) {
        if (!envContent.includes(`${varName}=`)) {
          missingVars.push(varName);
        }
      }
      
      if (missingVars.length === 0) {
        console.log('   ✅ All required environment variables are set');
        checks.push({ name: 'Environment Config', status: 'PASS' });
      } else {
        console.log(`   ⚠️  Missing variables: ${missingVars.join(', ')}`);
        checks.push({ name: 'Environment Config', status: 'WARN' });
      }
    } catch (error) {
      console.log('   ❌ .env file not found');
      console.log('   💡 Run: cp .env.example .env');
      checks.push({ name: 'Environment Config', status: 'FAIL' });
    }

    // 3. Check upload directories
    console.log('\n3. 📁 Checking upload directories...');
    const uploadDirs = ['uploads', 'uploads/images', 'uploads/documents', 'logs'];
    let allDirsExist = true;
    
    for (const dir of uploadDirs) {
      try {
        await fs.access(dir);
        console.log(`   ✅ ${dir}/ exists`);
      } catch (error) {
        console.log(`   ❌ ${dir}/ missing`);
        allDirsExist = false;
      }
    }
    
    if (allDirsExist) {
      checks.push({ name: 'Upload Directories', status: 'PASS' });
    } else {
      console.log('   💡 Run: mkdir -p uploads/images uploads/documents logs');
      checks.push({ name: 'Upload Directories', status: 'FAIL' });
    }

    // 4. Test API endpoints
    console.log('\n4. 🔌 Testing API endpoints...');
    try {
      const apiResponse = await fetch(`${BASE_URL}`);
      const apiData = await apiResponse.json();
      
      if (apiData.success && apiData.endpoints) {
        console.log('   ✅ API endpoints accessible');
        console.log(`   📋 Available: ${Object.keys(apiData.endpoints).join(', ')}`);
        checks.push({ name: 'API Endpoints', status: 'PASS' });
      } else {
        throw new Error('API response invalid');
      }
    } catch (error) {
      console.log('   ❌ API endpoints not accessible');
      checks.push({ name: 'API Endpoints', status: 'FAIL' });
    }

    // 5. Test authentication
    console.log('\n5. 🔐 Testing authentication system...');
    try {
      const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@tuma-africa.com',
          password: 'TumaAdmin2024!'
        })
      });
      
      const loginData = await loginResponse.json();
      
      if (loginData.success && loginData.data.token) {
        console.log('   ✅ Authentication working');
        console.log('   👤 Admin user accessible');
        checks.push({ name: 'Authentication', status: 'PASS' });
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      console.log('   ❌ Authentication not working');
      console.log('   💡 Run: npm run setup:admin');
      checks.push({ name: 'Authentication', status: 'FAIL' });
    }

    // 6. Check database connection
    console.log('\n6. 🗄️  Checking database connection...');
    try {
      // Try to create a test user to verify DB write access
      const testEmail = `test-${Date.now()}@verify.com`;
      const registerResponse = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: 'Test',
          lastName: 'Verify',
          email: testEmail,
          phone: '+250788999999',
          password: 'testpass123'
        })
      });
      
      const registerData = await registerResponse.json();
      
      if (registerData.success) {
        console.log('   ✅ Database read/write working');
        checks.push({ name: 'Database Connection', status: 'PASS' });
      } else {
        throw new Error('Database write failed');
      }
    } catch (error) {
      console.log('   ❌ Database connection issues');
      console.log('   💡 Check MongoDB status: sudo systemctl status mongod');
      checks.push({ name: 'Database Connection', status: 'FAIL' });
    }

    // 7. Check package dependencies
    console.log('\n7. 📦 Checking dependencies...');
    try {
      await fs.access('node_modules');
      const packageJson = JSON.parse(await fs.readFile('package.json', 'utf-8'));
      console.log('   ✅ Dependencies installed');
      console.log(`   📋 Total packages: ${Object.keys(packageJson.dependencies || {}).length}`);
      checks.push({ name: 'Dependencies', status: 'PASS' });
    } catch (error) {
      console.log('   ❌ Dependencies not installed');
      console.log('   💡 Run: npm install');
      checks.push({ name: 'Dependencies', status: 'FAIL' });
    }

    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 SETUP VERIFICATION SUMMARY');
    console.log('='.repeat(50));
    
    const passed = checks.filter(c => c.status === 'PASS').length;
    const warned = checks.filter(c => c.status === 'WARN').length;
    const failed = checks.filter(c => c.status === 'FAIL').length;
    
    checks.forEach(check => {
      const icon = check.status === 'PASS' ? '✅' : 
                   check.status === 'WARN' ? '⚠️ ' : '❌';
      console.log(`${icon} ${check.name}: ${check.status}`);
    });
    
    console.log('\n📈 Results:');
    console.log(`   ✅ Passed: ${passed}`);
    if (warned > 0) console.log(`   ⚠️  Warnings: ${warned}`);
    if (failed > 0) console.log(`   ❌ Failed: ${failed}`);
    
    if (failed === 0) {
      console.log('\n🎉 Setup verification completed successfully!');
      console.log('🚀 Your Tuma-Africa backend is ready for development!');
      
      console.log('\n📋 Quick Start Commands:');
      console.log('   • Test API: npm run test');
      console.log('   • View logs: npm run pm2:logs (in production)');
      console.log('   • Seed data: npm run setup:seed');
      console.log('   • Backup DB: npm run backup');
      
      console.log('\n🔗 Useful URLs:');
      console.log('   • API Health: http://localhost:5000/api/health');
      console.log('   • API Info: http://localhost:5000/api');
      console.log('   • Documentation: ./API.md');
      
    } else {
      console.log('\n⚠️  Setup verification found issues that need attention.');
      console.log('Please fix the failed checks and run this script again.');
    }

  } catch (error) {
    console.error('\n❌ Verification failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Make sure the server is running: npm run dev');
    console.log('   • Check MongoDB is running: sudo systemctl status mongod');
    console.log('   • Verify .env configuration');
    console.log('   • Check network connectivity');
  }
}

// Run verification
verifySetup();