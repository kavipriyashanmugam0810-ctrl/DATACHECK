# DATACHECK — GitHub-only edition

This version is a static website. It uses HTML, CSS and JavaScript only. It runs validation in the visitor's browser and can be published with GitHub Pages. It does not need Flask, Python, Render or Railway.

## Publish using GitHub Pages

1. Create a GitHub repository named `DATACHECK`.
2. Upload `index.html`, `style.css`, `script.js` and this `README.md` to the repository root.
3. Open the repository's **Settings**.
4. Select **Pages** from the left menu.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Choose branch `main` and folder `/ (root)`, then click **Save**.
7. Wait for GitHub Pages to publish, then open the website link shown in the Pages section.

## Features

- CSV and Excel (.xlsx) upload, including drag and drop.
- Whole-row duplicate detection.
- Repeated values in user-selected columns.
- Missing cell detection.
- Common email, date and phone format checks based on column names.
- Summary dashboard and detailed findings table.
- CSV and Excel report downloads.
- Responsive layout.
- Distinctive editorial data-console design with day and dark themes; preference is remembered in the browser.

## Important differences

- This edition runs entirely in the browser. Files are not sent to a DATACHECK backend.
- Excel reading and Excel report export use the SheetJS library from a public CDN, so an internet connection is required for those functions.
- The Claude API feature is not included. A secret Claude API key must not be placed in browser JavaScript because visitors could view it. The guidance shown is generated locally using simple rules, not by Claude.
- Validation is based on common format checks. It cannot confirm that an email or phone number exists or that a date is correct for your business.
- No login or user accounts are included. Do not treat this as an authenticated company document system.

## Project files

- `index.html` — page layout
- `style.css` — design and responsive layout
- `script.js` — file reading, validation and report downloads
