const http = require('http');

const endpoints = [
    '/',
    '/login',
    '/auth/mfa-challenge',
    '/api/auth/providers',
    '/auth/forgot-password',
    '/auth/reset-password?token=test',
    '/onboarding'
];

function check(path) {
    return new Promise((resolve) => {
        http.get('http://localhost:3000' + path, (res) => {
            console.log(`${path}: ${res.statusCode}`);
            resolve();
        }).on('error', (e) => {
            console.log(`${path}: Error ${e.message}`);
            resolve();
        });
    });
}

(async () => {
    for (const ep of endpoints) {
        await check(ep);
    }
})();
