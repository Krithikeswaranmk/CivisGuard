# CivisGuard: ToS Sidekick Extension Kit

This kit provides the source code for the CivisGuard Browser Extension.

## How to Install (Manual Load)
1. Open Chrome or Edge.
2. Navigate to `chrome://extensions`.
3. Enable **Developer Mode** (toggle in top right).
4. Click **Load unpacked**.
5. Select the `src/app/dashboard/policy-intelligence/browser-extension` folder.

## How it Works
1. When you browse a website (e.g., Google or Meta), click the CivisGuard icon in your toolbar.
2. Click **Analyze with AI**.
3. The extension captures the URL and redirects you to the CivisGuard Dashboard.
4. The Dashboard automatically initiates a high-fidelity reconstruction of the site's legal policy.

## Security
- The extension only captures the URL of the active tab.
- Analysis is performed in the CivisGuard secure compute environment.
