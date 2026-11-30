# Recipe photo sources

## Matching

Every recipe now has an explicit photo URL keyed by its recipe ID in `recipes-data.js`. The assignment is no longer based on the recipe's position in the array. This prevents reordering or adding a recipe from shifting unrelated photos.

The current catalogue uses a mix of Pexels free-stock images and direct image links from recipe, food and publisher sites. The Pexels links are served from the Pexels image CDN under the Pexels licence. Other source sites may have their own reuse or hotlinking terms; those terms have not all been independently cleared for commercial redistribution.

## Before commercial release

- Verify permission or licence terms for every non-Pexels image source.
- Replace any image without clear permission with an original or properly licensed image.
- Prefer hosting approved images locally in the app so the catalogue is not dependent on third-party hotlinking.
- Keep each image assignment keyed by recipe ID and preserve the 72-image uniqueness validation.
