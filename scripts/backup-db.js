#!/usr/bin/env node

/**
 * Database Backup Script
 * Creates a backup of the MongoDB database
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const execAsync = promisify(exec);

// Load environment variables
dotenv.config({ path: join(__dirname, '../.env') });

async function createBackup() {
  try {
    console.log('💾 Starting database backup...');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.join(__dirname, '../backups');
    const backupPath = path.join(backupDir, `backup-${timestamp}`);
    
    // Create backup directory if it doesn't exist
    try {
      await fs.access(backupDir);
    } catch {
      await fs.mkdir(backupDir, { recursive: true });
      console.log('📁 Created backup directory');
    }
    
    // Extract database name from URI
    const mongoUri = process.env.MONGODB_URI;
    const dbName = mongoUri.split('/').pop().split('?')[0];
    
    console.log(`🗄️  Database: ${dbName}`);
    console.log(`📂 Backup location: ${backupPath}`);
    
    // Create backup using mongodump
    const command = `mongodump --uri="${mongoUri}" --out="${backupPath}"`;
    
    console.log('⏳ Creating backup...');
    const { stdout, stderr } = await execAsync(command);
    
    if (stderr && !stderr.includes('writing')) {
      console.error('⚠️  Backup warnings:', stderr);
    }
    
    // Check if backup was created successfully
    try {
      const backupStats = await fs.stat(path.join(backupPath, dbName));
      if (backupStats.isDirectory()) {
        console.log('✅ Backup created successfully!');
        
        // Get backup size
        const { stdout: sizeOutput } = await execAsync(`du -sh "${backupPath}"`);
        const backupSize = sizeOutput.split('\t')[0];
        console.log(`📊 Backup size: ${backupSize}`);
        
        // List backup contents
        const { stdout: listOutput } = await execAsync(`ls -la "${path.join(backupPath, dbName)}"`);
        const collections = listOutput.split('\n').filter(line => line.includes('.bson')).length;
        console.log(`📋 Collections backed up: ${collections}`);
        
        console.log('\n🎉 Backup completed successfully!');
        console.log(`📁 Backup location: ${backupPath}`);
        
        // Cleanup old backups (keep last 5)
        await cleanupOldBackups(backupDir);
        
      } else {
        throw new Error('Backup directory not created');
      }
    } catch (error) {
      throw new Error(`Backup verification failed: ${error.message}`);
    }
    
  } catch (error) {
    console.error('❌ Backup failed:', error.message);
    
    if (error.message.includes('mongodump')) {
      console.log('\n💡 Troubleshooting:');
      console.log('   • Make sure MongoDB tools are installed');
      console.log('   • Check if MongoDB is running');
      console.log('   • Verify the MONGODB_URI in .env file');
      console.log('\n📥 Install MongoDB tools:');
      console.log('   Ubuntu: sudo apt-get install mongodb-database-tools');
      console.log('   macOS: brew install mongodb/brew/mongodb-database-tools');
    }
    
    process.exit(1);
  }
}

async function cleanupOldBackups(backupDir) {
  try {
    console.log('🧹 Cleaning up old backups...');
    
    const files = await fs.readdir(backupDir);
    const backupFolders = files
      .filter(file => file.startsWith('backup-'))
      .map(file => ({
        name: file,
        path: path.join(backupDir, file),
        time: file.replace('backup-', '')
      }))
      .sort((a, b) => b.time.localeCompare(a.time));
    
    // Keep only the 5 most recent backups
    const toDelete = backupFolders.slice(5);
    
    for (const backup of toDelete) {
      await fs.rm(backup.path, { recursive: true, force: true });
      console.log(`   🗑️  Deleted old backup: ${backup.name}`);
    }
    
    if (toDelete.length > 0) {
      console.log(`✅ Cleaned up ${toDelete.length} old backup(s)`);
    } else {
      console.log('✅ No old backups to clean up');
    }
    
  } catch (error) {
    console.error('⚠️  Cleanup warning:', error.message);
  }
}

// Restore function
async function restoreBackup(backupPath) {
  try {
    console.log('🔄 Starting database restore...');
    
    if (!backupPath) {
      throw new Error('Backup path is required for restore');
    }
    
    // Check if backup exists
    await fs.access(backupPath);
    
    const mongoUri = process.env.MONGODB_URI;
    const dbName = mongoUri.split('/').pop().split('?')[0];
    
    console.log(`🗄️  Database: ${dbName}`);
    console.log(`📂 Restore from: ${backupPath}`);
    
    // Restore using mongorestore
    const command = `mongorestore --uri="${mongoUri}" --drop "${path.join(backupPath, dbName)}"`;
    
    console.log('⏳ Restoring backup...');
    const { stdout, stderr } = await execAsync(command);
    
    if (stderr && !stderr.includes('restoring')) {
      console.error('⚠️  Restore warnings:', stderr);
    }
    
    console.log('✅ Database restored successfully!');
    
  } catch (error) {
    console.error('❌ Restore failed:', error.message);
    process.exit(1);
  }
}

// Command line interface
const command = process.argv[2];
const backupPath = process.argv[3];

if (command === 'restore') {
  if (!backupPath) {
    console.error('❌ Backup path is required for restore');
    console.log('Usage: node backup-db.js restore <backup-path>');
    process.exit(1);
  }
  restoreBackup(backupPath);
} else {
  createBackup();
}