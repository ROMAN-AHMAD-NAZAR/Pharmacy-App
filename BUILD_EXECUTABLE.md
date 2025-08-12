# 🏥 Building Al Shifa Medicose Executable

This guide will help you create a standalone executable that can run the pharmacy management system without requiring Node.js installation on the target machine.

## 📋 Prerequisites

### System Requirements
- **Operating System**: Windows 10/11 (for Windows executable)
- **Node.js**: Version 18.0.0 or higher
- **npm**: Latest version
- **RAM**: At least 4GB available
- **Storage**: At least 5GB free space (for build process)

### Required Software
1. **Node.js** (Version 18.0.0 or higher)
   - Download from: https://nodejs.org/
   - Choose LTS version (recommended)

2. **Git** (optional, for version control)
   - Download from: https://git-scm.com/

## 🚀 Building the Executable

### Method 1: Using the Build Script (Recommended)

1. **Install Dependencies**
   ```bash
   npm install
   cd backend && npm install && cd ..
   ```

2. **Run the Build Script**
   ```bash
   node build-exe.js
   ```

This script will:
- ✅ Install pkg globally (if not already installed)
- ✅ Build the Next.js application
- ✅ Package everything into a standalone executable
- ✅ Create a simple launcher script

### Method 2: Manual Build Process

1. **Install pkg globally**
   ```bash
   npm install -g pkg
   ```

2. **Build the Next.js application**
   ```bash
   npm run build
   ```

3. **Package the application**
   ```bash
   pkg pharmacy-launcher.js \
     --target node18-win-x64 \
     --output Al-Shifa-Medicose.exe \
     --assets backend/**/* \
     --assets .next/**/* \
     --assets public/**/* \
     --assets components/**/* \
     --assets app/**/* \
     --assets lib/**/* \
     --assets hooks/**/* \
     --assets styles/**/* \
     --assets node_modules/**/*
   ```

## 📁 Generated Files

After successful build, you'll have:

```
pharmacy-app/
├── Al-Shifa-Medicose.exe          # Main executable (30-50MB)
├── start-pharmacy-simple.bat       # Simple launcher script
├── build-exe.js                    # Build script
├── pharmacy-launcher.js            # Main launcher
└── ... (other project files)
```

## 🎯 Using the Executable

### For End Users

1. **Copy the executable to any Windows machine**
   - No Node.js installation required
   - No npm installation required
   - No dependencies to install

2. **Run the application**
   - Double-click `Al-Shifa-Medicose.exe`
   - Or double-click `start-pharmacy-simple.bat`

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000

### Features of the Executable

- ✅ **Standalone**: No external dependencies required
- ✅ **Self-contained**: Includes all necessary files
- ✅ **Cross-platform**: Works on any Windows machine
- ✅ **Database persistence**: Stores data in user's home directory
- ✅ **Automatic backups**: Creates backups automatically
- ✅ **Browser integration**: Opens browser automatically

## 🔧 Troubleshooting Build Issues

### Common Build Problems

1. **"pkg not found"**
   ```bash
   npm install -g pkg
   ```

2. **"Build failed"**
   ```bash
   # Clear npm cache
   npm cache clean --force
   
   # Delete node_modules and reinstall
   rm -rf node_modules
   npm install
   ```

3. **"Permission denied"**
   - Windows: Run as administrator
   - Linux/Mac: Use `sudo`

4. **"Out of memory"**
   - Close other applications
   - Increase available RAM
   - Use a machine with more memory

5. **"File too large"**
   - The executable will be 30-50MB
   - This is normal for a Node.js application
   - Consider using compression if needed

### Build Optimization

1. **Reduce executable size**
   ```bash
   # Exclude unnecessary files
   pkg pharmacy-launcher.js \
     --target node18-win-x64 \
     --output Al-Shifa-Medicose.exe \
     --assets backend/**/* \
     --assets .next/**/* \
     --assets public/**/* \
     --assets components/**/* \
     --assets app/**/* \
     --assets lib/**/* \
     --assets hooks/**/* \
     --assets styles/**/* \
     --assets node_modules/**/* \
     --compress GZip
   ```

2. **Create multiple targets**
   ```bash
   # Windows
   pkg pharmacy-launcher.js --target node18-win-x64 --output Al-Shifa-Medicose-Windows.exe
   
   # Linux
   pkg pharmacy-launcher.js --target node18-linux-x64 --output Al-Shifa-Medicose-Linux
   
   # macOS
   pkg pharmacy-launcher.js --target node18-macos-x64 --output Al-Shifa-Medicose-MacOS
   ```

## 📦 Distribution

### What to Include

For distribution, include these files:
- `Al-Shifa-Medicose.exe` (main executable)
- `start-pharmacy-simple.bat` (optional launcher)
- `README.md` (usage instructions)
- `LICENSE` (if applicable)

### What NOT to Include

- `node_modules/` (already embedded in executable)
- `.next/` (already embedded in executable)
- `backend/` (already embedded in executable)
- Source code files (not needed for end users)

## 🔒 Security Considerations

- The executable contains all source code
- Consider obfuscation for sensitive applications
- Database is stored locally in user's home directory
- No data is sent to external servers

## 🚀 Performance Tips

1. **First run**: May take 10-30 seconds to start
2. **Subsequent runs**: Faster startup time
3. **Memory usage**: ~100-200MB RAM
4. **Disk space**: ~50MB for executable + data

## 📞 Support

If you encounter issues:

1. **Check the logs** - Look for error messages in the console
2. **Verify requirements** - Ensure Node.js version is 18+
3. **Try clean build** - Delete all generated files and rebuild
4. **Check file permissions** - Ensure write access to output directory

## 🔄 Updates

To update the executable:

1. Make changes to the source code
2. Run the build process again
3. Distribute the new executable
4. Users can replace the old executable with the new one

---

**Need Help?** Check the troubleshooting section above or contact support. 