/**
 * CivisGuard: ToS Sidekick - Content Script
 * Scans the page for legal documentation patterns and communicates with the extension popup.
 */

console.log('🛡️ CivisGuard: ToS Sidekick Active');

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "extract_text") {
        // Attempt to extract main legal text
        // Real-world logic would use readability-like parsers
        const mainText = document.body.innerText;
        sendResponse({ text: mainText, url: window.location.href });
    }
    return true;
});

// Detect common policy patterns
const patterns = ['terms of service', 'privacy policy', 'cookie policy', 'license agreement'];
const pageText = document.body.innerText.toLowerCase();
const found = patterns.filter(p => pageText.includes(p));

if (found.length > 0) {
    console.log('🛡️ CivisGuard detected potential legal document:', found);
}
