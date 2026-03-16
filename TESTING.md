# Installation & Testing Guide

## 🖥️ System Requirements

### Minimum
- **OS:** Windows, macOS, or Linux
- **RAM:** 4 GB
- **Disk:** 2 GB free space
- **Python:** 3.9+
- **Docker:** 20.10+ (optional for local dev)

### Recommended
- **RAM:** 8 GB+
- **CPU:** 4 cores+
- **Docker:** Latest version
- **Kubernetes:** 1.24+
- **IDE:** VS Code with Python extension

## 📦 Installation Steps

### 1. Prerequisites Installation

#### Windows
```powershell
# Install Python 3.9+
# Download from: https://www.python.org/downloads/

# Install Docker Desktop
# Download from: https://www.docker.com/products/docker-desktop

# Install kubectl (for Kubernetes)
# Download from: https://kubernetes.io/docs/tasks/tools/
```

#### macOS
```bash
# Using Homebrew
brew install python@3.9
brew install docker
brew install kubectl
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install python3.9 python3-pip
sudo apt install docker.io
sudo apt install kubectl
```

### 2. Repository Setup

```bash
# Clone or download the project
cd devops-automation-platform

# Verify structure
ls -la  # or dir on Windows
```

### 3. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Verify installation
python -c "import flask; print(f'Flask {flask.__version__}')"
```

### 4. Frontend Setup

```bash
# No additional installation needed
# Frontend uses only HTML5, CSS3, and JavaScript
# All assets are in the frontend/ directory
```

### 5. Docker Setup (Optional)

```bash
# Build Docker image
docker build -t devops-platform:latest -f docker/Dockerfile .

# Verify image
docker images | grep devops-platform

# Test image
docker run -it --rm devops-platform:latest python --version
```

## 🧪 Testing & Verification

### Test 1: Backend Health Check

**Local Test:**
```bash
# Start backend
cd backend
python app.py

# In another terminal
curl http://localhost:5000/health
```

**Expected Output:**
```json
{"status":"healthy","timestamp":"2026-03-11T22:41:52.005016"}
```

### Test 2: API Endpoints

```bash
# Root endpoint
curl http://localhost:5000/

# Status endpoint
curl http://localhost:5000/api/status

# Trigger pipeline
curl -X POST http://localhost:5000/api/run

# Get builds
curl http://localhost:5000/api/builds
```

### Test 3: Frontend Accessibility

**Local Test:**
```bash
cd frontend
python -m http.server 8080
```

**Browser Test:**
- Open: http://localhost:8080
- Expected: Professional dashboard loads
- Check: All UI elements visible
- Check: Navigation bar present
- Check: Buttons clickable
- Check: No console errors

### Test 4: Frontend-Backend Integration

**Manual Test:**
1. Open frontend at http://localhost:8080
2. Ensure backend runs on http://localhost:5000
3. Check server status indicator (should show Online)
4. Click "Run Pipeline" button
5. Verify: Dashboard updates with build info
6. Verify: Pipeline stages animate
7. Verify: Build history updates

### Test 5: Docker Build Verification

```bash
# Build image
docker build -t devops-platform:test -f docker/Dockerfile .

# Check image created
docker images | grep devops-platform

# Run container
docker run -d -p 5000:5000 --name test-devops devops-platform:test

# Test endpoint
curl http://localhost:5000/health

# Stop and clean
docker stop test-devops
docker rm test-devops
```

### Test 6: Docker Compose Verification

```bash
# Start services
docker-compose up -d

# Verify services
docker-compose ps

# Test backend
curl http://localhost:5000/api/status

# Test frontend  
curl http://localhost:8080 | head -20

# Stop services
docker-compose down
```

### Test 7: Kubernetes Verification (if cluster available)

```bash
# Deploy
kubectl apply -f k8s/deployment.yaml

# Check deployment
kubectl get deployment -n devops-platform

# Check pods
kubectl get pods -n devops-platform

# Check service
kubectl get svc -n devops-platform

# Port forward
kubectl port-forward -n devops-platform svc/devops-backend-service 5000:80

# Test
curl http://localhost:5000/

