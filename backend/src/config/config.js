module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpire: process.env.JWT_EXPIRE || '30d',
  mlServices: {
    recommend: process.env.ML_RECOMMEND_URL || 'http://localhost:8001',
    pricing: process.env.ML_PRICING_URL || 'http://localhost:8002',
    forecast: process.env.ML_FORECAST_URL || 'http://localhost:8003',
    voice: process.env.ML_VOICE_URL || 'http://localhost:8004'
  },
  nodeEnv: process.env.NODE_ENV || 'development'
};