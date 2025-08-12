# 🚀 Quick Setup Guide

## Prerequisites

Before installing, ensure you have:
- **Node.js** v18.0.0 or higher
- **npm** v8.0.0 or higher
- **Git** (for cloning)

## Installation Methods

### Method 1: Automated Installation (Recommended)

#### Windows
```bash
# Double-click install.bat or run in Command Prompt:
install.bat
```

#### macOS/Linux
```bash
# Make executable and run:
chmod +x install.sh
./install.sh
```

### Method 2: Manual Installation

#### Step 1: Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

#### Step 2: Create Environment File
Create `.env.local` in the root directory:
```env
DATABASE_URL=./backend/pharmacy.db
PORT=4000
NEXT_PUBLIC_API_URL=http://localhost:4000
NODE_ENV=development
```

#### Step 3: Start the Application
```bash
npm run dev
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Login**: Use any email and password (development mode)

## Troubleshooting

### Port Already in Use
```bash
# Kill processes using ports 3000/4000
npx kill-port 3000 4000
```

### Dependencies Issues
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Database Issues
```bash
# Delete and recreate database
rm backend/pharmacy.db
npm run dev
```

## System Requirements

- **OS**: Windows 10/11, macOS 10.15+, Ubuntu 18.04+
- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 1GB free space
- **Browser**: Chrome, Firefox, Safari, Edge (latest)

## Support

- Check `README.md` for detailed documentation
- Review `requirements.txt` for all dependencies
- Create an issue in the repository for bugs

---

**Note**: This is a development setup. For production, implement proper security measures. 