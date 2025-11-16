import pandas as pd
import numpy as np
from prophet import Prophet
from sklearn.metrics import mean_absolute_error, mean_squared_error
import pickle
import os

def train_forecast_model(product_id):
    """
    Train Prophet model for demand forecasting
    """
    print(f"📈 Training Forecast Model for Product {product_id}...")
    
    # STEP 1: Load historical sales data
    data_dir = os.environ.get('DATA_DIR', '/app/data')
    sales_data = pd.read_csv(os.path.join(data_dir, 'sales_history.csv'), comment='#')
    product_sales = sales_data[sales_data['product_id'] == product_id].copy()
    
    # STEP 2: Prepare data for Prophet
    # Prophet requires 'ds' (date) and 'y' (value) columns
    df = pd.DataFrame({
        'ds': pd.to_datetime(product_sales['date']),
        'y': product_sales['quantity_sold']
    })
    
    # Add regressors (additional features)
    df['is_weekend'] = product_sales['is_weekend'].values
    df['is_holiday'] = product_sales['is_holiday'].values
    df['promotion'] = product_sales['promotion_active'].values
    
    print(f"✅ Loaded {len(df)} historical data points")
    
    # STEP 3: Initialize and configure Prophet
    model = Prophet(
        daily_seasonality=True,
        weekly_seasonality=True,
        yearly_seasonality=True,
        changepoint_prior_scale=0.05
    )
    
    # Add regressors
    model.add_regressor('is_weekend')
    model.add_regressor('is_holiday')
    model.add_regressor('promotion')
    
    # STEP 4: Train model
    print("🔄 Training Prophet model...")
    model.fit(df)
    
    # STEP 5: Make predictions for next 30 days
    future = model.make_future_dataframe(periods=30)
    future['is_weekend'] = future['ds'].dt.dayofweek.isin([5, 6]).astype(int)
    future['is_holiday'] = 0  # You'd need holiday calendar
    future['promotion'] = 0  # Assume no future promotions
    
    forecast = model.predict(future)
    
    # STEP 6: Evaluate on training data
    y_true = df['y'].values
    y_pred = forecast['yhat'][:len(df)].values
    
    mae = mean_absolute_error(y_true, y_pred)
    mse = mean_squared_error(y_true, y_pred)
    rmse = np.sqrt(mse)
    
    print(f"✅ MAE: {mae:.2f}")
    print(f"✅ RMSE: {rmse:.2f}")
    
    # STEP 7: Save model
    with open(f'models/forecast_{product_id}.pkl', 'wb') as f:
        pickle.dump(model, f)
    
    print("✅ Forecast model saved!")
    
    return model, forecast


if __name__ == '__main__':
    # Train for a sample product
    train_forecast_model('P001')