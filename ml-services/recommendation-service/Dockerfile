FROM python:3.9-slim

WORKDIR /app

# Install build dependencies required for some packages (lightfm, scipy, etc.)
RUN apt-get update && \
			apt-get install -y --no-install-recommends \
				build-essential \
				gcc \
				g++ \
				gfortran \
				python3-dev \
				libopenblas-dev \
				liblapack-dev \
				ca-certificates \
				wget && \
		rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
# Use pip to install Python deps
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p models/saved_models

EXPOSE 8001

CMD ["python", "app.py"]