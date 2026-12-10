# Approved imagery

Photographs are the user's previously approved enhanced hotel images, exported for the web without changing their composition. `scripts/prepare-assets.cjs` creates 1920px WebP images, 960px variants and `-4k.webp` siblings at the approved source dimensions of 3840 × 2160. The 4K export performs no enlargement, crop or retouch. Primary 1920px images total approximately 2.86 MB across nine photographs. All remain landscape; `asset-manifest.json` records both default and high-resolution dimensions and file sizes.

The original logo is retained as `public/images/logo-original.jpeg`. `public/images/logo.png` is the complete original logo with a genuinely transparent alpha channel, prepared using the built-in imagegen background extraction workflow. It was visually checked against the supplied original and on the site's cream background. Output is 1254 × 1254 RGBA, with transparent pixels (alpha minimum 0, maximum 255; not an opaque background).

Prompt used for the logo edit:

> Use case: background-extraction. EDIT TARGET: the supplied original Mecca Hotel logo. Remove ONLY its light gray/white background and turn all background regions genuinely transparent (RGBA alpha), including the empty spaces between letters and inside the architectural emblem. Preserve the exact original artwork: same gold faceted architectural ribbon emblem, small gold eight-point star above it, exact black serif MECCA lettering, smaller spaced HOTEL lettering and black bottom ornament, same positions, proportions, colors, material detail, and spelling. Do not redraw, redesign, simplify, crop, replace, recolor, add shadows, add outlines, or add any elements. Output the original complete logo as a clean transparent-background cutout, full logo fully inside image with same composition and comfortable original margin.

The Gallery uses six distinct subjects: exterior, room, bathroom, balcony, Saji Nusantara, and 7oz Espresso. Other bed angles remain available for room detail galleries but are not repeated in the main Gallery.

No missing photo, review, event or video is replaced with an unrelated hotel picture; missing material is presented as **Soonest**.
