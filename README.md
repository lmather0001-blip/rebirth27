# Rebirth 2027 — web app

The app works in a modern browser and stores entries locally. Weekly spending and payday balances calculate automatically. Use Settings → Export backup regularly.

## iPhone and Mac installation

Host this entire folder on an HTTPS static web host. Open index.html using the HTTPS address in Safari on iPhone, then Share → Add to Home Screen. On Mac, use Safari → File → Add to Dock where available, or use the browser.

The service worker enables offline use after the first successful online load. HTTPS is required for service workers except on localhost. No hosting service or account is included.

## Mac without hosting

The separate Rebirth_2027_Browser_App.html file can be opened directly in a desktop browser. Browser storage for local files varies by browser. Export backups regularly. The hosted version and local file have separate storage.

## Data

There is no automatic iCloud sync. Export a backup on one browser/device and import it on the other. Browser backups are not compatible with the native app's backup format.
