from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta
import json
import os
from functools import wraps

app = Flask(__name__)
CORS(app)

# In-memory database simulation
class Database:
    def __init__(self):
        self.builds = {}
        self.deployments = {}
        self.metrics = {
            "cpu_usage": 45,
            "memory_usage": 62,
            "network_in": 1024,
            "network_out": 2048,
            "uptime": 99.95
        }
        self.environments = ["development", "staging", "production"]
        self.services = [
            {"name": "backend-api", "status": "running", "replicas": 3, "version": "1.0.0"},
            {"name": "frontend-web", "status": "running", "replicas": 2, "version": "1.5.2"},
            {"name": "database", "status": "running", "replicas": 1, "version": "5.7.0"}
        ]
        self.build_number = 0
        self.initialize_sample_data()
    
    def initialize_sample_data(self):
        """Initialize with sample builds and deployments"""
        for i in range(1, 6):
            timestamp = datetime.now() - timedelta(days=5-i)
            self.builds[f"build_{i}"] = {
                "id": i,
                "number": f"#{i}",
                "status": "success" if i != 3 else "failed",
                "timestamp": timestamp.isoformat(),
                "duration": f"{120 + i*10}s",
                "stages": {
                    "clone": {"status": "success", "duration": "5s"},
                    "build": {"status": "success", "duration": "45s"},
                    "test": {"status": "success", "duration": "30s"},
                    "deploy": {"status": "success" if i != 3 else "failed", "duration": "40s"}
                },
                "branch": "main",
                "commit": f"abc123{i}",
                "author": "DevOps Team"
            }

db = Database()

# Decorators
def jsonify_response(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        result = f(*args, **kwargs)
        if isinstance(result, tuple):
            return jsonify(result[0]), result[1]
        return jsonify(result), 200
    return decorated_function

# ============ HEALTH & STATUS ENDPOINTS ============

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "service": "DevOps Automation Platform",
        "version": "2.0.0"
    }), 200

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "service": "DevOps Automation Platform",
        "version": "2.0.0",
        "description": "Enterprise-grade CI/CD automation and deployment management",
        "status": "operational",
        "uptime": "99.95%",
        "endpoints": {
            "health": "/health",
            "status": "/api/status",
            "metrics": "/api/metrics",
            "builds": "/api/builds",
            "services": "/api/services",
            "pipeline": "/api/pipeline/run",
            "deployments": "/api/deployments"
        }
    }), 200

# ============ STATUS & METRICS ENDPOINTS ============

@app.route("/api/status", methods=["GET"])
def get_status():
    total_builds = len(db.builds)
    successful = sum(1 for b in db.builds.values() if b["status"] == "success")
    failed = total_builds - successful
    
    return jsonify({
        "platform_status": "operational",
        "timestamp": datetime.now().isoformat(),
        "builds": {
            "total": total_builds,
            "successful": successful,
            "failed": failed,
            "success_rate": f"{(successful/total_builds*100):.1f}%" if total_builds > 0 else "0%"
        },
        "services": len(db.services),
        "running_services": sum(1 for s in db.services if s["status"] == "running"),
        "last_build": db.builds[f"build_{db.build_number}"] if db.build_number > 0 else None,
        "environments": db.environments,
        "metrics": db.metrics
    }), 200

@app.route("/api/metrics", methods=["GET"])
def get_metrics():
    """Get comprehensive system metrics"""
    return jsonify({
        "timestamp": datetime.now().isoformat(),
        "system": db.metrics,
        "builds": {
            "total": len(db.builds),
            "successful": sum(1 for b in db.builds.values() if b["status"] == "success"),
            "failed": sum(1 for b in db.builds.values() if b["status"] == "failed")
        },
        "services": len(db.services),
        "average_build_time": "155s",
        "uptime_percentage": 99.95
    }), 200

# ============ BUILD & PIPELINE ENDPOINTS ============

@app.route("/api/builds", methods=["GET"])
def get_builds():
    """Get all builds"""
    limit = request.args.get('limit', 10, type=int)
    builds_list = list(db.builds.values())[-limit:]
    builds_list.reverse()  # Most recent first
    
    return jsonify({
        "total": len(db.builds),
        "limit": limit,
        "builds": builds_list,
        "timestamp": datetime.now().isoformat()
    }), 200

@app.route("/api/builds/<build_id>", methods=["GET"])
def get_build(build_id):
    """Get specific build details"""
    if build_id in db.builds:
        return jsonify(db.builds[build_id]), 200
    return jsonify({"error": "Build not found"}), 404

@app.route("/api/pipeline/run", methods=["POST", "GET"])
def run_pipeline():
    """Trigger a new pipeline build"""
    db.build_number += 1
    build_id = f"build_{db.build_number}"
    
    timestamp = datetime.now()
    new_build = {
        "id": db.build_number,
        "number": f"#{db.build_number}",
        "status": "running",
        "timestamp": timestamp.isoformat(),
        "duration": "calculating...",
        "stages": {
            "clone": {"status": "running", "duration": "2s"},
            "build": {"status": "pending", "duration": "0s"},
            "test": {"status": "pending", "duration": "0s"},
            "deploy": {"status": "pending", "duration": "0s"}
        },
        "branch": "main",
        "commit": f"abc123{db.build_number}",
        "author": "DevOps Pipeline"
    }
    
    db.builds[build_id] = new_build
    
    return jsonify({
        "status": "Pipeline Triggered",
        "build_id": build_id,
        "build_number": db.build_number,
        "message": f"Build #{db.build_number} initiated successfully",
        "build_details": new_build,
        "timestamp": datetime.now().isoformat(),
        "webhook_url": "/api/webhook/build-status"
    }), 202

