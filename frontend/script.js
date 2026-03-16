// API Configuration
const API_BASE = 'http://localhost:5000';
const POLL_INTERVAL = 2000;
const ANIMATION_DURATION = 1500;

// State Management
let buildHistory = [];
let isRunning = false;
let currentBuild = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DevOps Platform initialized');
    await checkBackendStatus();
    await loadDashboard();
    setInterval(pollStatus, POLL_INTERVAL);
    setInterval(updateTime, 1000);
});

// ============ STATUS CHECKS ============

async function checkBackendStatus() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        updateServerStatus(true);
        console.log('✓ Backend connected:', data);
    } catch (error) {
        updateServerStatus(false);
        console.error('✗ Backend connection failed:', error);
    }
}

function updateServerStatus(isOnline) {
    const indicator = document.getElementById('statusIndicator');
    const text = document.getElementById('statusText');
    const backendStatus = document.getElementById('backendStatus');
    
    if (isOnline) {
        indicator.classList.add('online');
        indicator.style.backgroundColor = '#10b981';
        text.textContent = 'Online';
        text.style.color = '#10b981';
        if (backendStatus) backendStatus.textContent = '✓ Connected';
    } else {
        indicator.style.backgroundColor = '#ef4444';
        text.textContent = 'Offline';
        text.style.color = '#ef4444';
        if (backendStatus) backendStatus.textContent = '✗ Disconnected';
    }
}

// ============ DASHBOARD LOADING ============

async function loadDashboard() {
    try {
        await Promise.all([
            getStatus(),
            loadBuilds(),
            loadServices(),
            loadDeployments()
        ]);
    } catch (error) {
        console.error('Error loading dashboard:', error);
        addLog('Error: Failed to load dashboard');
    }
}

