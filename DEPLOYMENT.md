# Deployment Guide

## 📋 Pre-Deployment Checklist

- [ ] Python 3.9+ installed
- [ ] Docker 20.10+ installed
- [ ] Kubernetes 1.24+ configured
- [ ] kubectl configured and cluster accessible
- [ ] All ports (5000, 8080) available
- [ ] Git installed for cloning
- [ ] Sufficient disk space (>2GB)
- [ ] Network connectivity verified

## 🔍 Environment Setup

### 1. Create Environment File
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
FLASK_ENV=production
FLASK_DEBUG=False
PORT=5000
K8S_NAMESPACE=devops-platform
K8S_REPLICAS=3
```

### 2. Verify Python Installation
```bash
python --version  # Should be 3.9+
pip --version
```

###3. Verify Docker Installation
```bash
docker --version
docker run hello-world
```

### 4. Verify Kubernetes
```bash
kubectl version --client
kubectl cluster-info
kubectl get nodes
```

## 📦 Build Phase

### 1. Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
```

Verify installation:
```bash
python -c "import flask; print(flask.__version__)"
```

### 2. Build Docker Image
```bash
docker build \
  -t devops-platform:latest \
  -f docker/Dockerfile \
  .
```

Verify image:
```bash
docker images | grep devops-platform
```

### 3. Test Image Locally
```bash
# Run container
docker run -d -p 5000:5000 \
  -e FLASK_ENV=development \
  --name test-app \
  devops-platform:latest

# Test endpoint
curl http://localhost:5000/

# Stop container
docker stop test-app
docker rm test-app
```

## 🚀 Local Deployment

### Step 1: Terminal 1 - Backend
```bash
cd backend
python app.py
# Runs on http://localhost:5000
```

### Step 2: Terminal 2 - Frontend
```bash
cd frontend
python -m http.server 8080
# Runs on http://localhost:8080
```

### Step 3: Test
```bash
# Health check
curl http://localhost:5000/health

# Dashboard
open http://localhost:8080
```

## 🐳 Docker Compose Deployment

### Start Services
```bash
docker-compose up -d
```

### Verify Services
```bash
docker-compose ps
docker-compose logs -f
```

### Access
- Frontend: http://localhost:8080
- Backend: http://localhost:5000

### Stop Services
```bash
docker-compose down
```

## ☸️ Kubernetes Deployment

### Step 1: Create Namespace
```bash
kubectl create namespace devops-platform
```

### Step 2: Apply Manifests
```bash
kubectl apply -f k8s/deployment.yaml
```

### Step 3: Verify Deployment
```bash
# Check namespace
kubectl get namespace devops-platform

# Check deployment
kubectl get deployment -n devops-platform

# Check pods
kubectl get pods -n devops-platform

# Check services
kubectl get svc -n devops-platform

# Check HPA
kubectl get hpa -n devops-platform
```

### Step 4: View Pod Details
```bash
# Describe deployment
kubectl describe deployment devops-backend -n devops-platform

# View logs
kubectl logs -n devops-platform -l app=devops-backend

# Get pod events
kubectl get events -n devops-platform
```

### Step 5: Access Service
```bash
# Port forward
kubectl port-forward -n devops-platform \
  svc/devops-backend-service 5000:80

# Test
curl http://localhost:5000/
```

### Step 6: Monitor
```bash
# Watch pods
kubectl get pods -n devops-platform -w

# CPU and Memory
kubectl top pods -n devops-platform

# Pod logs
kubectl logs -n devops-platform <pod-name>
```

## 🔄 Continuous Integration - Jenkins

### Step 1: Install Jenkins
```bash
# Docker
docker run -d -p 8080:8080 -p 50000:50000 jenkins/jenkins:latest

# Or use existing Jenkins instance
```

### Step 2: Install Plugins
1. Open Jenkins at http://localhost:8080
2. Manage Jenkins → Manage Plugins
3. Install: Docker, Kubernetes, Pipeline

### Step 3: Create Pipeline Job
1. New Item → Pipeline
2. Name: "DevOps-Automation"
3. Pipeline Definition: Pipeline script from SCM
4. SCM: Git
5. Repository URL: `<your-repo-url>`
6. Script Path: `jenkins/Jenkinsfile`

### Step 4: Configure Webhooks (Optional)
1. GitHub Settings → Webhooks
2. Payload URL: `http://<jenkins-server>/github-webhook/`
3. Events: Push events

### Step 5: Run Pipeline
- Click "Build Now" to test
- Push to repository to auto-trigger

## 🔐 Production Deployment

### 1. Security Hardening
```bash
# Enable HTTPS
# Add API authentication
# Configure RBAC
# Set resource quotas
```

### 2. Monitoring Setup
```bash
# Deploy Prometheus
# Deploy Grafana
# Configure alerts
```

### 3. Backup Configuration
```bash
# Backup manifests
git commit and push all configs

# Backup data
kubectl get all -o yaml > backup.yaml
```

### 4. High Availability
```bash
# Update replicas
kubectl scale deployment devops-backend \
  -n devops-platform --replicas=5

# Enable pod disruption budgets
# Already in deployment.yaml
```

## 📊 Post-Deployment Verification

### Health Checks
```bash
# Backend health
curl http://localhost:5000/health

# API status
curl http://localhost:5000/api/status

# Kubernetes health
kubectl get nodes
kubectl get pods -n devops-platform
```

### Performance Tests
```bash
# Load test (optional)
ab -n 100 -c 10 http://localhost:5000/api/runs

# Response time check
curl -s -o /dev/null -w "%{time_total}\n" \
  http://localhost:5000/health
```

### Logs Review
```bash
# Backend logs
kubectl logs -n devops-platform -l app=devops-backend

# Last 100 lines
kubectl logs -n devops-platform --tail=100 -l app=devops-backend

# Follow logs
kubectl logs -n devops-platform -f -l app=devops-backend
```

## 🛠️ Troubleshooting

### Pod Not Starting
```bash
kubectl describe pod <pod-name> -n devops-platform
kubectl logs <pod-name> -n devops-platform
```

### Service Not Reachable
```bash
# Check service
kubectl get svc -n devops-platform

# Check endpoints
kubectl get endpoints -n devops-platform

# Test service
kubectl run -it --rm debug --image=busybox --restart=Never \
  -- sh -c "curl http://devops-backend-service.devops-platform.svc.cluster.local"
```

### Resource Issues
```bash
# Check resource limits
kubectl describe pod <pod-name> -n devops-platform

# Check cluster capacity
kubectl top nodes
kubectl describe nodes
```

## 📈 Scaling

### Manual Scaling
```bash
kubectl scale deployment devops-backend \
  -n devops-platform --replicas=5
```

### Auto-scaling (HPA)
Already configured in k8s/deployment.yaml
- Min replicas: 2
- Max replicas: 5
- CPU threshold: 70%
- Memory threshold: 80%

Monitor HPA:
```bash
kubectl get hpa -n devops-platform -w
```

## 🧹 Cleanup

### Remove Kubernetes Deployment
```bash
kubectl delete -f k8s/deployment.yaml
kubectl delete namespace devops-platform
```

### Remove Docker
```bash
docker stop devops-app
docker rm devops-app
docker rmi devops-platform:latest
```

### Clean Docker Compose
```bash
docker-compose down -v
```

## 📚 Additional Resources

- Kubernetes Docs: https://kubernetes.io/docs/
- Docker Docs: https://docs.docker.com/
- Jenkins Docs: https://www.jenkins.io/doc/
- Flask Docs: https://flask.palletsprojects.com/

---

**Version:** 1.0.0  
**Last Updated:** March 11, 2026
