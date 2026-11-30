# Recipe photo sources

This catalogue uses 72 distinct photo URLs (one per recipe). The URLs use the Pexels image CDN. The photo URL assignments are embedded in `recipes-data.js` and are not reused across recipe records.

Pexels licence information: https://www.pexels.com/license/

These are remotely loaded images. The service worker caches each image after it is first loaded on a device. Image availability therefore depends on the Pexels CDN on first use; recipes and ingredient data remain available offline after the catalogue script has been cached.
