#!/bin/bash

# Al Shifa Medicose Pharmacy Management System - Installation Script
# This script automates the installation process for Unix-based systems

echo "🚀 Al Shifa Medicose Pharmacy Management System - Installation"
echo "================================================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18.0.0 or higher first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18.0.0 or higher is required. Current version: $(node -v)"
    echo "   Please update Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm version: $(npm -v)"

# Install pnpm globally (optional but recommended)
echo "📦 Installing pnpm globally for faster package management..."
npm install -g pnpm

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Create .env.local file if it doesn't exist
if [ ! -f .env.local ]; then
    echo "🔧 Creating environment configuration file..."
    cat > .env.local << EOF
# Database Configuration
DATABASE_URL=./backend/pharmacy.db

# Server Configuration
PORT=4000
NEXT_PUBLIC_API_URL=http://localhost:4000

# Environment
NODE_ENV=development
EOF
    echo "✅ Created .env.local file"
fi

# Check if ports are available
echo "🔍 Checking if required ports are available..."

# Check port 3000
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  Port 3000 is already in use. Please free up port 3000 or change the configuration."
fi

# Check port 4000
if lsof -Pi :4000 -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  Port 4000 is already in use. Please free up port 4000 or change the configuration."
fi

echo "✅ Installation completed successfully!"
echo ""
echo "🎉 Next steps:"
echo "1. Start the development server: npm run dev"
echo "2. Open your browser and go to: http://localhost:3000"
echo "3. Login with any email and password (development mode)"
echo ""
echo "📚 For more information, see README.md"
echo ""
echo "🔧 Available commands:"
echo "   npm run dev          - Start development server"
echo "   npm run build        - Build for production"
echo "   npm run start        - Start production server"
echo "   npm run lint         - Run ESLint"
echo ""
echo "📞 For support, check the README.md file or create an issue in the repository." 