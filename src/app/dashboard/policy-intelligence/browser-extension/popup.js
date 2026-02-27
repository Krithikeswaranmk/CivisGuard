/**
 * CivisGuard: ToS Sidekick - Popup Logic
 * Captures the current URL and redirects the user to the CivisGuard ToS Analyzer.
 */

document.getElementById('analyzeBtn').addEventListener('click', async () => {
    const statusEl = document.getElementById('status');
    statusEl.innerText = "Scanning page...";

    // Get active tab info
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab && tab.url) {
        statusEl.innerText = "Redirecting to CivisGuard...";

        // In a real-world extension, we would send the URL to our dashboard
        // We can use a query parameter to auto-start the scan
        const analyzerUrl = `http://localhost:3000/dashboard/policy-intelligence?url=${encodeURIComponent(tab.url)}&mode=extension`;

        // Open the analyzer in a new tab
        chrome.tabs.create({ url: analyzerUrl });

        statusEl.innerText = "Done!";
    } else {
        statusEl.innerText = "Error: No active tab found.";
    }
});
