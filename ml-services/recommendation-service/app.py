from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from models.collaborative_filter import CollaborativeFilterModel
from models.content_based import ContentBasedModel
import os

app = Flask(__name__)
CORS(app)

# Initialize models
collaborative_model = CollaborativeFilterModel()
content_based_model = ContentBasedModel()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'OK', 'service': 'recommendation'}), 200

@app.route('/recommend', methods=['POST'])
def get_recommendations():
    """
    Get product recommendations for a user
    """
    try:
        data = request.get_json()
        user_id = data.get('userId', 'anonymous')
        limit = data.get('limit', 6)
        
        # Try collaborative filtering first
        try:
            recommendations = collaborative_model.recommend(user_id, limit)
        except Exception as e:
            print(f"Collaborative filtering failed: {e}")
            # Fallback to content-based
            recommendations = content_based_model.recommend(user_id, limit)
        
        return jsonify({
            'recommendations': recommendations,
            'method': 'collaborative_filtering'
        }), 200
        
    except Exception as e:
        print(f"Error in recommendation: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/train', methods=['POST'])
def train_model():
    """
    Train the recommendation model with new data
    """
    try:
        data = request.get_json()
        interactions = data.get('interactions', [])
        products = data.get('products', [])
        
        collaborative_model.train(interactions, products)
        content_based_model.train(products)
        
        return jsonify({'message': 'Model trained successfully'}), 200
        
    except Exception as e:
        print(f"Error in training: {str(e)}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8001, debug=True)