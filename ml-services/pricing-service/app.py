from flask import Flask, request, jsonify
from flask_cors import CORS
from models.dynamic_pricing import DynamicPricingModel

app = Flask(__name__)
CORS(app)

pricing_model = DynamicPricingModel()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'OK', 'service': 'pricing'}), 200

@app.route('/calculate', methods=['POST'])
def calculate_price():
    """
    Calculate dynamic price based on multiple factors
    """
    try:
        data = request.get_json()
        
        product_id = data.get('productId')
        base_price = float(data.get('basePrice', 0))
        demand = float(data.get('demand', 50))
        inventory = int(data.get('inventory', 50))
        competition = float(data.get('competition', 50))
        
        dynamic_price = pricing_model.calculate_price(
            base_price=base_price,
            demand=demand,
            inventory=inventory,
            competition=competition
        )
        
        return jsonify({
            'dynamicPrice': round(dynamic_price, 2),
            'basePrice': base_price,
            'factors': {
                'demand': demand,
                'inventory': inventory,
                'competition': competition
            }
        }), 200
        
    except Exception as e:
        print(f"Error calculating price: {str(e)}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8002, debug=True)