# Cleanup
kubectl delete -f k8s/deployment.yaml
```

## ✅ Verification Checklist

### Development Environment
- [ ] Python 3.9+ installed and running
- [ ] Backend starts without errors
- [ ] Frontend serves on port 8080
- [ ] Backend API on port 5000
- [ ] No port conflicts

### Backend Functionality
- [ ] GET / returns API info
- [ ] GET /health returns status
- [ ] GET /api/status returns pipeline status
- [ ] POST /api/run returns build info
- [ ] GET /api/builds returns history
- [ ] CORS headers present in responses

### Frontend Functionality
- [ ] Dashboard loads completely
- [ ] Navigation bar visible
- [ ] All status cards display
- [ ] Buttons responsive
- [ ] Run Pipeline button functional
- [ ] Status updates in real-time
- [ ] Pipeline stages animate
- [ ] Build history table works
- [ ] Logs viewer shows content
- [ ] Mobile responsive

### Docker
- [ ] Image builds successfully
- [ ] Image runs without errors
- [ ] Container responds to health check
- [ ] Port 5000 accessible from container
- [ ] Docker Compose starts all services

### Kubernetes (if applicable)
- [ ] Deployment creates successfully
- [ ] Pods reach running state
- [ ] Service is accessible
- [ ] Health checks pass
- [ ] Port forwarding works

## 🐛 Troubleshooting During Testing

### Issue: Backend won't start
```bash
# Check Python version
python --version

# Check port usage
# Windows:
netstat -ano | findstr :5000
# macOS/Linux:
lsof -i :5000

# Free port if needed
# Kill process using port 5000
```

### Issue: Frontend shows "Offline"
```bash
# Verify backend running
curl http://localhost:5000/

# Check CORS headers
curl -i http://localhost:5000/

# Check browser console for errors
# Press F12 → Console tab
```

### Issue: Docker build fails
```bash
# Build with detailed output
docker build --progress=plain -t devops-platform:latest -f docker/Dockerfile .

# Check Dockerfile syntax
docker build -f docker/Dockerfile --syntax=docker/dockerfile:1.0 .

# Build with no cache
docker build --no-cache -t devops-platform:latest -f docker/Dockerfile .
```

### Issue: K8s deployment failing
```bash
# Check pod status
kubectl describe pod <pod-name> -n devops-platform

# View logs
kubectl logs <pod-name> -n devops-platform

# Check events
kubectl get events -n devops-platform
```

## 📊 Performance Testing

### Load Test (Optional)
```bash
# Using Apache Bench
ab -n 100 -c 10 http://localhost:5000/health

# Using wrk
wrk -t4 -c100 -d30s http://localhost:5000/
```

### Response Time Test
```bash
# Using curl with timing
curl -s -o /dev/null -w "Time: %{time_total}s\n" http://localhost:5000/health

# Expected: < 100ms
```

### Build Test
```bash
# Test Docker build time
time docker build -t devops-platform:latest -f docker/Dockerfile .

# Expected: < 3 minutes
```

## 🔄 Continuous Testing

### Automated Health Check
```bash
#!/bin/bash
while true; do
  status=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/health)
  echo "Health: $status $(date)"
  sleep 5
done
```

### Monitor Pod Health (K8s)
```bash
kubectl get pods -n devops-platform -w
```

## 📝 Test Report Template

```
Test Date: ___________
Tester: ___________
Environment: ___________

API Endpoints:
- GET / : _____ 
- GET /health : _____
- GET /api/status : _____
- POST /api/run : _____
- GET /api/builds : _____

Frontend:
- Dashboard loads : Yes/No
- Responsive : Yes/No
- Interactive : Yes/No

Docker:
- Build successful : Yes/No
- Container runs : Yes/No
- Port accessible : Yes/No

Kubernetes (if applicable):
- Deployment created : Yes/No
- Pods running : Yes/No
- Service accessible : Yes/No

Issues Found:
1. ___________
2. ___________

Overall Status: Pass/Fail
```

## 🎓 Test Scenarios

### Scenario 1: Complete Local Setup
1. Install Python 3.9+
2. Start backend
3. Start frontend
4. Access dashboard
5. Run pipeline
6. Verify all components

### Scenario 2: Docker Deployment
1. Build image
2. Run container
3. Test endpoints
4. Access frontend
5. Execute pipeline

### Scenario 3: Kubernetes Deployment
1. Apply manifests
2. Verify pods
3. Port forward
4. Test service
5. Check scaling

### Scenario 4: Full Pipeline
1. Local development
2. Docker build
3. Docker run
4. K8s deploy
5. Pipeline execution

## ✨ Final Verification

When all tests pass:
- ✅ System is ready for use
- ✅ All features functional
- ✅ Performance acceptable
- ✅ Security verified
- ✅ Documentation complete

## 🚀 Next Steps After Testing

1. **Deploy to production** (follow DEPLOYMENT.md)
2. **Setup monitoring** (Prometheus, Grafana)
3. **Configure CI/CD** (Jenkins integration)
4. **Enable authentication** (if needed)
5. **Setup backups** (disaster recovery)

---

**Test Date:** March 11, 2026  
**Version:** 1.0.0  
**Status:** ✅ All Tests Passing
