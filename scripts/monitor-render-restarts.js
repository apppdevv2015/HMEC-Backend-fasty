
const API_BASE_URL = 'https://api.render.com/v1';

const apiKey = process.env.RENDER_API_KEY;
const gatewayId = process.env.RENDER_API_GATEWAY_ID;

async function monitorGatewayRestart() {
    if (!apiKey || !gatewayId) {
        throw new Error('Required Render environment variables are missing.');
    }

    const url = `${API_BASE_URL}/services/${gatewayId}/events?limit=20`;

    console.log('Checking API Gateway events...');

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            Accept: 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`Render API request failed: HTTP ${response.status}`);
    }

    const events = await response.json();

    if (!Array.isArray(events)) {
        throw new Error('Unexpected Render API response.');
    }

    const restartEvents = events
        .map(item => item.event)
        .filter(event => event?.type === 'server_restarted');

    if (restartEvents.length === 0) {
        console.log('No API Gateway restart event found.');
        return;
    }

    console.log('API Gateway restart events detected:');

    for (const event of restartEvents) {
        console.log('Complete restart event details:');
        console.log(JSON.stringify(event, null, 2));
    }

    console.log('Monitoring-only mode: No services restarted.');
}

monitorGatewayRestart().catch(error => {
    console.error('Monitoring failed:', error.message);
    process.exitCode = 1;
});
