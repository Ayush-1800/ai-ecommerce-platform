# AI E-Commerce Platform - Complete File Structure

```
ai-ecommerce-platform/
│
├── frontend/                          # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── User/----+userpage.jsx
│   │   │   │   ├── ProductCard.jsx
│   │   │   │   ├── ProductList.jsx
│   │   │   │   ├── Cart.jsx
│   │   │   │   ├── Recommendations.jsx
│   │   │   │   └── VoiceAssistant.jsx
│   │   │   ├── Admin/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── ProductManager.jsx
│   │   │   │   ├── PricingControl.jsx
│   │   │   │   ├── StockPredictor.jsx
│   │   │   │   └── Analytics.jsx-------
│   │   │   └── Common/
│   │   │       ├── Header.jsx
│   │   │       ├── Footer.jsx
│   │   │       └── Loading.jsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   └── voiceService.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env
│
├── backend/                           # Node.js Backend
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── cartController.js
│   │   │   └── orderController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── adminAuth.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Product.js
│   │   │   ├── Cart.js
│   │   │   └── Order.js
│   │   ├── routes/---+admin.js
│   │   │   ├── auth.js
│   │   │   ├── products.js
│   │   │   ├── cart.js
│   │   │   ├── orders.js
│   │   │   └── ml.js
│   │   ├── services/
│   │   │   ├── mlService.js          # Communicates with Python ML services
│   │   │   └── databaseService.js----
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── config.js
│   │   ├── utils/
│   │   │   └── helpers.js----
│   │   └── server.js
│   ├── package.json
│   └── .env
│
├── ml-services/                       # Python ML Microservices
│   ├── recommendation-service/
│   │   ├── app.py
│   │   ├── models/
│   │   │   ├── collaborative_filter.py
│   │   │   └── content_based.py
│   │   ├── utils/
│   │   │   └── data_processor.py----
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   ├── pricing-service/
│   │   ├── app.py
│   │   ├── models/
│   │   │   └── dynamic_pricing.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   ├── forecasting-service/
│   │   ├── app.py
│   │   ├── models/
│   │   │   └── stock_predictor.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   └── voice-service/
│       ├── app.py
│       ├── models/
│       │   └── nlp_processor.py
│       ├── requirements.txt
│       └── Dockerfile
│
├── database/
│   ├── seeds/
│   │   ├── products.json---
│   │   └── users.json---
│   └── migrations/----
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 📝 Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- MongoDB or PostgreSQL
- Docker (optional, for ML services)

### Installation Steps

```bash
# 1. Clone the repository
git clone <your-repo>
cd ai-ecommerce-platform

# 2. Setup Frontend
cd frontend
npm install
npm install react react-dom react-router-dom
npm install axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 3. Setup Backend
cd ../backend
npm install
npm install express mongoose bcryptjs jsonwebtoken cors dotenv
npm install axios

# 4. Setup ML Services
cd ../ml-services

# Recommendation Service
cd recommendation-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Repeat for other services...

# 5. Start Services
# Terminal 1 - Frontend
cd frontend
npm start

# Terminal 2 - Backend
cd backend
npm run dev

# Terminal 3 - ML Recommendation Service
cd ml-services/recommendation-service
python app.py

# Terminal 4 - ML Pricing Service
cd ml-services/pricing-service
python app.py

# Terminal 5 - ML Forecasting Service
cd ml-services/forecasting-service
python app.py

# Terminal 6 - ML Voice Service
cd ml-services/voice-service
python app.py
```

---

## 🔧 Configuration Files

### Environment Variables

**frontend/.env**
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ML_URL=http://localhost:8000
```

