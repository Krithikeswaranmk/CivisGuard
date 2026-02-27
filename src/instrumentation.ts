export async function register() {
    if (process.env.NEXT_RUNTIME === 'nodejs') {
        const { privacyScoreWorker } = await import('./lib/workers/privacyScoreWorker');
        const { alertsWorker } = await import('./lib/workers/alertsWorker');
        const { appScanWorker } = await import('./lib/workers/appScanWorker');
        console.log('--- Background Workers Initialized ---');
    }
}
