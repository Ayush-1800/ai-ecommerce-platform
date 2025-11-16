# ============================================
# FILE: ml-services/recommendation-service/utils/data_processor.py
# ============================================

import numpy as np
import pandas as pd
from datetime import datetime
import json
import pickle
import os

class DataProcessor:
    """
    Comprehensive data processing utility for ML recommendation models.
    Handles user interactions, product features, and data transformations.
    """
    
    def __init__(self):
        self.interaction_weights = {
            'view': 1,
            'cart': 3,
            'purchase': 5,
            'wishlist': 2,
            'rating': 1  # per rating point
        }
    
    def process_interactions(self, interactions_data):
        """
        Process user-product interactions into training format.
        
        Args:
            interactions_data: List of interaction dicts or DataFrame
            
        Returns:
            DataFrame: Processed interactions with normalized ratings
        """
        # Convert to DataFrame if needed
        if isinstance(interactions_data, list):
            df = pd.DataFrame(interactions_data)
        else:
            df = interactions_data.copy()
        
        # Validate required columns
        required_columns = ['userId', 'productId']
        for col in required_columns:
            if col not in df.columns:
                raise ValueError(f"Missing required column: {col}")
        
        # Convert interaction types to ratings
        if 'rating' not in df.columns:
            if 'interaction_type' in df.columns:
                df['rating'] = df['interaction_type'].map(self.interaction_weights)
            else:
                df['rating'] = 3  # Default neutral rating
        
        # Handle explicit ratings
        if 'ratingValue' in df.columns:
            df['rating'] = df.apply(
                lambda row: row['ratingValue'] if pd.notna(row['ratingValue']) 
                else row.get('rating', 3), 
                axis=1
            )
        
        # Normalize ratings to 0-5 scale
        df['rating'] = df['rating'].clip(0, 5)
        
        # Add timestamp if not present
        if 'timestamp' not in df.columns:
            df['timestamp'] = datetime.now()
        
        # Convert timestamp to datetime
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        
        # Add recency weight (more recent = higher weight)
        if len(df) > 0:
            df['days_old'] = (datetime.now() - df['timestamp']).dt.days
            df['recency_weight'] = np.exp(-df['days_old'] / 30)  # 30-day decay
            df['weighted_rating'] = df['rating'] * df['recency_weight']
        
        return df
    
    def process_products(self, products_data):
        """
        Process product data for content-based filtering.
        
        Args:
            products_data: List of product dicts or DataFrame
            
        Returns:
            DataFrame: Processed products with features
        """
        # Convert to DataFrame if needed
        if isinstance(products_data, list):
            df = pd.DataFrame(products_data)
        else:
            df = products_data.copy()
        
        # Validate required columns
        if 'name' not in df.columns or 'category' not in df.columns:
            raise ValueError("Products must have 'name' and 'category' columns")
        
        # Handle missing values
        df['description'] = df.get('description', '').fillna('')
        df['brand'] = df.get('brand', '').fillna('Unknown')
        df['subcategory'] = df.get('subcategory', '').fillna('')
        
        # Extract and normalize numeric features
        numeric_features = ['basePrice', 'popularityScore', 'ratingAvg', 'totalReviews']
        for feature in numeric_features:
            if feature in df.columns:
                df[feature] = pd.to_numeric(df[feature], errors='coerce').fillna(0)
        
        # Normalize features to 0-1 range
        if 'basePrice' in df.columns:
            df['price_normalized'] = self._min_max_normalize(df['basePrice'])
        
        if 'popularityScore' in df.columns:
            df['popularity_normalized'] = self._min_max_normalize(df['popularityScore'])
        
        if 'ratingAvg' in df.columns:
            df['rating_normalized'] = df['ratingAvg'] / 5.0
        
        return df
    
    def create_user_item_matrix(self, interactions_df, products_df=None):
        """
        Create user-item interaction matrix for collaborative filtering.
        
        Args:
            interactions_df: Processed interactions DataFrame
            products_df: Optional products DataFrame for filtering
            
        Returns:
            tuple: (matrix, user_ids, product_ids)
        """
        # Use weighted ratings if available
        rating_column = 'weighted_rating' if 'weighted_rating' in interactions_df.columns else 'rating'
        
        # Create pivot table
        matrix = interactions_df.pivot_table(
            index='userId',
            columns='productId',
            values=rating_column,
            fill_value=0,
            aggfunc='sum'  # Aggregate multiple interactions
        )
        
        return matrix, matrix.index.tolist(), matrix.columns.tolist()
    
    def filter_sparse_data(self, matrix, min_user_interactions=2, min_product_interactions=2):
        """
        Filter out users and products with too few interactions.
        
        Args:
            matrix: User-item interaction matrix
            min_user_interactions: Minimum interactions per user
            min_product_interactions: Minimum interactions per product
            
        Returns:
            DataFrame: Filtered matrix
        """
        # Filter users with too few interactions
        user_interaction_counts = (matrix > 0).sum(axis=1)
        valid_users = user_interaction_counts >= min_user_interactions
        matrix = matrix[valid_users]
        
        # Filter products with too few interactions
        product_interaction_counts = (matrix > 0).sum(axis=0)
        valid_products = product_interaction_counts >= min_product_interactions
        matrix = matrix.loc[:, valid_products]
        
        return matrix
    
    def calculate_similarity_scores(self, features_matrix, metric='cosine'):
        """
        Calculate similarity scores between items.
        
        Args:
            features_matrix: Feature matrix (items x features)
            metric: Similarity metric ('cosine', 'euclidean', 'pearson')
            
        Returns:
            ndarray: Similarity matrix
        """
        if metric == 'cosine':
            from sklearn.metrics.pairwise import cosine_similarity
            return cosine_similarity(features_matrix)
        elif metric == 'euclidean':
            from sklearn.metrics.pairwise import euclidean_distances
            distances = euclidean_distances(features_matrix)
            # Convert distances to similarities (0 to 1)
            return 1 / (1 + distances)
        elif metric == 'pearson':
            return np.corrcoef(features_matrix)
        else:
            raise ValueError(f"Unknown metric: {metric}")
    
    def get_top_n_recommendations(self, scores, n=10, exclude_indices=None):
        """
        Get top N items based on scores.
        
        Args:
            scores: Array of scores
            n: Number of recommendations
            exclude_indices: List of indices to exclude
            
        Returns:
            list: Top N indices
        """
        scores = np.array(scores).flatten()
        
        # Exclude already interacted items
        if exclude_indices is not None:
            scores[exclude_indices] = -np.inf
        
        # Get top N indices
        top_indices = np.argsort(scores)[::-1][:n]
        
        # Filter out -inf scores
        top_indices = [idx for idx in top_indices if scores[idx] > -np.inf]
        
        return top_indices[:n]
    
    def _min_max_normalize(self, series):
        """Min-max normalization to 0-1 range."""
        min_val = series.min()
        max_val = series.max()
        
        if max_val == min_val:
            return series * 0 + 0.5
        
        return (series - min_val) / (max_val - min_val)
    
    def split_train_test(self, interactions_df, test_size=0.2, random_state=42):
        """
        Split interactions into train and test sets.
        
        Args:
            interactions_df: Interactions DataFrame
            test_size: Proportion of test data (0-1)
            random_state: Random seed for reproducibility
            
        Returns:
            tuple: (train_df, test_df)
        """
        from sklearn.model_selection import train_test_split
        
        # Stratify by userId if enough data
        stratify = interactions_df['userId'] if len(interactions_df) > 100 else None
        
        train_df, test_df = train_test_split(
            interactions_df,
            test_size=test_size,
            random_state=random_state,
            stratify=stratify
        )
        
        return train_df, test_df
    
    def calculate_metrics(self, predictions, actuals, k=10):
        """
        Calculate recommendation metrics (precision, recall, F1).
        
        Args:
            predictions: List of predicted item lists
            actuals: List of actual item lists
            k: Top-K for metrics
            
        Returns:
            dict: Metrics dictionary
        """
        precisions = []
        recalls = []
        
        for pred, actual in zip(predictions, actuals):
            pred_k = pred[:k]
            actual_set = set(actual)
            pred_set = set(pred_k)
            
            if len(actual_set) == 0:
                continue
            
            hits = len(pred_set & actual_set)
            
            precision = hits / len(pred_k) if len(pred_k) > 0 else 0
            recall = hits / len(actual_set) if len(actual_set) > 0 else 0
            
            precisions.append(precision)
            recalls.append(recall)
        
        avg_precision = np.mean(precisions) if precisions else 0
        avg_recall = np.mean(recalls) if recalls else 0
        
        f1 = 2 * (avg_precision * avg_recall) / (avg_precision + avg_recall) \
             if (avg_precision + avg_recall) > 0 else 0
        
        return {
            'precision@k': avg_precision,
            'recall@k': avg_recall,
            'f1@k': f1,
            'num_users': len(precisions)
        }
    
    def save_processed_data(self, data, filepath):
        """Save processed data to file (CSV or JSON)."""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        
        if isinstance(data, pd.DataFrame):
            data.to_csv(filepath, index=False)
        else:
            with open(filepath, 'w') as f:
                json.dump(data, f, indent=2, default=str)
        
        print(f"✅ Data saved to {filepath}")
    
    def load_processed_data(self, filepath):
        """Load processed data from file."""
        if not os.path.exists(filepath):
            raise FileNotFoundError(f"File not found: {filepath}")
        
        if filepath.endswith('.csv'):
            return pd.read_csv(filepath)
        else:
            with open(filepath, 'r') as f:
                return json.load(f)


