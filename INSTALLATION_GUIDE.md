# 🏥 Al Shifa Medicose - Installation Guide

## 📋 Prerequisites

### System Requirements
- **Operating System**: Windows 10/11, macOS 10.15+, or Linux
- **RAM**: Minimum 4GB, Recommended 8GB
- **Storage**: At least 2GB free space
- **Internet**: Required for initial setup

### Required Software
1. **Node.js** (Version 18.0.0 or higher)
   - Download from: https://nodejs.org/
   - Choose LTS version (recommended)
   - Verify installation: `node --version && npm --version`

## 🚀 Installation Steps

### Method 1: Using the Executable (Recommended)

1. **Download the Application**
   - Extract the application files to a folder
   - Ensure all files are in the same directory

2. **Run the Application**
   - Double-click `Al-Shifa-Medicose.exe`
   - Or use the alternative launcher: `start-pharmacy.bat`

### Method 2: Manual Installation

1. **Install Node.js**
   ```bash
   # Download and install from https://nodejs.org/
   # Verify installation
   node --version
   npm --version
   ```

2. **Extract Application Files**
   - Extract all files to a folder
   - Open terminal/command prompt in that folder

3. **Install Dependencies**
   ```bash
   # Install frontend dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   cd ..
   ```

4. **Build the Application**
   ```bash
   npm run build
   ```

5. **Start the Application**
   ```bash
   # Option A: Use the launcher
   node launcher.js
   
   # Option B: Manual start
   # Terminal 1: Start backend
   node backend/server.js
   
   # Terminal 2: Start frontend
   npm start
   ```

## 🌐 Accessing the Application

Once started, the application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000

## 📁 File Structure

```
pharmacy-app/
├── Al-Shifa-Medicose.exe          # Main executable
├── launcher.js                     # Node.js launcher
├── start-pharmacy.bat             # Windows batch launcher
├── start-pharmacy.ps1             # PowerShell launcher
├── package.json                   # Frontend dependencies
├── backend/
│   ├── server.js                  # Backend server
│   ├── package.json              # Backend dependencies
│   └── pharmacy.db               # Database file
├── .next/                        # Built frontend files
├── components/                    # React components
├── app/                          # Next.js app directory
└── requirements.txt              # System requirements
```

## 🔧 Troubleshooting

### Common Issues

1. **"Node.js not found"**
   - Install Node.js from https://nodejs.org/
   - Ensure it's added to PATH

2. **"Port already in use"**
   - Close other applications using ports 3000/4000
   - Or change ports in the configuration

3. **"Build failed"**
   - Check Node.js version (must be 18+)
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules and reinstall

4. **"Permission denied"**
   - Windows: Run as administrator
   - Linux/Mac: Use `sudo` or fix permissions

5. **Frontend not starting**
   - Ensure `.next` directory exists
   - Run `npm run build` first
   - Check if all dependencies are installed

6. **Backend not starting**
   - Check if `backend/server.js` exists
   - Ensure backend dependencies are installed
   - Check database file permissions

### Debug Mode

To run with debug information:
```bash
node launcher-fixed.js
```

This will show detailed information about:
- File paths and existence
- Process startup attempts
- Error messages

## 📞 Support

If you encounter issues:

1. **Check the logs** - Look for error messages in the console
2. **Verify requirements** - Ensure Node.js version is 18+
3. **Check file structure** - Ensure all files are in the correct locations
4. **Try alternative launchers** - Use `start-pharmacy.bat` or `start-pharmacy.ps1`

## 🔄 Updates

To update the application:
1. Download the latest version
2. Replace all files (except database)
3. Run `npm install` to update dependencies
4. Restart the application

## 💾 Data Management

- **Database**: Stored in `C:\Users\[username]\AlShifaMedicose\pharmacy.db`
- **Backups**: Automatically created in `C:\Users\[username]\AlShifaMedicose\backups\`
- **Logs**: Check console output for detailed information

## 🛡️ Security Notes

- The application runs locally on your machine
- Database is stored locally in your user directory
- No data is sent to external servers
- Regular backups are created automatically

---

**Need Help?** Check the troubleshooting section above or contact support. 