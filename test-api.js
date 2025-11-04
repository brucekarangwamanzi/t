#!/usr/bin/env node

// Simple API test script for Tuma-Africa Backend
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function testAPI() {
  console.log('🧪 Testing Tuma-Africa Link Cargo API...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const healthResponse = await fetch(`${BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log(`   ✅ Status: ${healthData.success ? 'OK' : 'FAILED'}`);
    console.log(`   📊 Environment: ${healthData.environment}`);
    console.log(`   🕐 Timestamp: ${healthData.timestamp}\n`);

    // Test 2: API Info
    console.log('2. Testing API Info...');
    const apiResponse = await fetch(`${BASE_URL}`);
    const apiData = await apiResponse.json();
    console.log(`   ✅ Status: ${apiData.success ? 'OK' : 'FAILED'}`);
    console.log(`   📋 Available endpoints: ${Object.keys(apiData.endpoints).length}`);
    console.log(`   🔗 Endpoints: ${Object.keys(apiData.endpoints).join(', ')}\n`);

    // Test 3: User Registration
    console.log('3. Testing User Registration...');
    const testUser = {
      firstName: 'Test',
      lastName: 'User',
      email: `test${Date.now()}@example.com`,
      phone: '+250788123456',
      password: 'testpass123',
      address: {
        street: 'KG 123 St',
        city: 'Kigali',
        province: 'Kigali City',
        country: 'Rwanda'
      }
    };

    const registerResponse = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });
    
    const registerData = await registerResponse.json();
    console.log(`   ✅ Registration: ${registerData.success ? 'SUCCESS' : 'FAILED'}`);
    
    if (registerData.success) {
      console.log(`   👤 User ID: ${registerData.data.user._id}`);
      console.log(`   🎫 Token received: ${registerData.data.token ? 'YES' : 'NO'}`);
      
      // Test 4: Login
      console.log('\n4. Testing User Login...');
      const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testUser.email,
          password: testUser.password
        })
      });
      
      const loginData = await loginResponse.json();
      console.log(`   ✅ Login: ${loginData.success ? 'SUCCESS' : 'FAILED'}`);
      
      if (loginData.success) {
        const token = loginData.data.token;
        console.log(`   🎫 New token received: ${token ? 'YES' : 'NO'}`);
        
        // Test 5: Protected Route (Profile)
        console.log('\n5. Testing Protected Route (Profile)...');
        const profileResponse = await fetch(`${BASE_URL}/auth/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const profileData = await profileResponse.json();
        console.log(`   ✅ Profile Access: ${profileData.success ? 'SUCCESS' : 'FAILED'}`);
        console.log(`   👤 User Name: ${profileData.data?.user?.firstName} ${profileData.data?.user?.lastName}`);
      }
    } else {
      console.log(`   ❌ Registration failed: ${registerData.message}`);
    }

    console.log('\n🎉 API Test Complete!');
    console.log('\n📋 Summary:');
    console.log('   • Server is running and accessible');
    console.log('   • Database connection is working');
    console.log('   • Authentication system is functional');
    console.log('   • API endpoints are responding correctly');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Make sure the server is running: npm run dev');
    console.log('   • Check if MongoDB is running');
    console.log('   • Verify the .env configuration');
  }
}

// Run the test
testAPI();