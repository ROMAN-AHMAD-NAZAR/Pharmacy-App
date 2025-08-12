# Al Shifa Medicose Pharmacy Management System

A comprehensive pharmacy management system built with Next.js, React, TypeScript, and SQLite. Features include medicine inventory management, client management, supplier management, POS system, sales tracking, and reporting.

## 🚀 Features

- **Medicine Inventory Management** - Add, edit, delete medicines with stock tracking
- **Client Management** - Manage customer accounts and credit balances
- **Supplier Management** - Track medicine suppliers and their details
- **Point of Sale (POS)** - Process sales with barcode scanning support
- **Sales History** - Track all transactions and generate reports
- **Stock Management** - Real-time stock updates with inline editing
- **Percentage-based Pricing** - Automatic selling price calculation based on markup
- **Responsive Design** - Works on desktop, tablet, and mobile devices

## 📋 Prerequisites

Before installing this application, ensure you have the following installed on your system:

### Required Software
- **Node.js** (v18.0.0 or higher)
- **npm** (v8.0.0 or higher) or **pnpm** (v7.0.0 or higher)
- **Git** (for cloning the repository)

### System Requirements
- **Operating System**: Windows 10/11, macOS 10.15+, or Linux (Ubuntu 18.04+)
- **RAM**: Minimum 4GB, Recommended 8GB
- **Storage**: At least 1GB free space
- **Browser**: Chrome, Firefox, Safari, or Edge (latest versions)

## 🛠️ Installation

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd pharmacy-app
```

### Step 2: Install Dependencies

#### Option A: Using npm
```bash
npm install
```

#### Option B: Using pnpm (Recommended)
```bash
npm install -g pnpm
pnpm install
```

### Step 3: Install Backend Dependencies
```bash
cd backend
npm install
cd ..
```

### Step 4: Start the Development Server
```bash
npm run dev
```

This will start both the frontend (Next.js) and backend (Express) servers concurrently.

## 📦 Dependencies

### Frontend Dependencies (package.json)
```json
{
  "dependencies": {
    "@radix-ui/react-accordion": "^1.1.2",
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-aspect-ratio": "^1.0.3",
    "@radix-ui/react-avatar": "^1.0.4",
    "@radix-ui/react-checkbox": "^1.0.4",
    "@radix-ui/react-collapsible": "^1.0.3",
    "@radix-ui/react-context-menu": "^2.1.5",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-hover-card": "^1.0.7",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-menubar": "^1.0.4",
    "@radix-ui/react-navigation-menu": "^1.1.4",
    "@radix-ui/react-popover": "^1.0.7",
    "@radix-ui/react-progress": "^1.0.3",
    "@radix-ui/react-radio-group": "^1.1.3",
    "@radix-ui/react-scroll-area": "^1.0.5",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-slider": "^1.1.2",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-toast": "^1.1.5",
    "@radix-ui/react-toggle": "^1.0.3",
    "@radix-ui/react-toggle-group": "^1.0.4",
    "@radix-ui/react-tooltip": "^1.0.7",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "date-fns": "^4.1.0",
    "lucide-react": "^0.294.0",
    "next": "14.0.3",
    "react": "^18",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18",
    "tailwind-merge": "^2.0.0",
    "tailwindcss-animate": "^1.0.7"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.0.1",
    "concurrently": "^8.2.2",
    "eslint": "^8",
    "eslint-config-next": "14.0.3",
    "postcss": "^8",
    "tailwindcss": "^3.3.0",
    "typescript": "^5"
  }
}
```

### Backend Dependencies (backend/package.json)
```json
{
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "sqlite3": "^5.1.6"
  }
}
```

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file in the root directory (optional for development):
```env
# Database Configuration
DATABASE_URL=./backend/pharmacy.db

# Server Configuration
PORT=4000
NEXT_PUBLIC_API_URL=http://localhost:4000

# Optional: Production settings
NODE_ENV=development
```

### Database Setup
The application uses SQLite as the database. The database file (`pharmacy.db`) will be automatically created in the `backend` directory when you first run the application.

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```
This starts:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

### Production Build
```bash
npm run build
npm start
```

### Backend Only
```bash
cd backend
npm start
```

### Frontend Only
```bash
npm run dev:frontend
```

## 📱 Usage

### Default Login
- **Email**: admin@alshifamedicose.com
- **Password**: Any password (development mode)

### Key Features
1. **Dashboard** - Overview of inventory, sales, and alerts
2. **Medicines** - Manage medicine inventory with inline stock editing
3. **Clients** - Manage customer accounts and credit balances
4. **Suppliers** - Track medicine suppliers
5. **POS** - Process sales with barcode scanning
6. **Sales History** - View transaction history
7. **Reports** - Generate various reports
8. **Settings** - Application configuration

## 🗂️ Project Structure

```
pharmacy-app/
├── app/                    # Next.js app directory
│   ├── clients/           # Client management pages
│   ├── dashboard/         # Dashboard page
│   ├── medicines/         # Medicine management pages
│   ├── pos/              # Point of Sale system
│   ├── reports/          # Reporting pages
│   ├── sales-history/    # Sales history pages
│   ├── settings/         # Settings pages
│   ├── suppliers/        # Supplier management pages
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Login page
├── backend/              # Express.js backend
│   ├── package.json      # Backend dependencies
│   ├── server.js         # Main server file
│   └── pharmacy.db       # SQLite database (auto-generated)
├── components/           # Reusable React components
│   ├── ui/              # UI components (buttons, inputs, etc.)
│   ├── navbar.tsx       # Navigation component
│   └── theme-provider.tsx
├── hooks/               # Custom React hooks
├── lib/                 # Utility functions
├── public/              # Static assets
├── scripts/             # Utility scripts
├── styles/              # Additional styles
├── package.json         # Frontend dependencies
├── tailwind.config.ts   # Tailwind CSS configuration
├── tsconfig.json        # TypeScript configuration
└── README.md           # This file
```

## 🔒 Security Considerations

### Development Mode
- Simple authentication (any email/password works)
- No HTTPS required
- Database stored locally

### Production Deployment
- Implement proper authentication system
- Use HTTPS
- Secure database connections
- Environment variable management
- Input validation and sanitization

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill processes using ports 3000 or 4000
   npx kill-port 3000 4000
   ```

2. **Database Errors**
   ```bash
   # Delete and recreate database
   rm backend/pharmacy.db
   npm run dev
   ```

3. **Dependencies Issues**
   ```bash
   # Clear cache and reinstall
   npm cache clean --force
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **TypeScript Errors**
   ```bash
   # Rebuild TypeScript
   npm run build
   ```

### Performance Issues
- Ensure you have sufficient RAM (8GB+ recommended)
- Close unnecessary browser tabs
- Restart the development server if it becomes slow

## 📊 Database Schema

### Tables
- **medicines** - Medicine inventory with stock levels
- **clients** - Customer information and credit balances
- **suppliers** - Supplier details and contact information

### Sample Data
The application includes sample medicine data that can be loaded for testing purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section above
- Review the documentation

## 🔄 Updates

To update the application:
```bash
git pull origin main
npm install
npm run dev
```

---

**Note**: This is a development version. For production use, implement proper security measures, authentication, and deployment configurations. 