def encode_categorical(df, column):
    """
    Encode categorical column using label encoding.
    
    Args:
        df: DataFrame
        column: Column name to encode
        
    Returns:
        tuple: (encoded_df, label_encoder)
    """
    from sklearn.preprocessing import LabelEncoder
    
    le = LabelEncoder()
    df[f'{column}_encoded'] = le.fit_transform(df[column].astype(str))
    return df, le


def create_feature_vectors(products_df, text_columns=['name', 'description', 'category']):
    """
    Create TF-IDF feature vectors from text columns.
    
    Args:
        products_df: Products DataFrame
        text_columns: List of text columns to vectorize
        
    Returns:
        tuple: (feature_vectors, tfidf_vectorizer)
    """
    from sklearn.feature_extraction.text import TfidfVectorizer
    
    # Combine text columns
    products_df['combined_text'] = products_df[text_columns].apply(
        lambda row: ' '.join(row.values.astype(str)), axis=1
    )
    
    # Create TF-IDF vectors
    tfidf = TfidfVectorizer(
        max_features=100,
        stop_words='english',
        ngram_range=(1, 2)  # Include bigrams
    )
    feature_vectors = tfidf.fit_transform(products_df['combined_text'])
    
    return feature_vectors, tfidf


def normalize_data(data, method='minmax'):
    """
    Normalize data using specified method.
    
    Args:
        data: Array-like data
        method: 'minmax', 'standard', or 'robust'
        
    Returns:
        ndarray: Normalized data
    """
    from sklearn.preprocessing import MinMaxScaler, StandardScaler, RobustScaler
    
    scalers = {
        'minmax': MinMaxScaler(),
        'standard': StandardScaler(),
        'robust': RobustScaler()
    }
    
    scaler = scalers.get(method, MinMaxScaler())
    return scaler.fit_transform(data.reshape(-1, 1)).flatten()


# Example usage
if __name__ == '__main__':
    print("🔧 Data Processor Utility - Test Run")
    
    processor = DataProcessor()
    
    # Sample interactions
    interactions = [
        {'userId': 'U1', 'productId': 'P1', 'interaction_type': 'view', 'timestamp': '2024-01-01'},
        {'userId': 'U1', 'productId': 'P2', 'interaction_type': 'purchase', 'timestamp': '2024-01-02'},
        {'userId': 'U2', 'productId': 'P1', 'interaction_type': 'cart', 'timestamp': '2024-01-03'},
    ]
    
    # Sample products
    products = [
        {'_id': 'P1', 'name': 'Product 1', 'category': 'Electronics', 'basePrice': 100, 'popularityScore': 85},
        {'_id': 'P2', 'name': 'Product 2', 'category': 'Grocery', 'basePrice': 50, 'popularityScore': 70},
    ]
    
    # Process data
    print("\n📊 Processing interactions...")
    interactions_df = processor.process_interactions(interactions)
    print(interactions_df)
    
    print("\n📦 Processing products...")
    products_df = processor.process_products(products)
    print(products_df)
    
    print("\n✅ Data processing test completed!")