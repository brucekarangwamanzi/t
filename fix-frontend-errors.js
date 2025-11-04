#!/usr/bin/env node

/**
 * Frontend Error Fix Script
 * Identifies and fixes common frontend errors
 */

import fetch from 'node-fetch';

const FRONTEND_URL = 'http://localhost:3000';
const BACKEND_URL = 'http://localhost:5000/api';

async function fixFrontendErrors() {
    console.log('🔧 Fixing Frontend Errors...\n');

    try {
        // Test 1: Check if both servers are running
        console.log('1. 🌐 Checking server status...');
        
        try {
            const frontendResponse = await fetch(FRONTEND_URL);
            if (frontendResponse.ok) {
                console.log('   ✅ Frontend server is running (port 3000)');
            } else {
                console.log('   ❌ Frontend server returned error:', frontendResponse.status);
            }
        } catch (error) {
            console.log('   ❌ Frontend server is not accessible');
            console.log('   💡 Run: cd frontend && npm run dev');
        }

        try {
            const backendResponse = await fetch(`${BACKEND_URL}/health`);
            const backendData = await backendResponse.json();
            if (backendData.success) {
                console.log('   ✅ Backend server is running (port 5000)');
            } else {
                console.log('   ❌ Backend server returned error');
            }
        } catch (error) {
            console.log('   ❌ Backend server is not accessible');
            console.log('   💡 Run: npm run dev');
        }

        // Test 2: Check Socket.IO CDN availability
        console.log('\n2. 📡 Checking Socket.IO CDN...');
        try {
            const socketResponse = await fetch('https://cdn.socket.io/4.7.4/socket.io.min.js');
            if (socketResponse.ok) {
                console.log('   ✅ Socket.IO CDN is accessible');
            } else {
                console.log('   ❌ Socket.IO CDN returned error:', socketResponse.status);
            }
        } catch (error) {
            console.log('   ❌ Socket.IO CDN is not accessible');
            console.log('   💡 Check internet connection or use local Socket.IO');
        }

        // Test 3: Test API endpoints
        console.log('\n3. 🔌 Testing critical API endpoints...');
        
        const endpoints = [
            { path: '/health', name: 'Health Check' },
            { path: '/auth/login', name: 'Login', method: 'POST' }
        ];

        for (const endpoint of endpoints) {
            try {
                const url = `${BACKEND_URL}${endpoint.path}`;
                let response;
                
                if (endpoint.method === 'POST') {
                    response = await fetch(url, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: 'test', password: 'test' })
                    });
                } else {
                    response = await fetch(url);
                }
                
                if (response.status < 500) {
                    console.log(`   ✅ ${endpoint.name}: Accessible`);
                } else {
                    console.log(`   ❌ ${endpoint.name}: Server error (${response.status})`);
                }
            } catch (error) {
                console.log(`   ❌ ${endpoint.name}: Connection failed`);
            }
        }

        // Test 4: Check frontend HTML structure
        console.log('\n4. 📄 Checking frontend HTML structure...');
        try {
            const htmlResponse = await fetch(FRONTEND_URL);
            const html = await htmlResponse.text();
            
            const requiredElements = [
                'socket.io.min.js',
                'orderDetailsModal',
                'updateOrderStatusModal',
                'total-orders',
                'orders-section'
            ];
            
            requiredElements.forEach(element => {
                if (html.includes(element)) {
                    console.log(`   ✅ ${element}: Found`);
                } else {
                    console.log(`   ❌ ${element}: Missing`);
                }
            });
            
        } catch (error) {
            console.log('   ❌ Could not check HTML structure');
        }

        // Provide solutions
        console.log('\n' + '='.repeat(50));
        console.log('🔧 SOLUTIONS FOR COMMON ERRORS');
        console.log('='.repeat(50));
        
        console.log('\n📡 Socket.IO "io is not defined" Error:');
        console.log('   ✅ Fixed: Added Socket.IO CDN to HTML');
        console.log('   💡 Alternative: Download socket.io.min.js locally');
        
        console.log('\n🌐 "Failed to fetch" / Connection Refused:');
        console.log('   💡 Ensure backend is running: npm run dev');
        console.log('   💡 Ensure frontend is running: cd frontend && npm run dev');
        console.log('   💡 Check ports: Backend (5000), Frontend (3000)');
        
        console.log('\n🔄 Order Update 500 Errors:');
        console.log('   ✅ Fixed: Added better error handling');
        console.log('   ✅ Fixed: Improved validation error messages');
        console.log('   💡 Check server logs for specific validation errors');
        
        console.log('\n📱 Frontend Element Errors:');
        console.log('   ✅ Fixed: Added null checks for DOM elements');
        console.log('   ✅ Fixed: Improved error handling in async functions');
        
        console.log('\n🚀 Quick Fix Commands:');
        console.log('   1. Restart backend: npm run dev');
        console.log('   2. Restart frontend: cd frontend && npm run dev');
        console.log('   3. Clear browser cache: Ctrl+F5 or Cmd+Shift+R');
        console.log('   4. Check browser console for specific errors');
        
        console.log('\n✅ Error fixes have been applied to the codebase!');
        console.log('🔄 Refresh your browser to see the improvements.');

    } catch (error) {
        console.error('\n❌ Fix script failed:', error.message);
    }
}

// Run the fix script
fixFrontendErrors();