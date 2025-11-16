import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pickle
import os

class ContentBasedModel:
    def __init__(self):
        self.product_features = None
        self.product_similarity = None
        self.products_df = None
        self.model_path = 'models/saved_models/content_based_model.pkl'
        
        self.load_model()
    
    def train(self, products):
        """
        Train content-based filtering model
        products: list of product dictionaries
        """
        print("Training content-based filtering model...")
        
        self.products_df = pd.DataFrame(products)
        
        # Create feature vectors from product metadata
        if 'description' not in self.products_df.columns:
            self.products_df['description'] = ''
        
        # Combine text features
        self.products_df['combined_features'] = (
            self.products_df['name'].fillna('') + ' ' +
            self.products_df['category'].fillna('') + ' ' +
            self.products_df['subcategory'].fillna('') + ' ' +
            self.products_df['brand'].fillna('') + ' ' +
            self.products_df['description'].fillna('')
        )
        
        # TF-IDF vectorization
        tfidf = TfidfVectorizer(stop_words='english', max_features=100)
        self.product_features = tfidf.fit_transform(self.products_df['combined_features'])
        
        # Calculate product similarity
        self.product_similarity = cosine_similarity(self.product_features)
        
        self.save_model()
        
        print("Content-based filtering model trained successfully")
    
    def recommend(self, user_id, limit=6, based_on_product=None):
        """
        Get recommendations based on product similarity
        """
        if self.products_df is None or len(self.products_df) == 0:
            return []
        
        if based_on_product:
            # Find similar products
            try:
                idx = self.products_df[self.products_df['_id'] == based_on_product].index[0]
                similar_products = list(enumerate(self.product_similarity[idx]))
                similar_products = sorted(similar_products, key=lambda x: x[1], reverse=True)
                
                # Get top N similar products (exclude the product itself)
                product_indices = [i[0] for i in similar_products[1:limit+1]]
                return self.products_df.iloc[product_indices]['_id'].tolist()
                
            except (IndexError, KeyError):
                pass
        
        # Return popular products from each category
        recommendations = []
        categories = self.products_df['category'].unique()
        
        per_category = max(1, limit // len(categories))
        
        for category in categories:
            category_products = self.products_df[
                self.products_df['category'] == category
            ].sort_values('popularityScore', ascending=False)
            
            recommendations.extend(
                category_products['_id'].head(per_category).tolist()
            )
            
            if len(recommendations) >= limit:
                break
        
        return recommendations[:limit]
    
    def save_model(self):
        """Save model to disk"""
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        
        model_data = {
            'product_features': self.product_features,
            'product_similarity': self.product_similarity,
            'products_df': self.products_df
        }
        
        with open(self.model_path, 'wb') as f:
            pickle.dump(model_data, f)
        
        print(f"Model saved to {self.model_path}")
    
    def load_model(self):
        """Load model from disk"""
        if os.path.exists(self.model_path):
            try:
                with open(self.model_path, 'rb') as f:
                    model_data = pickle.load(f)
                
                self.product_features = model_data['product_features']
                self.product_similarity = model_data['product_similarity']
                self.products_df = model_data['products_df']
                
                print(f"Model loaded from {self.model_path}")
            except Exception as e:
                print(f"Error loading model: {e}")