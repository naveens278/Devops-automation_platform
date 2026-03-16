# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Python 3.9+
- Port 5000 and 8080 available

### Step 1: Start Backend (Terminal 1)
```bash
cd backend
pip install -r requirements.txt
python app.py
```
✅ Backend running at: http://localhost:5000

### Step 2: Start Frontend (Terminal 2)
```bash
cd frontend
python -m http.server 8080
```
✅ Frontend running at: http://localhost:8080

### Step 3: Open Dashboard
- Open browser
- Visit: http://localhost:8080
- Click "Run Pipeline" button

## 🐳 Docker Quick Start

```bash
# Build
docker build -t devops-platform:latest -f docker/Dockerfile .

# Run
docker run -d -p 5000:5000 --name devops-app devops-platform:latest
docker run -d -p 8080:8080 -v $(pwd)/frontend:/app python:3.9-slim python -m http.server 8080

# Access
# Frontend: http://localhost:8080
# Backend: http://localhost:5000
```

## ☸️ Kubernetes Quick Start

```bash
# Deploy
kubectl apply -f k8s/deployment.yaml

# Check status
kubectl get pods -n devops-platform

# Access
kubectl port-forward -n devops-platform svc/devops-backend-service 5000:80
```

## 📊 Test Endpoints

```bash
# Health check
curl http://localhost:5000/health

# Get status
curl http://localhost:5000/api/status

# Run pipeline
curl -X POST http://localhost:5000/api/run

# Frontend
curl http://localhost:8080
```

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port already in use | Change port in app.py or kill existing process |
| Flask not found | Run: `pip install -r backend/requirements.txt` |
| Frontend shows offline | Ensure backend is running on port 5000 |
| Docker build fails | Check Python 3.9 image availability |

## 📞 Need Help?

1. Check the full README.md
2. Review logs: `docker logs` or `kubectl logs`
3. Verify connectivity: `curl localhost:5000/health`
