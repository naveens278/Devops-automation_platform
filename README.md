# 🚀 DevOps Automation Platform

A fully-featured CI/CD automation platform with Flask backend, modern web dashboard, Docker containerization, Kubernetes orchestration, and Jenkins pipeline integration.

![Status](https://img.shields.io/badge/status-production%20ready-brightgreen)
![Python](https://img.shields.io/badge/python-3.9+-blue)
![Docker](https://img.shields.io/badge/docker-29.2+-blue)
![K8s](https://img.shields.io/badge/kubernetes-1.24+-blue)

## 📋 Project Structure

```
devops-automation-platform/
├── backend/                    # Flask REST API
│   ├── app.py                 # Main application with CORS
│   └── requirements.txt        # Python dependencies
├── frontend/                  # Modern web dashboard
│   ├── index.html            # Responsive UI
│   ├── style.css             # Professional styling
│   └── script.js             # Dynamic functionality
├── docker/                    # Container configuration
│   └── Dockerfile            # Multi-stage build
├── jenkins/                   # CI/CD pipeline
│   └── Jenkinsfile           # Complete pipeline definition
├── k8s/                       # Kubernetes manifests
│   └── deployment.yaml       # K8s deployment & services
├── docker-compose.yml         # Local development
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
└── README.md                 # This file
```

## ✨ Features

- **🔧 Advanced REST API** - Flask backend with CORS, health checks, and status endpoints
- **🎨 Modern Dashboard** - Responsive web UI with real-time updates
- **📦 Docker Ready** - Optimized containerization for easy deployment
- **☸️ Kubernetes Native** - Production-ready manifests with HPA and PDB
- **🔄 CI/CD Pipeline** - Multi-stage Jenkins pipeline with Docker and K8s
- **📊 Pipeline Monitoring** - Build history, real-time status, and logs
- **🚀 Production Ready** - Error handling, health checks, resource limits

## 🛠️ Prerequisites

- **Python** 3.9 or higher
- **Docker** 20.10+
- **Docker Compose** 2.0+
- **Kubernetes** 1.24+ (kubectl)
- **Jenkins** (for CI/CD, optional for local dev)
- **Git** 2.20+

## 🚀 Quick Start

### 1️⃣ Local Development (Python Direct)

#### Install Dependencies
```bash
# Install Python packages
pip install -r backend/requirements.txt

# Or use venv
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r backend/requirements.txt
```

#### Start Backend
```bash
cd backend
python app.py
# Backend running on http://localhost:5000
```

#### Start Frontend (New Terminal)
```bash
cd frontend
python -m http.server 8080
# Dashboard at http://localhost:8080
```

### 2️⃣ Docker Local Development

#### Build Image
```bash
docker build -t devops-platform:latest -f docker/Dockerfile .
```

#### Run Container
```bash
docker run -d -p 5000:5000 --name devops-app devops-platform:latest

# Or with environment variables
docker run -d \
  -p 5000:5000 \
  -e FLASK_ENV=development \
  -e FLASK_DEBUG=True \
  --name devops-app \
  devops-platform:latest
```

#### Access
- Check logs: `docker logs devops-app`
- Stop: `docker stop devops-app && docker rm devops-app`

### 3️⃣ Docker Compose (Recommended for Local)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Services available at:
# - Backend: http://localhost:5000
# - Frontend: http://localhost:8080
```

### 4️⃣ Kubernetes Deployment

#### Prerequisites
```bash
# Ensure Docker image is built
docker build -t devops-platform:latest -f docker/Dockerfile .

# Ensure kubectl is configured and cluster is active
kubectl cluster-info
```

#### Deploy
```bash
# Apply manifests
kubectl apply -f k8s/deployment.yaml

# Check status
kubectl get all -n devops-platform

# View pods
kubectl get pods -n devops-platform

# View services
kubectl get svc -n devops-platform
```

#### Access Service
```bash
# Port forward to local machine
kubectl port-forward -n devops-platform svc/devops-backend-service 5000:80

# Or get LoadBalancer IP (if available)
kubectl get svc -n devops-platform devops-backend-service
```

### 5️⃣ Jenkins CI/CD Pipeline

#### Setup Jenkins
1. Install Jenkins on your machine or use Docker
2. Install plugins: Docker, Kubernetes, Git, Pipeline
3. Create new Pipeline job

#### Configure Pipeline
```
Job Name: DevOps-Automation-Build
Pipeline: Jenkinsfile
Repository: <your-repo-url>
Branch: */main
```

#### Trigger
- Push to repository triggers build automatically
- Or manually click "Build Now" in Jenkins UI

#### Monitor
- View pipeline stages in Jenkins UI
- Check CloudBee Blue Ocean for visual pipeline
- Review console output for logs

## 📡 API Endpoints

### Health & Status
```bash
GET /health
# Response: {"status": "healthy", "timestamp": "2026-03-11T10:30:00"}

GET /
# Response: {"message": "DevOps Automation Platform", "version": "1.0.0", ...}

GET /api/status
# Response: {"build_number": 5, "pipeline_status": {...}, ...}
```

### Pipeline Operations
```bash
POST /api/run
# Trigger new build
# Response: {"status": "Pipeline Triggered", "build": "#6", ...}

GET /api/builds
# Get all builds
# Response: {"total_builds": 6, "builds": {...}, ...}
```

## 🧪 Testing Endpoints

```bash
# Test health
curl http://localhost:5000/health

# Get status
curl http://localhost:5000/api/status

# Trigger pipeline
curl -X POST http://localhost:5000/api/run

# From frontend
curl http://localhost:8080
```

## 🔧 Configuration

### Environment Variables
Create `.env` file from template:
```bash
cp .env.example .env
```

Available variables:
- `FLASK_ENV` - Environment (development/production)
- `FLASK_DEBUG` - Enable debug mode
- `PORT` - Backend port (default: 5000)
- `K8S_NAMESPACE` - Kubernetes namespace

### Docker Build Arguments
```bash
docker build \
  --build-arg PYTHON_VERSION=3.9 \
  -t devops-platform:latest \
  -f docker/Dockerfile .
```

## 📊 Dashboard Features

- **Real-time Status** - Pipeline execution status
- **Build History** - Track all builds with timestamps
- **Pipeline Stages** - Visual representation of CI/CD stages
- **System Logs** - Real-time log streaming
- **Health Monitoring** - Backend connectivity indicator
- **Responsive Design** - Works on desktop and mobile

## 🔒 Security Best Practices

1. **CORS Enabled** - Configured for frontend access
2. **Health Checks** - Liveness and readiness probes
3. **Resource Limits** - CPU and memory constraints
4. **Error Handling** - Proper HTTP status codes
5. **Environment Isolation** - Separate dev/prod configs

## 🐛 Troubleshooting

### Backend not responding
```bash
# Check if service is running
curl http://localhost:5000/health

# Check logs
docker logs devops-app
# or
kubectl logs -n devops-platform deployment/devops-backend
```

### Frontend shows "Offline"
```bash
# Verify backend is running
ps aux | grep python

# Check port is not in use
lsof -i :5000
# or on Windows
netstat -ano | findstr :5000
```

### Docker build fails
```bash
# Build with no cache
docker build --no-cache -t devops-platform:latest -f docker/Dockerfile .

# Check Dockerfile
docker build -f docker/Dockerfile --progress=plain .
```

### K8s Pod CrashLoopBackOff
```bash
# Check pod logs
kubectl logs -n devops-platform <pod-name>

# Describe pod for events
kubectl describe pod -n devops-platform <pod-name>

# Verify image exists
docker images | grep devops-platform
```

## 🚀 Deployment Checklist

- [ ] Python 3.9+ installed
- [ ] Docker installed and running
- [ ] Backend starts on port 5000
- [ ] Frontend accessible on port 8080
- [ ] Docker image builds successfully
- [ ] Container runs without errors
- [ ] K8s manifests apply successfully
- [ ] Jenkins pipeline configured
- [ ] Environment variables set
- [ ] Tests passing

## 📈 Performance Tuning

### For High Load
```bash
# Increase replicas in K8s
kubectl scale deployment devops-backend -n devops-platform --replicas=5

# Monitor with metrics
kubectl top nodes
kubectl top pods -n devops-platform
```

### Resource Optimization
- Adjust resource requests/limits in k8s/deployment.yaml
- Fine-tune HPA thresholds
- Enable caching where applicable

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add feature'`
4. Push branch: `git push origin feature/new-feature`
5. Submit pull request

## 📝 License

This project is an academic DevOps assignment. For educational purposes.

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review logs: `docker logs` or `kubectl logs`
3. Verify configuration matches documentation
4. Check backend health: `curl localhost:5000/health`

## 🎯 Roadmap

- [ ] Database integration (PostgreSQL)
- [ ] Authentication & Authorization
- [ ] Webhook support
- [ ] Slack notifications
- [ ] Performance metrics dashboard
- [ ] Multi-environment support
- [ ] Automated rollback feature
- [ ] Integration tests

---

**Last Updated:** March 11, 2026
**Version:** 1.0.0
**Status:** ✅ Production Ready

