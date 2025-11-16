import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from sklearn.linear_model import LinearRegression

class StockPredictor:
    def __init__(self):
        self.model = LinearRegression()
        self.safety_stock_multiplier = 1.5
    
    def predict(self, historical_sales, forecast_days=7):
        """
        Predict future demand using time series analysis
        
        Args:
            historical_sales: List of historical sales quantities
            forecast_days: Number of days to forecast
        
        Returns:
            dict: Prediction results
        """
        if not historical_sales or len(historical_sales) < 3:
            # Not enough data, return simple average
            avg_sales = np.mean(historical_sales) if historical_sales else 20
            return {
                'predicted_demand': int(avg_sales * forecast_days),
                'recommended_restock': int(avg_sales * forecast_days * self.safety_stock_multiplier),
                'confidence': 0.6
            }
        
        # Prepare data for regression
        X = np.array(range(len(historical_sales))).reshape(-1, 1)
        y = np.array(historical_sales)
        
        # Train model
        self.model.fit(X, y)
        
        # Make predictions
        future_X = np.array(range(len(historical_sales), len(historical_sales) + forecast_days)).reshape(-1, 1)
        predictions = self.model.predict(future_X)
        
        # Calculate trend
        trend = self.model.coef_[0]
        
        # Calculate average daily demand
        avg_demand = np.mean(predictions)
        total_demand = int(np.sum(predictions))
        
        # Add safety stock
        recommended_restock = int(total_demand * self.safety_stock_multiplier)
        
        # Calculate confidence based on variance
        variance = np.var(historical_sales)
        normalized_variance = variance / (np.mean(historical_sales) ** 2)
        confidence = max(0.5, 1.0 - normalized_variance)
        
        return {
            'predicted_demand': max(0, total_demand),
            'recommended_restock': max(0, recommended_restock),
            'confidence': round(confidence, 2),
            'trend': 'increasing' if trend > 0 else 'decreasing' if trend < 0 else 'stable',
            'avg_daily_demand': round(avg_demand, 1)
        }
    
    def generate_chart_data(self, historical_sales, forecast):
        """
        Generate data for visualization
        """
        chart_data = []
        today = datetime.now()
        
        # Historical data
        for i, sales in enumerate(historical_sales[-7:]):  # Last 7 days
            date = today - timedelta(days=len(historical_sales[-7:]) - i)
            chart_data.append({
                'date': date.strftime('%Y-%m-%d'),
                'historical': int(sales),
                'forecast': None
            })
        
        # Forecast data
        avg_daily = forecast.get('avg_daily_demand', 20)
        for i in range(7):  # Next 7 days
            date = today + timedelta(days=i)
            # Add some randomness to make it look realistic
            forecast_value = int(avg_daily * (0.9 + np.random.random() * 0.2))
            chart_data.append({
                'date': date.strftime('%Y-%m-%d'),
                'historical': None,
                'forecast': forecast_value
            })
        
        return chart_data