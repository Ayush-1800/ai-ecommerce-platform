import pandas as pd
import numpy as np
from lightfm import LightFM
from lightfm.data import Dataset
from lightfm.evaluation import precision_at_k, recall_at_k
import pickle
import os

def train_recommendation_model():
    """
    Train collaborative filtering recommendation model
    """
    print("🎯 Training Recommendation Model...")
    
    # STEP 1: Load your actual user interaction data
    # Prefer mounted dataset directory inside container
    data_dir = os.environ.get('DATA_DIR', '/app/data')
    interactions_path = os.path.join(data_dir, 'user_interactions.csv')
    products_path = os.path.join(data_dir, 'product_data.csv')
    interactions = pd.read_csv(interactions_path, comment='#')
    products = pd.read_csv(products_path, comment='#')
    
    print(f"✅ Loaded {len(interactions)} interactions")
    print(f"✅ Loaded {len(products)} products")
    
    # STEP 2: Prepare data for LightFM
    dataset = Dataset()
    # Align to dataset columns
    user_col = 'user_id'
    item_col = 'product_id'
    rating_col = 'rating'
    dataset.fit(
        users=interactions[user_col].astype(str).unique(),
        items=interactions[item_col].astype(str).unique()
    )
    
    # STEP 3: Build interaction matrix
    (interactions_matrix, weights) = dataset.build_interactions(
        ((str(row[user_col]), str(row[item_col]), float(row.get(rating_col, 3.0)))
         for _, row in interactions.iterrows())
    )
    
    print(f"✅ Built interaction matrix: {interactions_matrix.shape}")
    
    # STEP 4: Train LightFM model
    model = LightFM(
        loss='warp',  # Weighted Approximate-Rank Pairwise
        no_components=30,  # Number of latent factors
        learning_rate=0.05,
        random_state=42
    )
    
    print("🔄 Training model (this may take a few minutes)...")
    model.fit(
        interactions_matrix,
        epochs=30,
        num_threads=4,
        verbose=True
    )
    
    # STEP 5: Evaluate model
    train_precision = precision_at_k(model, interactions_matrix, k=5).mean()
    train_recall = recall_at_k(model, interactions_matrix, k=5).mean()
    
    print(f"✅ Training Precision@5: {train_precision:.4f}")
    print(f"✅ Training Recall@5: {train_recall:.4f}")
    
    # STEP 6: Save trained model
    os.makedirs('models/saved_models', exist_ok=True)
    
    with open('models/saved_models/lightfm_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    
    with open('models/saved_models/dataset.pkl', 'wb') as f:
        pickle.dump(dataset, f)
    
    print("✅ Model saved successfully!")
    
    return model, dataset


def test_recommendations(model, dataset, user_id, n=10):
    """
    Test recommendations for a specific user
    """
    user_idx = dataset.mapping()[0].get(user_id)
    if user_idx is None:
        print(f"❌ User {user_id} not found")
        return
    
    n_users, n_items = dataset.interactions_shape()
    scores = model.predict(user_idx, np.arange(n_items))
    top_items = np.argsort(-scores)[:n]
    
    # Get product IDs
    item_id_map = {v: k for k, v in dataset.mapping()[2].items()}
    recommended_products = [item_id_map.get(i, 'unknown') for i in top_items]
    
    print(f"\n🎯 Top {n} recommendations for user {user_id}:")
    for i, product_id in enumerate(recommended_products, 1):
        print(f"  {i}. Product ID: {product_id} (score: {scores[top_items[i-1]]:.4f})")


if __name__ == '__main__':
    # Train the model
    model, dataset = train_recommendation_model()
    
    # Test with a sample user
    test_recommendations(model, dataset, 'U001', n=10)