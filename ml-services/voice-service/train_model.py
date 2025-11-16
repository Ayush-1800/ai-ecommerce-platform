from transformers import AutoTokenizer, AutoModelForSequenceClassification
from transformers import Trainer, TrainingArguments
import pandas as pd
import torch
from torch.utils.data import Dataset
import os

class VoiceCommandDataset(Dataset):
    """Custom dataset for voice commands"""
    
    def __init__(self, texts, labels, tokenizer, max_length=128):
        self.encodings = tokenizer(
            texts, 
            truncation=True, 
            padding='max_length', 
            max_length=max_length,
            return_tensors='pt'
        )
        self.labels = torch.tensor(labels)
    
    def __getitem__(self, idx):
        item = {key: val[idx] for key, val in self.encodings.items()}
        item['labels'] = self.labels[idx]
        return item
    
    def __len__(self):
        return len(self.labels)


def train_nlp_model():
    """
    Train transformer model for intent classification
    """
    print("🎤 Training NLP Model for Voice Commands...")
    
    # STEP 1: Load training data (mounted into container)
    data_dir = os.environ.get('DATA_DIR', '/app/data')
    data = pd.read_csv(os.path.join(data_dir, 'voice_commands.csv'))
    
    # Intent mapping
    intent_map = {
        'filter_category': 0,
        'search_product': 1,
        'navigate_cart': 2,
        'recommend': 3,
        'filter_deals': 4
    }
    
    texts = data['command_text'].tolist()
    labels = data['intent'].map(intent_map).tolist()
    
    print(f"✅ Loaded {len(texts)} training examples")
    
    # STEP 2: Load pre-trained model
    model_name = 'distilbert-base-uncased'
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSequenceClassification.from_pretrained(
        model_name,
        num_labels=5  # Number of intent classes
    )
    
    # STEP 3: Create dataset
    dataset = VoiceCommandDataset(texts, labels, tokenizer)
    
    # STEP 4: Training configuration
    training_args = TrainingArguments(
        output_dir='./models/nlp_checkpoints',
        num_train_epochs=3,
        per_device_train_batch_size=16,
        save_steps=10_000,
        save_total_limit=2,
        logging_steps=100
    )
    
    # STEP 5: Train
    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=dataset
    )
    
    print("🔄 Training NLP model...")
    trainer.train()
    
    # STEP 6: Save model
    model.save_pretrained('./models/voice_nlp_model')
    tokenizer.save_pretrained('./models/voice_nlp_model')
    
    print("✅ NLP model saved!")


if __name__ == '__main__':
    train_nlp_model()