const servers = [
    { url: 'http://localhost:8001', name: 'Backend1' },
    { url: 'http://localhost:8002', name: 'Backend2' },
    { url: 'https://localhost:8003', name: 'Backend3' }
];
let currentIndex = 0;
let pollingInterval = null;

const logContainer = document.getElementById('log');
const startBtn = document.getElementById('startBtn');

function log(message) {
    const timestamp = new Date().toISOString();
    logContainer.textContent += `[${timestamp}] ${message}\n`;
    logContainer.scrollTop = logContainer.scrollHeight;
}

function getNextServer() {
    const server = servers[currentIndex];
    currentIndex = (currentIndex + 1) % servers.length;
    return server;
}

async function sendRequest() {
    const server = getNextServer();
    const startTime = performance.now();
    try {
        // Using fetch with signal to handle potential failures
        const response = await fetch(server.url, { method: 'GET' });
        const elapsed = (performance.now() - startTime).toFixed(2);
        if (!response.ok) {
            log(`Error response from ${server.name} (${server.url}): Status ${response.status}`);
            return;
        }
        const data = await response.text();
        log(`Response from ${server.name} (${server.url}): ${data.substring(0, 80).replace(/\n/g, ' ')}... Time: ${elapsed} ms`);
    } catch (error) {
        const elapsed = (performance.now() - startTime).toFixed(2);
        log(`Failed to reach ${server.name} (${server.url}): ${error} (Time: ${elapsed} ms)`);
    }
}

document.getElementById('startBtn').addEventListener('click', () => {
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
        startBtn.textContent = 'Start Load Balancer';
        log('Stopped load balancer.');
    } else {
        pollingInterval = setInterval(sendRequest, 2000); // send every 2 seconds
        startBtn.textContent = 'Stop Load Balancer';
        log('Started load balancer.');
    }
});