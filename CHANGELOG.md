# Changelog

## 0.0.1 — Foundation build

- Created the iPhone-first Mezello PWA shell and navigation.
- Added home, weekly planner, recipe discovery, shopping list, pantry and settings screens.
- Added household-based recipe scaling and pantry deductions.
- Added manual supermarket selection and an optional budget preference.
- Added local persistence, JSON backup and restore.
- Added PWA manifest, icon artwork and service-worker caching.
- Added GitHub Pages deployment workflow.
## 0.0.2 — iPhone polish and reliability

- Added online/offline and local-save status.
- Preserved the existing on-device storage key so saved plans and pantry entries remain in place.
- Validated backup files before allowing a restore, with confirmation before replacing current data.
- Improved Safari backup download handling and added a clipboard fallback for shopping lists.
- Added g/kg and ml/L conversions when subtracting pantry quantities.
- Improved keyboard access to recipe cards and modal dialogs.
- Increased key touch targets for iPhone use.
- Version-stamped the app shell and service-worker cache on each deployment.
