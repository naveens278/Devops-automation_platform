# API Documentation

## Base URL
```
http://localhost:5000
```

## Endpoints

### 1. Health Check
```http
GET /health
```

**Response (200 OK):**
```json
{
  "status": "healthy",
  "timestamp": "2026-03-11T22:41:52.005016"
}
```

### 2. Root Endpoint
```http
GET /
```

**Response (200 OK):**
```json
{
  "message": "DevOps Automation Platform",
  "version": "1.0.0",
  "status": "running",
  "environment": "development"
}
```

### 3. Get Pipeline Status
```http
GET /api/status
```

**Response (200 OK):**
```json
{
  "build_number": 5,
  "pipeline_status": {
    "build_1": "running",
    "build_2": "success"
  },
  "deployment_status": {},
  "timestamp": "2026-03-11T22:42:13.814119"
}
```

### 4. Run Pipeline
```http
POST /api/run
```

**Response (202 Accepted):**
```json
{
  "status": "Pipeline Triggered",
  "build": "#6",
  "message": "Build 6 started successfully",
  "timestamp": "2026-03-11T22:42:23.811201",
  "stages": {
    "clone": "pending",
    "build": "pending",
    "test": "pending",
    "deploy": "pending"
  }
}
```

### 5. Get All Builds
```http
GET /api/builds
```

**Response (200 OK):**
```json
{
  "total_builds": 6,
  "builds": {
    "build_1": "success",
    "build_2": "success",
    "build_3": "failed"
  },
  "timestamp": "2026-03-11T22:42:30.000000"
}
```

## Error Responses

### 404 Not Found
```http
GET /unknown-endpoint
```

**Response (404):**
```json
{
  "error": "Endpoint not found"
}
```

### 500 Internal Server Error
```
Response (500):
{
  "error": "Internal server error"
}
```

## CORS Headers

All responses include:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

## Rate Limiting

- No rate limiting in development mode
- Recommended to add in production

## Authentication

- Current version: No authentication
- Recommended for production: Add JWT or API key authentication

## Examples

### cURL
```bash
# Get status
curl http://localhost:5000/api/status

# Run pipeline
curl -X POST http://localhost:5000/api/run

# Health check
curl http://localhost:5000/health
```

### Python
```python
import requests

# Get status
response = requests.get('http://localhost:5000/api/status')
print(response.json())

# Run pipeline
response = requests.post('http://localhost:5000/api/run')
print(response.json())
```

### JavaScript
```javascript
// Get status
fetch('http://localhost:5000/api/status')
  .then(res => res.json())
  .then(data => console.log(data));

// Run pipeline
fetch('http://localhost:5000/api/run', {
  method: 'POST'
})
  .then(res => res.json())
  .then(data => console.log(data));
```

## Versioning

API Version: 1.0.0

Future versions will be available at:
- `/api/v2/...`
- `/api/v3/...`
