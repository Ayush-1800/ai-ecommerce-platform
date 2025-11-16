#!/usr/bin/env bash
set -euo pipefail

echo "Ensuring ML services are running..."
docker compose up -d recommendation-service pricing-service forecasting-service voice-service

echo "\nTraining recommendation-service..."
docker compose exec -T recommendation-service python /app/train_model.py || {
  echo "recommendation-service training script not found or failed"; true;
}

echo "\nTraining pricing-service..."
docker compose exec -T pricing-service python /app/train_model.py || {
  echo "pricing-service training script not found or failed"; true;
}

echo "\nTraining forecasting-service..."
docker compose exec -T forecasting-service python /app/train_model.py || {
  echo "forecasting-service training script not found or failed"; true;
}

echo "\nTraining voice-service..."
docker compose exec -T voice-service python /app/train_model.py || {
  echo "voice-service training script not found or failed"; true;
}

echo "\nAll training jobs triggered. Check logs with: docker compose logs -f <service>"

#!/usr/bin/env bash
set -euo pipefail

# Ensure services are up
docker compose up -d recommendation-service pricing-service forecasting-service voice-service

echo "Training recommendation-service..."
docker compose exec -T recommendation-service python /app/train_model.py || true

echo "Training pricing-service..."
docker compose exec -T pricing-service python /app/train_model.py || true

echo "Training forecasting-service..."
docker compose exec -T forecasting

chmod +x ./train_all_ml.sh
./train_all_ml.sh