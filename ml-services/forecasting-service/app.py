from flask import Flask, request, jsonify
from flask_cors import CORS
from models.stock_predictor import StockPredictor
from datetime import datetime, timedelta

app = Flask(__name__)
CORS(app)

predictor = StockPredictor()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'OK', 'service': 'forecasting'}), 200

@app.route('/predict', methods=['POST'])
def predict_demand():
    """
    Predict future demand and recommend restocking
    """
    try:
        data = request.get_json()
        
        product_id = data.get('productId')
        days = int(data.get('days', 30))
        
        # Get historical sales data (mock for now)
        historical_sales = [
            45, 52, 48, 55, 60, 58, 65,  # Last 7 days
            50, 54, 49, 57, 62, 61, 68,  # Week before
            48, 51, 47, 53, 59, 56, 63   # 3 weeks ago
        ]
        
        forecast = predictor.predict(historical_sales, days)
        
        # Generate chart data
        chart_data = predictor.generate_chart_data(historical_sales, forecast)
        
        return jsonify({
            'predictedDemand': forecast['predicted_demand'],
            'recommendedRestock': forecast['recommended_restock'],
            'confidence': forecast['confidence'],
            'chartData': chart_data
        }), 200
        
    except Exception as e:
        print(f"Error in forecasting: {str(e)}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8003, debug=True)