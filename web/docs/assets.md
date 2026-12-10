# Approved imagery

Photographs are the user's previously approved enhanced hotel images, exported for the web without changing their composition. `scripts/prepare-assets.cjs` creates 1920px WebP images, 960px variants and `-4k.webp` siblings at the approved source dimensions of 3840 × 2160. The 4K export performs no enlargement, crop or retouch. Primary 1920px images total approximately 2.86 MB across nine photographs. All remain landscape; `asset-manifest.json` records both default and high-resolution dimensions and file sizes.

The original logo is retained as `public/images/logo-original.jpeg`. `public/images/logo.png` is the complete original logo with a genuinely transparent alpha channel, prepared using the built-in imagegen background extraction workflow. It was visually checked against the supplied original and on the site's cream background. Output is 1254 × 1254 RGBA, with transparent pixels (alpha minimum 0, maximum 255; not an opaque background).

Prompt used for the logo edit:

> Use case: background-extraction. EDIT TARGET: the supplied original Mecca Hotel logo. Remove ONLY its light gray/white background and turn all background regions genuinely transparent (RGBA alpha), including the empty spaces between letters and inside the architectural emblem. Preserve the exact original artwork: same gold faceted architectural ribbon emblem, small gold eight-point star above it, exact black serif MECCA lettering, smaller spaced HOTEL lettering and black bottom ornament, same positions, proportions, colors, material detail, and spelling. Do not redraw, redesign, simplify, crop, replace, recolor, add shadows, add outlines, or add any elements. Output the original complete logo as a clean transparent-background cutout, full logo fully inside image with same composition and comfortable original margin.

The Gallery uses six distinct subjects: exterior, room, bathroom, balcony, Saji Nusantara, and 7oz Espresso. Other bed angles remain available for room detail galleries but are not repeated in the main Gallery.

No missing photo, review, event or video is replaced with an unrelated hotel picture; missing material is presented as **Soonest**.

## Dark-mode logo companion

`public/images/logo-dark.png` was prepared with the built-in imagegen tool from the existing transparent logo. It is 1254 × 1254 RGBA and genuinely transparent (alpha 0–255, non-opaque). MECCA, HOTEL and the bottom ornament are warm ivory for contrast against dark surfaces. The default `logo.png` was not modified.

The generated variant was inspected on a dark-green background and retains the full composition without a plate or cropped artwork. Generative editing introduced small changes in the gold artwork: opaque gold bounds differ by approximately 1–2 pixels and the average absolute RGB difference in the source's opaque upper artwork is approximately 9.56. Therefore this variant must not be described as pixel-identical to the original. A CSS treatment of the unchanged original is preferable wherever exact gold-pixel preservation is required.

Prompt:

> Use case: precise-object-edit / logo night-mode color variant. EDIT TARGET is the exact supplied transparent Mecca Hotel logo. Make exactly ONE change: recolor ONLY the existing black MECCA wordmark, the smaller spaced HOTEL wordmark, and the small bottom horizontal ornament (lines and central diamond) to solid warm ivory #f3eadc so they are readable on a dark background. Keep the entire gold architectural ribbon emblem and separate gold star ABOVE the lettering pixel-for-pixel visually unchanged: exact gold colors, facet highlights, silhouette, internal cream-gold crossing ribbons, structure, positions and scale. Keep the SAME square 1254 by1254 canvas and original margins; identical composition, shapes, typography, letter spacing, positions, proportions and all alpha edges. Preserve every existing transparent region, with a genuinely transparent RGBA background. Do not crop, move, rotate, redraw, redesign, simplify, add a background/plate/shadow, add details, change gold hue, change emblem, or change star. Full complete logo visible. The lettering must still read exactly MECCA and HOTEL. Output transparent PNG color-only dark-mode companion asset matching the source.
