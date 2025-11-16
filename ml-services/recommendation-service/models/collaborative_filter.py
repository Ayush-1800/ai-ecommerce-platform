import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from scipy.sparse import csr_matrix
import pickle
import os

class CollaborativeFilterModel:
    def __init__(self):
        self.user_item_matrix = None
        self.user_similarity = None
        self.item_similarity = None
        self.users = []
        self.products = []
        self.model_path = 'models/saved_models/collaborative_model.pkl'
        
        # Try to load existing model
        self.load_model()
    
    def train(self, interactions, products):
        """
        Train collaborative filtering model
        interactions: list of {userId, productId, rating, interaction_type}
        products: list of product dictionaries
        """
        print("Training collaborative filtering model...")
        
        # Create interaction matrix
        df = pd.DataFrame(interactions)
        
        # Convert interaction types to ratings
        interaction_weights = {
            'view': 1,
            'cart': 3,
            'purchase': 5,
            'wishlist': 2
        }
        
        if 'interaction_type' in df.columns:
            df['rating'] = df['interaction_type'].map(interaction_weights)
        elif 'rating' not in df.columns:
            df['rating'] = 3  # Default rating
        
        # Create pivot table
        self.users = df['userId'].unique().tolist()
        self.products = df['productId'].unique().tolist()
        
        user_item_matrix = df.pivot_table(
            index='userId',
            columns='productId',
            values='rating',
            fill_value=0
        )
        
        self.user_item_matrix = user_item_matrix
        
        # Calculate user similarity
        self.user_similarity = cosine_similarity(user_item_matrix)
        
        # Calculate item similarity
        self.item_similarity = cosine_similarity(user_item_matrix.T)
        
        # Save model
        self.save_model()
        
        print("Collaborative filtering model trained successfully")
    
    def recommend(self, user_id, limit=6):
        """
        Get recommendations for a user
        """
        if self.user_item_matrix is None:
            # Return popular items if no model
            return self._get_popular_items(limit)
        
        try:
            # User-based collaborative filtering
            user_idx = self.users.index(user_id)
            user_ratings = self.user_item_matrix.iloc[user_idx].values
            
            # Find similar users
            similar_users = self.user_similarity[user_idx]
            
            # Weighted average of similar users' ratings
            predictions = np.dot(similar_users, self.user_item_matrix.values)
            predictions = predictions / (np.abs(similar_users).sum() + 1e-8)
            
            # Get top N recommendations (exclude already rated items)
            already_rated = user_ratings > 0
            predictions[already_rated] = -1
            
            top_indices = np.argsort(predictions)[::-1][:limit]
            top_products = [self.products[idx] for idx in top_indices if predictions[idx] > 0]
            
            return top_products[:limit]
            
        except (ValueError, IndexError):
            # User not in training data, return popular items
            return self._get_popular_items(limit)
    
    def _get_popular_items(self, limit):
        """
        Get most popular items as fallback
        """
        if self.user_item_matrix is not None:
            popularity = self.user_item_matrix.sum(axis=0).sort_values(ascending=False)
            return popularity.index[:limit].tolist()
        return []
    
    def save_model(self):
        """Save model to disk"""
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        
        model_data = {
            'user_item_matrix': self.user_item_matrix,
            'user_similarity': self.user_similarity,
            'item_similarity': self.item_similarity,
            'users': self.users,
            'products': self.products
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
                
                self.user_item_matrix = model_data['user_item_matrix']
                self.user_similarity = model_data['user_similarity']
                self.item_similarity = model_data['item_similarity']
                self.users = model_data['users']
                self.products = model_data['products']
                
                print(f"Model loaded from {self.model_path}")
            except Exception as e:
                print(f"Error loading model: {e}")