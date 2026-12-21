# Mecca Hotel profile

The downloadable three-page hotel profile follows the Hadith summary's actual visual language: landscape 1440 x 810 pt, deep navy, gold hairline frames and ornaments, serif display headings, light sans-serif body text, and large hotel photographs. It uses Mecca branding and the latest approved Deluxe Room with Balcony room photograph.

## Deliverables

- `mecca-hotel-profile.pdf`: complete profile.
- `../../web/public/docs/mecca-hotel-profile.pdf`: identical public download copy.
- `build-profile.py`: reproducible ReportLab/Pillow generator, using assets under `web/public/images`.
- `pages/page-1.png`, `page-2.png`, `page-3.png`: latest full-page Poppler renders at 80 dpi, inspected individually.
- `mecca-hotel-profile-preview.jpg`: compact three-page preview.
- `profile-manifest.json`: factual scope, source image paths, official links, and fonts.
- `qa-report.json`: page count, page dimensions, extracted-text bounds, expected facts, clickable URL annotations, and matching public-copy verification.

## Regenerate

Use Python 3 with `reportlab` and `Pillow` installed:

```powershell
python output/pdf/build-profile.py
pdftoppm -r 80 -png output/pdf/mecca-hotel-profile.pdf output/pdf/pages/page
```

Run commands from the `makka-hotel-2` directory. The generator embeds Georgia and Calibri from Windows Fonts when available; set `MECCA_PROFILE_FONT_DIR` to an equivalent font directory on another host. Standard PDF Times/Helvetica faces are fallback choices. Font files are not copied into the repository.

## Content

Only confirmed Mecca facts are included: 30 rooms, four-star class rating, Standard Room and Deluxe Room with Balcony, Tashkent in Uzbekistan, Saji Nusantara Restaurant, 7oz Espresso, and Soonest placeholders for 7oz Espresso and Lounge Bar photography. Official website, Instagram and the corrected Maps shortlink are embedded as clickable annotations; the QR code contains the same corrected Maps shortlink. No unconfirmed telephone number, email address, room area, land size, event capacity or wellness facilities are invented.

## Inspection

All three final PNGs were rendered and inspected after correcting the initial character-spacing state leak and stepped-gradient seams. Final body text fits within its columns, photo frames and captions do not overlap, room photographs retain full landscape framing, and the cover gradient is smooth. The PDF has three unencrypted pages, no JavaScript, no forms, five clickable URL annotations, no extracted words outside page bounds, and an identical public download copy.
