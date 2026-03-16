#!/bin/bash

# DevOps Automation Platform - Setup Script

echo "≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡"
echo "  DevOps Automation Platform"
echo "  Quick Setup Script"
echo "≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡"
echo ""

# Check Python
echo "✓ Checking Python..."
if ! command -v python3 &> /dev/null; then
    echo "✗ Python 3 not found. Please install Python 3.9+"
    exit 1
fi
python3 --version

# Create virtual environment
echo ""
echo "✓ Setting up Python environment..."
python3 -m venv venv
source venv/bin/activate 2>/dev/null || . venv/Scripts/activate

# Install dependencies
echo "✓ Installing dependencies..."
pip install -r backend/requirements.txt

# Check Docker
echo ""
echo "✓ Checking Docker..."
if ! command -v docker &> /dev/null; then
    echo "⚠ Docker not found. Please install Docker for containerization."
else
    docker --version
    
    # Build Docker image
    echo ""
    echo "✓ Building Docker image..."
    docker build -t devops-platform:latest -f docker/Dockerfile .
fi

# Check kubectl
echo ""
echo "✓ Checking Kubernetes..."
if ! command -v kubectl &> /dev/null; then
    echo "⚠ kubectl not found. Install for Kubernetes deployment."
else
    kubectl version --client
fi

echo ""
echo "✓ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Backend:   cd backend && python app.py"
echo "2. Frontend:  cd frontend && python -m http.server 8080"
echo "3. Docker:    docker run -p 5000:5000 devops-platform:latest"
echo "4. K8s:       kubectl apply -f k8s/deployment.yaml"
echo ""
