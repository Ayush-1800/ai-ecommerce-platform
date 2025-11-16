# AI E-Commerce Platform - Complete Setup Guide

## 📋 Prerequisites

Before starting, ensure you have:
- Node.js v18+ installed
- Python 3.9+ installed
- MongoDB 6.0+ installed and running
- npm or yarn package manager
- pip (Python package manager)

## 🚀 Quick Start Guide

### Step 1: Clone and Setup Project Structure

```bash
# Create main project directory
mkdir ai-ecommerce-platform
cd ai-ecommerce-platform

# Create all required directories
mkdir -p frontend/src/{components/{Auth,User,Admin,Common},contexts,services,utils}
mkdir -p backend/src/{controllers,middleware,models,routes,services,config}
mkdir -p ml-services/{recommendation-service,pricing-service,forecasting-service,voice-service}/{models,utils}
mkdir -p database/{seeds,datasets}
```

### Step 2: Setup Frontend

```bash
cd frontend

# Initialize React app (if not using create-react-app)
npm init -y
npm install react react-dom react-router-dom axios lucide-react recharts

# Install dev dependencies
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Copy all frontend files from the artifacts provided
# Make sure to copy: package.json, src/*, public/*, tailwind.config.js, etc.
```

### Step 3: Setup Backend

```bash
cd ../backend

# Install dependencies
npm install express mongoose bcryptjs jsonwebtoken cors dotenv axios express-validator

# Install dev dependencies
npm install -D nodemon

# Create .env file
cp .env.example .env

# Edit .env with your configuration
```

### Step 4: Setup ML Services

```bash
cd ../ml-services

# Setup Recommendation Service
cd recommendation-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
mkdir -p models/saved_models

# Setup Pricing Service
cd ../pricing-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Setup Forecasting Service
cd ../forecasting-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Setup Voice Service
cd ../voice-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cd ../..
```

### Step 5: Setup Database

```bash
# Make sure MongoDB is running
mongod

# In a new terminal, seed the database
cd database/seeds
npm install mongoose bcryptjs dotenv
node seedData.js
```

### Step 6: Start All Services

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
# Should start on http://localhost:5000
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm start
# Should start on http://localhost:3000
```

#### Terminal 3 - ML Recommendation Service
```bash
cd ml-services/recommendation-service
source venv/bin/activate
python app.py
# Should start on http://localhost:8001
```

#### Terminal 4 - ML Pricing Service
```bash
cd ml-services/pricing-service
source venv/bin/activate
python app.py
# Should start on http://localhost:8002
```

#### Terminal 5 - ML Forecasting Service
```bash
cd ml-services/forecasting-service
source venv/bin/activate
python app.py
# Should start on http://localhost:8003
```

#### Terminal 6 - ML Voice Service
```bash
cd ml-services/voice-service
source venv/bin/activate
python app.py
# Should start on http://localhost:8004
```

## 🐳 Using Docker (Alternative)

If you prefer using Docker:

```bash
# From project root
docker-compose up --build

# This will start all services automatically
```

## ✅ Verify Installation

1. **Check Backend**: Visit http://localhost:5000/health
2. **Check Frontend**: Visit http://localhost:3000
3. **Check ML Services**:
   - Recommendation: http://localhost:8001/health
   - Pricing: http://localhost:8002/health
   - Forecasting: http://localhost:8003/health
   - Voice: http://localhost:8004/health

## 🔐 Test Credentials

### Admin Account
- **Email**: admin@ecommerce.com
- **Password**: admin123
- **Access**: Full admin dashboard and management features

### User Account
- **Email**: user@test.com
- **Password**: user123
- **Access**: Shopping, cart, orders

## 📂 File Checklist

Make sure you have created all these files:

### Frontend (React)
- [ ] package.json
- [ ] tailwind.config.js
- [ ] src/index.js
- [ ] src/App.jsx
- [ ] src/index.css
- [ ] All component files in src/components/
- [ ] All context files in src/contexts/
- [ ] All service files in src/services/
- [ ] All utility files in src/utils/

### Backend (Node.js)
- [ ] package.json
- [ ] .env
- [ ] src/server.js
- [ ] All model files in src/models/
- [ ] All controller files in src/controllers/
- [ ] All route files in src/routes/
- [ ] All middleware files in src/middleware/
- [ ] All service files in src/services/

### ML Services (Python)
- [ ] requirements.txt for each service
- [ ] app.py for each service
- [ ] Model files in models/ directory
- [ ] Dockerfile for each service

### Database
- [ ] seedData.js
- [ ] CSV dataset files

## 🎯 Features to Test

1. **Authentication**
   - Register new user
   - Login as user/admin
   - Logout

2. **User Features**
   - Browse products
   - Filter by category
   - Search products
   - Add to cart
   - View recommendations
   - Use voice assistant

3. **Admin Features**
   - View dashboard
   - Manage products (CRUD)
   - Dynamic pricing control
   - Stock forecasting
   - View analytics

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Make sure MongoDB is running
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # Mac
```

### Port Already in Use
```bash
# Find and kill process using the port
# Linux/Mac
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### ML Services Not Starting
```bash
# Make sure virtual environment is activated
source venv/bin/activate

# Reinstall requirements
pip install -r requirements.txt
```

### Frontend Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📞 Support

For issues or questions:
1. Check the console logs for error messages
2. Verify all services are running
3. Ensure MongoDB connection is active
4. Check .env file configuration

## 🎉 Success!

If everything is running correctly, you should see:
- Frontend at http://localhost:3000
- Backend at http://localhost:5000
- All ML services responding to health checks
- Ability to login and browse products

Happy coding! 🚀