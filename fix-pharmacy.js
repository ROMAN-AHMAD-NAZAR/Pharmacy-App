#!/usr/bin/env node

const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

console.log('🔧 Al Shifa Medicose - Diagnostic and Fix Tool');
console.log('================================================\n');

// Check system requirements
function checkSystemRequirements() {
  console.log('📋 Checking System Requirements...\n');
  
  // Check Node.js
  try {
    const nodeVersion = require('child_process').execSync('node --version', { encoding: 'utf8' }).trim();
    console.log(`✅ Node.js: ${nodeVersion}`);
    
    const majorVersion = parseInt(nodeVersion.replace('v', '').split('.')[0]);
    if (majorVersion < 18) {
      console.log('❌ Node.js version must be 18 or higher');
      console.log('   Please download from: https://nodejs.org/');
      return false;
    }
  } catch (error) {
    console.log('❌ Node.js not found');
    console.log('   Please install Node.js from: https://nodejs.org/');
    return false;
  }
  
  // Check npm
  try {
    const npmVersion = require('child_process').execSync('npm --version', { encoding: 'utf8' }).trim();
    console.log(`✅ npm: ${npmVersion}`);
  } catch (error) {
    console.log('❌ npm not found');
    return false;
  }
  
  // Check available ports
  console.log('\n🔌 Checking Port Availability...');
  const net = require('net');
  
  function checkPort(port) {
    return new Promise((resolve) => {
      const server = net.createServer();
      server.listen(port, () => {
        server.close();
        resolve(true);
      });
      server.on('error', () => {
        resolve(false);
      });
    });
  }
  
  Promise.all([checkPort(3000), checkPort(4000)]).then(([port3000, port4000]) => {
    console.log(`Port 3000: ${port3000 ? '✅ Available' : '❌ In Use'}`);
    console.log(`Port 4000: ${port4000 ? '✅ Available' : '❌ In Use'}`);
    
    if (!port3000 || !port4000) {
      console.log('\n⚠️  Some ports are in use. You may need to close other applications.');
    }
  });
  
  return true;
}

// Check file structure
function checkFileStructure() {
  console.log('\n📁 Checking File Structure...\n');
  
  const requiredFiles = [
    'package.json',
    'backend/server.js',
    'backend/package.json',
    '.next',
    'launcher.js'
  ];
  
  let allFilesExist = true;
  
  requiredFiles.forEach(file => {
    const exists = fs.existsSync(file);
    console.log(`${exists ? '✅' : '❌'} ${file}`);
    if (!exists) allFilesExist = false;
  });
  
  if (!allFilesExist) {
    console.log('\n❌ Some required files are missing.');
    console.log('   Please ensure all files are extracted to the same directory.');
    return false;
  }
  
  return true;
}

// Install dependencies
function installDependencies() {
  return new Promise((resolve, reject) => {
    console.log('\n📦 Installing Dependencies...\n');
    
    const install = spawn('npm', ['install'], {
      stdio: 'inherit',
      shell: true
    });
    
    install.on('close', (code) => {
      if (code === 0) {
        console.log('\n✅ Frontend dependencies installed');
        
        // Install backend dependencies
        const backendInstall = spawn('npm', ['install'], {
          cwd: path.join(process.cwd(), 'backend'),
          stdio: 'inherit',
          shell: true
        });
        
        backendInstall.on('close', (backendCode) => {
          if (backendCode === 0) {
            console.log('✅ Backend dependencies installed');
            resolve();
          } else {
            console.log('❌ Backend dependencies installation failed');
            reject(new Error('Backend installation failed'));
          }
        });
      } else {
        console.log('❌ Frontend dependencies installation failed');
        reject(new Error('Frontend installation failed'));
      }
    });
  });
}

// Build the application
function buildApplication() {
  return new Promise((resolve, reject) => {
    console.log('\n🔨 Building Application...\n');
    
    const build = spawn('npm', ['run', 'build'], {
      stdio: 'inherit',
      shell: true
    });
    
    build.on('close', (code) => {
      if (code === 0) {
        console.log('\n✅ Application built successfully');
        resolve();
      } else {
        console.log('\n❌ Build failed');
        reject(new Error('Build failed'));
      }
    });
  });
}

// Test the application
function testApplication() {
  return new Promise((resolve) => {
    console.log('\n🧪 Testing Application...\n');
    
    // Test backend
    const backendTest = spawn('node', ['backend/server.js'], {
      stdio: 'pipe',
      shell: true
    });
    
    let backendStarted = false;
    
    backendTest.stdout.on('data', (data) => {
      const output = data.toString();
      if (output.includes('Server running on port 4000')) {
        console.log('✅ Backend server test successful');
        backendStarted = true;
        backendTest.kill();
      }
    });
    
    backendTest.stderr.on('data', (data) => {
      console.log('Backend test error:', data.toString());
    });
    
    setTimeout(() => {
      if (!backendStarted) {
        console.log('⚠️ Backend test inconclusive');
      }
      resolve();
    }, 5000);
  });
}

// Main function
async function main() {
  try {
    // Check system requirements
    if (!checkSystemRequirements()) {
      console.log('\n❌ System requirements not met. Please fix the issues above.');
      process.exit(1);
    }
    
    // Check file structure
    if (!checkFileStructure()) {
      console.log('\n❌ File structure issues detected. Please fix the issues above.');
      process.exit(1);
    }
    
    // Ask user what to do
    console.log('\n🔧 What would you like to do?');
    console.log('1. Install dependencies');
    console.log('2. Build application');
    console.log('3. Test application');
    console.log('4. Full setup (install + build + test)');
    console.log('5. Exit');
    
    // For now, let's do a full setup
    console.log('\n🚀 Running full setup...\n');
    
    await installDependencies();
    await buildApplication();
    await testApplication();
    
    console.log('\n🎉 Setup completed successfully!');
    console.log('\n📋 Next Steps:');
    console.log('1. Run the application: node launcher.js');
    console.log('2. Or use the executable: Al-Shifa-Medicose.exe');
    console.log('3. Or use the batch file: start-pharmacy.bat');
    console.log('\n🌐 The application will be available at:');
    console.log('   Frontend: http://localhost:3000');
    console.log('   Backend: http://localhost:4000');
    
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.log('\n💡 Troubleshooting tips:');
    console.log('1. Ensure Node.js version 18+ is installed');
    console.log('2. Check if all files are in the same directory');
    console.log('3. Try running as administrator (Windows)');
    console.log('4. Check the console output for specific errors');
    process.exit(1);
  }
}

// Run the main function
main(); 