**backend/.env**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-ecommerce
JWT_SECRET=your-secret-key-here
ML_RECOMMEND_URL=http://localhost:8001
ML_PRICING_URL=http://localhost:8002
ML_FORECAST_URL=http://localhost:8003
ML_VOICE_URL=http://localhost:8004
```

---

## 📦 Package.json Files

### frontend/package.json
```json
{
  "name": "ai-ecommerce-frontend",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.2",
    "lucide-react": "^0.294.0",
    "recharts": "^2.10.3"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  },
  "devDependencies": {
    "tailwindcss": "^3.3.6",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32"
  }
}
```

### backend/package.json
```json
{
  "name": "ai-ecommerce-backend",
  "version": "1.0.0",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.3",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "axios": "^1.6.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

---

## 🐍 Python Requirements

### ml-services/recommendation-service/requirements.txt
```
flask==3.0.0
flask-cors==4.0.0
numpy==1.26.2
pandas==2.1.4
scikit-learn==1.3.2
lightfm==1.17
```

### ml-services/pricing-service/requirements.txt
```
flask==3.0.0
flask-cors==4.0.0
numpy==1.26.2
pandas==2.1.4
scikit-learn==1.3.2
```

### ml-services/forecasting-service/requirements.txt
```
flask==3.0.0
flask-cors==4.0.0
numpy==1.26.2
pandas==2.1.4
prophet==1.1.5
statsmodels==0.14.1
```

### ml-services/voice-service/requirements.txt
```
flask==3.0.0
flask-cors==4.0.0
transformers==4.36.0
torch==2.1.2
```

---

## 🚀 Docker Setup (Optional)

### docker-compose.yml
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7.0
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    depends_on:
      - mongodb
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/ai-ecommerce

  recommendation-service:
    build: ./ml-services/recommendation-service
    ports:
      - "8001:8001"

  pricing-service:
    build: ./ml-services/pricing-service
    ports:
      - "8002:8002"

  forecasting-service:
    build: ./ml-services/forecasting-service
    ports:
      - "8003:8003"

  voice-service:
    build: ./ml-services/voice-service
    ports:
      - "8004:8004"

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

---

## 📚 Next Steps

1. I'll provide the complete code for each file
2. Start with authentication system
3. Build product management
4. Implement ML services
5. Add voice assistant
6. Create admin dashboard

Would you like me to start generating the complete code for specific files?







# AI-Powered E-Commerce Platform

A full-stack AI-powered e-commerce platform featuring dynamic pricing, smart recommendations, voice assistant, and predictive restocking.

## 🚀 Features

### User Features
- **Smart Product Recommendations**: AI-powered collaborative and content-based filtering
- **Dynamic Pricing**: Real-time price optimization based on demand, inventory, and competition
- **Voice Assistant**: Natural language product search and navigation
- **Multi-Category Shopping**: Electronics, Grocery, and Daily Usage items
- **Shopping Cart & Checkout**: Complete order management

### Admin Features
- **Product Management**: CRUD operations for inventory
- **Pricing Analytics**: Real-time pricing insights and controls
- **Stock Prediction**: ML-based demand forecasting
- **Sales Dashboard**: Comprehensive analytics and reports
- **User Management**: Admin and user role management

## 🏗️ Architecture

```
Frontend (React + Tailwind)
    ↓
Backend API (Node.js + Express)
    ↓
Python ML Microservices (Flask)
    ├── Recommendation Service (Port 8001)
    ├── Dynamic Pricing Service (Port 8002)
    ├── Forecasting Service (Port 8003)
    └── Voice NLP Service (Port 8004)
    ↓
MongoDB Database
```

## 📋 Prerequisites

- Node.js v18+
- Python 3.9+
- MongoDB 6.0+
- npm or yarn
- pip

## 🔧 Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd ai-ecommerce-platform
```

### 2. Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your configuration
```

### 3. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
```

### 4. Setup ML Services
```bash
cd ml-services

# Recommendation Service
cd recommendation-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Repeat for other services
```

### 5. Setup Database
```bash
# Start MongoDB
mongod

# Import seed data (optional)
cd database/seeds
mongoimport --db ai-ecommerce --collection products --file products.json --jsonArray
```

## 🚀 Running the Application

### Using npm scripts (Recommended)
```bash
# Install concurrently for parallel execution
npm install -g concurrently

# Run all services
npm run dev:all
```

### Manual Start
```bash
# Terminal 1 - Frontend
cd frontend
npm start

# Terminal 2 - Backend
cd backend
npm run dev

# Terminal 3 - ML Recommendation
cd ml-services/recommendation-service
source venv/bin/activate
python app.py

# Terminal 4 - ML Pricing
cd ml-services/pricing-service
source venv/bin/activate
python app.py

# Terminal 5 - ML Forecasting
cd ml-services/forecasting-service
source venv/bin/activate
python app.py

# Terminal 6 - ML Voice
cd ml-services/voice-service
source venv/bin/activate
python app.py
```

### Using Docker
```bash
docker-compose up --build
```

### Docker Compose + Seeding (recommended)

If you're running the full stack with Docker Compose, use the following commands from the repository root to build/start services, seed the database (this script hashes passwords) and verify the backend and login.

1) Build and start services (detached):

```bash
docker compose up --build -d
```

2) Seed the database from inside the backend container (this will clear users/products and insert hashed passwords):

```bash
# Run the seed script inside the backend container (compose service name: backend)
docker exec -it $(docker compose ps -q backend) npm run seed
```

3) Verify the backend health and a sample login (use the seeded admin credentials):

```bash
curl -i http://localhost:5001/health

curl -i -X POST http://localhost:5001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@ecommerce.com","password":"admin123"}'
```

If the login returns JSON with `success: true` and a `token`, the auth flow is working end-to-end.


## 🔑 Default Credentials

### Admin Account
- Email: admin@ecommerce.com
- Password: admin123

### Test User Account
- Email: user@test.com
- Password: user123

## 📊 ML Models

### Recommendation Engine
- **Algorithm**: Collaborative Filtering (LightFM)
- **Features**: User behavior, product categories, ratings
- **Training**: Automatic retraining every 24 hours

### Dynamic Pricing
- **Algorithm**: Multi-factor pricing optimization
- **Factors**: Demand, inventory levels, competition, seasonality
- **Update Frequency**: Real-time

### Demand Forecasting
- **Algorithm**: ARIMA + Prophet
- **Features**: Historical sales, trends, seasonality
- **Prediction Window**: 7-30 days

### Voice Assistant
- **Model**: Transformer-based NLP (DistilBERT)
- **Capabilities**: Product search, navigation, cart management
- **Languages**: English

## 🌐 API Endpoints

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- GET `/api/auth/me` - Get current user

### Products
- GET `/api/products` - Get all products
- GET `/api/products/:id` - Get product by ID
- POST `/api/products` - Create product (Admin)
- PUT `/api/products/:id` - Update product (Admin)
- DELETE `/api/products/:id` - Delete product (Admin)

### ML Services
- POST `/api/ml/recommend` - Get recommendations
- POST `/api/ml/pricing` - Calculate dynamic price
- POST `/api/ml/forecast` - Predict stock demand
- POST `/api/ml/voice` - Process voice command

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
npm test

# ML Services tests
cd ml-services/recommendation-service
pytest
```

## 📦 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
vercel deploy
```

### Backend (Render/Railway)
```bash
cd backend
# Follow platform-specific deployment guide
```

### ML Services (Docker + Cloud Run)
```bash
cd ml-services
docker build -t recommendation-service ./recommendation-service
# Push to container registry and deploy
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

MIT License - see LICENSE file for details

## 👥 Team

- Frontend Development
- Backend Development
- ML Engineering
- DevOps

## 📞 Support

For issues and questions:
- GitHub Issues: [repository-url]/issues
- Email: support@ecommerce.com