# ============ DEPLOYMENTS ENDPOINTS ============

@app.route("/api/deployments", methods=["GET"])
def get_deployments():
    """Get deployment history"""
    return jsonify({
        "total_deployments": 12,
        "deployments": [
            {
                "id": "deploy_5",
                "build_number": 5,
                "environment": "production",
                "status": "success",
                "timestamp": (datetime.now() - timedelta(hours=2)).isoformat(),
                "duration": "3m 45s",
                "replicas": 3,
                "version": "1.5.2"
            },
            {
                "id": "deploy_4",
                "build_number": 4,
                "environment": "staging",
                "status": "success",
                "timestamp": (datetime.now() - timedelta(days=1)).isoformat(),
                "duration": "2m 30s",
                "replicas": 2,
                "version": "1.5.1"
            }
        ],
        "timestamp": datetime.now().isoformat()
    }), 200

@app.route("/api/deployments/<environment>", methods=["GET"])
def get_environment_deployment(environment):
    """Get deployment info for specific environment"""
    if environment not in db.environments:
        return jsonify({"error": "Environment not found"}), 404
    
    return jsonify({
        "environment": environment,
        "status": "active",
        "last_deployment": datetime.now().isoformat(),
        "current_version": "1.5.2",
        "replicas": 3,
        "health": "healthy"
    }), 200

# ============ SERVICES ENDPOINTS ============

@app.route("/api/services", methods=["GET"])
def get_services():
    """Get all services status"""
    return jsonify({
        "total_services": len(db.services),
        "services": db.services,
        "timestamp": datetime.now().isoformat()
    }), 200

@app.route("/api/services/<service_name>", methods=["GET"])
def get_service(service_name):
    """Get specific service details"""
    service = next((s for s in db.services if s["name"] == service_name), None)
    if service:
        return jsonify(service), 200
    return jsonify({"error": "Service not found"}), 404

# ============ ANALYTICS ENDPOINTS ============

@app.route("/api/analytics", methods=["GET"])
def get_analytics():
    """Get analytics and insights"""
    total_builds = len(db.builds)
    successful = sum(1 for b in db.builds.values() if b["status"] == "success")
    
    return jsonify({
        "period": "last_7_days",
        "total_builds": total_builds,
        "successful_builds": successful,
        "failed_builds": total_builds - successful,
        "success_rate": f"{(successful/total_builds*100):.1f}%" if total_builds > 0 else "0%",
        "average_build_time": "155 seconds",
        "total_deployment_time": "12:34:56",
        "uptime": "99.95%",
        "incidents": 0,
        "build_trend": [1, 2, 2, 3, 4, 4, 5],
        "deployment_frequency": "5 per day"
    }), 200

# ============ LOGS ENDPOINTS ============

@app.route("/api/logs/<build_id>", methods=["GET"])
def get_build_logs(build_id):
    """Get build logs"""
    return jsonify({
        "build_id": build_id,
        "logs": [
            "[2026-03-11 22:50:00] BUILD STARTED",
            "[2026-03-11 22:50:02] Cloning repository from GitHub",
            "[2026-03-11 22:50:05] Repository cloned successfully",
            "[2026-03-11 22:50:10] Building Docker image",
            "[2026-03-11 22:50:50] Docker image built successfully",
            "[2026-03-11 22:50:55] Running tests",
            "[2026-03-11 22:51:25] All tests passed ✓",
            "[2026-03-11 22:51:30] Deploying to Kubernetes",
            "[2026-03-11 22:51:45] Deployment successful ✓",
            "[2026-03-11 22:51:47] BUILD COMPLETE - SUCCESS"
        ],
        "timestamp": datetime.now().isoformat()
    }), 200

# ============ WEBHOOK ENDPOINTS ============

@app.route("/api/webhook/github", methods=["POST"])
def github_webhook():
    """GitHub webhook trigger"""
    data = request.json
    return jsonify({
        "message": "Webhook received",
        "event": data.get("event", "unknown"),
        "status": "processing"
    }), 202

@app.route("/api/webhook/build-status", methods=["POST"])
def build_status_webhook():
    """Build status webhook"""
    data = request.json
    return jsonify({
        "message": "Build status received",
        "processed": True
    }), 200

# ============ ERROR HANDLERS ============

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "error": "Endpoint not found",
        "status_code": 404,
        "timestamp": datetime.now().isoformat()
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "error": "Internal server error",
        "status_code": 500,
        "timestamp": datetime.now().isoformat()
    }), 500

@app.errorhandler(400)
def bad_request(error):
    return jsonify({
        "error": "Bad request",
        "status_code": 400,
        "timestamp": datetime.now().isoformat()
    }), 400

# ============ MAIN ============

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "False") == "True"
    print(f"\n{'='*60}")
    print(f"DevOps Automation Platform v2.0.0")
    print(f"{'='*60}")
    print(f"Starting server on http://0.0.0.0:{port}")
    print(f"Debug Mode: {debug}")
    print(f"{'='*60}\n")
    app.run(host="0.0.0.0", port=port, debug=debug)