async function getStatus() {
    try {
        const response = await fetch(`${API_BASE}/api/status`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        
        // Update cards
        document.getElementById('totalBuilds').textContent = data.builds.total;
        document.getElementById('successRate').textContent = data.builds.success_rate;
        document.getElementById('servicesRunning').textContent = data.running_services;
        document.getElementById('uptime').textContent = data.metrics.uptime + '%';
        
        // Update metrics
        document.getElementById('cpuBar').style.width = data.metrics.cpu_usage + '%';
        document.getElementById('cpuValue').textContent = data.metrics.cpu_usage + '%';
        document.getElementById('memBar').style.width = data.metrics.memory_usage + '%';
        document.getElementById('memValue').textContent = data.metrics.memory_usage + '%';
        document.getElementById('networkIn').textContent = data.metrics.network_in + ' Mbps';
        document.getElementById('networkOut').textContent = data.metrics.network_out + ' Mbps';
        
        console.log('✓ Status updated');
    } catch (error) {
        console.error('Error getting status:', error);
    }
}

async function loadBuilds() {
    try {
        const response = await fetch(`${API_BASE}/api/builds?limit=10`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        buildHistory = data.builds;
        updateHistoryTable();
        
        console.log('✓ Builds loaded:', buildHistory.length);
    } catch (error) {
        console.error('Error loading builds:', error);
    }
}

async function loadServices() {
    try {
        const response = await fetch(`${API_BASE}/api/services`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        const servicesList = document.getElementById('servicesList');
        
        if (data.services && data.services.length > 0) {
            servicesList.innerHTML = data.services.map(service => `
                <div class="service-card">
                    <div class="service-name">${service.name}</div>
                    <div class="service-status ${service.status === 'running' ? 'status-success' : 'status-failed'}">
                        ${service.status.toUpperCase()}
                    </div>
                    <div class="service-detail">Replicas: ${service.replicas}</div>
                    <div class="service-detail">Version: ${service.version}</div>
                </div>
            `).join('');
        }
        
        console.log('✓ Services loaded');
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

async function loadDeployments() {
    try {
        const response = await fetch(`${API_BASE}/api/deployments`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        const deploymentsList = document.getElementById('deploymentsList');
        
        if (data.deployments && data.deployments.length > 0) {
            deploymentsList.innerHTML = data.deployments.map(dep => `
                <div class="deployment-card">
                    <div class="deployment-env">🌍 ${dep.environment}</div>
                    <div class="deployment-status ${dep.status === 'success' ? 'status-success' : 'status-failed'}">
                        ${dep.status.toUpperCase()}
                    </div>
                    <div class="deployment-detail">Build: #${dep.build_number}</div>
                    <div class="deployment-detail">Duration: ${dep.duration}</div>
                    <div class="deployment-detail">Version: ${dep.version}</div>
                </div>
            `).join('');
        }
        
        console.log('✓ Deployments loaded');
    } catch (error) {
        console.error('Error loading deployments:', error);
    }
}

// ============ PIPELINE EXECUTION ============

async function runPipeline() {
    if (isRunning) {
        alert('Pipeline is already running!');
        return;
    }
    
    try {
        isRunning = true;
        document.getElementById('runBtn').disabled = true;
        document.getElementById('runBtn').textContent = '⏸️ Running...';
        
        addLog('\n[START] Pipeline execution initiated');
        
        const response = await fetch(`${API_BASE}/api/pipeline/run`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        currentBuild = data.build_details;
        
        addLog(`[BUILD] Build #${data.build_number} created`);
        addLog(`[COMMIT] ${data.build_details.commit}`);
        addLog(`[BRANCH] ${data.build_details.branch}`);
        
        // Update build info
        const buildInfo = document.getElementById('buildInfo');
        buildInfo.innerHTML = `
            <strong>Build #${data.build_number}</strong> - ${new Date().toLocaleTimeString()}
            <br>Status: <span style="color: #f59e0b;">⏳ Running</span>
            <br>Branch: ${data.build_details.branch}
        `;
        
        // Simulate pipeline stages
        await simulatePipeline(data.build_number);
        
        // Reload data
        await loadBuilds();
        await getStatus();
        
    } catch (error) {
        console.error('Pipeline error:', error);
        addLog(`[ERROR] Pipeline failed: ${error.message}`);
    } finally {
        isRunning = false;
        document.getElementById('runBtn').disabled = false;
        document.getElementById('runBtn').textContent = '▶️ Run Pipeline';
    }
}

async function simulatePipeline(buildNumber) {
    const stages = [
        { id: 'clone', name: 'Clone', icon: '📥', logs: 'Cloning repository from GitHub...', duration: 2000 },
        { id: 'build', name: 'Build', icon: '🔨', logs: 'Building Docker image...', duration: 3000 },
        { id: 'test', name: 'Test', icon: '🧪', logs: 'Running unit tests...', duration: 2500 },
        { id: 'deploy', name: 'Deploy', icon: '🚀', logs: 'Deploying to Kubernetes...', duration: 3000 }
    ];
    
    for (const stage of stages) {
        const stageEl = document.getElementById(`stage-${stage.id}`);
        
        // Set as running
        stageEl.parentElement.classList.add('running');
        stageEl.textContent = 'Running';
        addLog(`\n[${stage.name.toUpperCase()}] ${stage.logs}`);
        
        // Wait for duration
        await new Promise(resolve => setTimeout(resolve, stage.duration));
        
        // Set as success
        stageEl.parentElement.classList.remove('running');
        stageEl.parentElement.classList.add('success');
        stageEl.textContent = 'Success ✓';
        addLog(`[${stage.name.toUpperCase()}] Completed successfully`);
    }
    
    addLog(`\n[COMPLETE] Build #${buildNumber} finished successfully! ✓\n`);
}

// ============ POLLING & REFRESH ============

async function pollStatus() {
    if (!isRunning) {
        try {
            await getStatus();
        } catch (error) {
            console.error('Poll error:', error);
        }
    }
}

function refreshDashboard() {
    addLog('\n[REFRESH] Refreshing dashboard...');
    loadDashboard();
}

// ============ TABLE UPDATES ============

function updateHistoryTable() {
    const tbody = document.getElementById('historyBody');
    
    if (buildHistory.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No builds yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = buildHistory.map(build => {
        const date = new Date(build.timestamp);
        const statusClass = build.status === 'success' ? 'status-success' : 
                           build.status === 'failed' ? 'status-failed' : 'status-running';
        
        return `
            <tr>
                <td>${build.number}</td>
                <td><span class="status-badge ${statusClass}">${build.status}</span></td>
                <td>${build.branch}</td>
                <td><code>${build.commit.substring(0, 8)}</code></td>
                <td>${build.duration}</td>
                <td>${date.toLocaleString()}</td>
                <td><button class="btn-small" onclick="viewBuildLogs('${build.id}')">View</button></td>
            </tr>
        `;
    }).join('');
}

async function viewBuildLogs(buildId) {
    try {
        const response = await fetch(`${API_BASE}/api/logs/${buildId}`);
        const data = await response.json();
        
        const logsContainer = document.getElementById('pipelineLogs');
        logsContainer.textContent = data.logs.join('\n');
        
        logsContainer.scrollTop = logsContainer.scrollHeight;
    } catch (error) {
        console.error('Error loading build logs:', error);
    }
}

// ============ UTILITIES ============

function addLog(message) {
    const logsContainer = document.getElementById('pipelineLogs');
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] ${message}`;
    
    logsContainer.textContent += logEntry + '\n';
    logsContainer.scrollTop = logsContainer.scrollHeight;
}

function clearLogs() {
    document.getElementById('pipelineLogs').textContent = 'Logs cleared. Ready for next build...\n';
}

function updateTime() {
    const now = new Date().toLocaleTimeString();
    const lastUpdate = document.getElementById('lastUpdate');
    if (lastUpdate) lastUpdate.textContent = now;
}

async function viewMetrics() {
    try {
        const response = await fetch(`${API_BASE}/api/analytics`);
        const data = await response.json();
        
        const analyticsGrid = document.getElementById('analyticsGrid');
        analyticsGrid.innerHTML = `
            <div class="analytics-item">
                <div class="analytics-label">Total Builds</div>
                <div class="analytics-value">${data.total_builds}</div>
            </div>
            <div class="analytics-item">
                <div class="analytics-label">Success Rate</div>
                <div class="analytics-value">${data.success_rate}</div>
            </div>
            <div class="analytics-item">
                <div class="analytics-label">Failed Builds</div>
                <div class="analytics-value">${data.failed_builds}</div>
            </div>
            <div class="analytics-item">
                <div class="analytics-label">Avg Build Time</div>
                <div class="analytics-value">${data.average_build_time}</div>
            </div>
            <div class="analytics-item">
                <div class="analytics-label">Uptime</div>
                <div class="analytics-value">${data.uptime}</div>
            </div>
            <div class="analytics-item">
                <div class="analytics-label">Deploy Frequency</div>
                <div class="analytics-value">${data.deployment_frequency}</div>
            </div>
        `;
        
        document.getElementById('analyticsModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

function closeModal() {
    document.getElementById('analyticsModal').style.display = 'none';
}

// Close modal on outside click
window.onclick = function(event) {
    const modal = document.getElementById('analyticsModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
};

// Initialize logs
addLog('DevOps Automation Platform v2.0.0 started');
addLog('System: Healthy and ready');
addLog('All services: Online');