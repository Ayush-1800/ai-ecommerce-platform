import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
import pickle
import os

def train_pricing_model():
    """
    Train ML model for dynamic pricing
    """
    print("💰 Training Pricing Model...")
    
    # STEP 1: Load historical pricing data (mounted into container)
    data_dir = os.environ.get('DATA_DIR', '/app/data')
    pricing_data_path = os.path.join(data_dir, 'pricing_factors.csv')
    pricing_data = pd.read_csv(pricing_data_path, comment='#')
    
    # STEP 2: Prepare features
    # Encode market_trend to numeric if present
    if 'market_trend' in pricing_data.columns:
        trend_map = {'falling': -1, 'stable': 0, 'rising': 1}
        pricing_data['market_trend_num'] = pricing_data['market_trend'].map(trend_map).fillna(0)
    else:
        pricing_data['market_trend_num'] = 0

    features = ['demand_score', 'inventory_level', 'competitor_price', 
                'cost_price', 'market_trend_num', 'season_factor']
    
    # If any feature is missing, fill with zeros to allow demo training
    for col in features:
        if col not in pricing_data.columns:
            pricing_data[col] = 0

    X = pricing_data[features]
    # Create a synthetic target if 'optimal_price' not present
    if 'optimal_price' in pricing_data.columns:
        y = pricing_data['optimal_price']
    else:
        # Simple heuristic: base on competitor, cost, demand, inventory
        y = (
            0.6 * pricing_data['competitor_price']
            + 0.4 * (pricing_data['cost_price'] + 0.15 * pricing_data['cost_price'])
            + 0.002 * pricing_data['demand_score']
            - 0.001 * pricing_data['inventory_level']
        )
    
    # STEP 3: Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    print(f"✅ Training set: {len(X_train)} samples")
    print(f"✅ Test set: {len(X_test)} samples")
    
    # STEP 4: Train Random Forest model
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=10,
        random_state=42,
        n_jobs=-1
    )
    
    print("🔄 Training model...")
    model.fit(X_train, y_train)
    
    # STEP 5: Evaluate
    y_pred = model.predict(X_test)
    mse = mean_squared_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print(f"✅ MSE: {mse:.4f}")
    print(f"✅ R² Score: {r2:.4f}")
    
    # Feature importance
    importance = pd.DataFrame({
        'feature': features,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print("\n📊 Feature Importance:")
    print(importance)
    
    # STEP 6: Save model
    with open('models/pricing_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    
    print("✅ Pricing model saved!")
    
    return model


if __name__ == '__main__':
    train_pricing_model()