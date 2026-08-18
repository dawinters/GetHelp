# Hosting Get Help Sacramento on Amazon S3

Amazon S3 serves static files; it does not run Node.js, Vinext, TypeScript, or
the files in a GitHub source archive. This repository therefore includes a
dedicated static export command. The finished website is written to
`dist/client/`.

## Easiest option: download the finished GitHub artifact

Every push to `main` runs the **Build S3 website** workflow:

1. Open the repository's **Actions** tab.
2. Open the latest successful **Build S3 website** run.
3. Download the `get-help-sacramento-s3-...` artifact at the bottom of the run.
4. Extract that ZIP and upload all of its contents to the root of the S3
   bucket.

This artifact is the deployable ZIP. GitHub's **Code → Download ZIP** file is a
source archive and still needs the build steps below. Workflow artifacts are
retained for 30 days and a new one is created after every push to `main`.

## Build the upload-ready website

Install Node.js 22.13 or newer, download and extract the GitHub source archive,
then run these commands from the extracted project folder:

```bash
npm ci
npm run build:s3
```

Upload the **contents** of `dist/client/` to the root of the S3 bucket. Do not
upload the `dist/client` directory as an extra nested folder, and do not upload
the GitHub source ZIP itself.

The root of the bucket should contain `index.html`, `_next/`, the logo, and the
other public assets.

## Direct S3 website hosting

In the S3 console:

1. Open the bucket and choose **Properties**.
2. Under **Static website hosting**, choose **Edit**, enable hosting, and choose
   **Host a static website**.
3. Set **Index document** to `index.html`.
4. Set **Error document** to `404.html` if the export contains that file;
   otherwise use `index.html` for this single-page site.
5. Configure public-read access and the bucket policy only if you intentionally
   want to expose the S3 website endpoint directly.
6. Upload every file and folder inside `dist/client/`.

For repeat uploads with the AWS CLI, use separate cache policies for the main
site files and content-hashed assets:

```bash
aws s3 sync dist/client/ s3://YOUR_BUCKET_NAME/ \
  --delete \
  --exclude "_next/static/*" \
  --cache-control "no-store, max-age=0"

aws s3 sync dist/client/_next/static/ s3://YOUR_BUCKET_NAME/_next/static/ \
  --delete \
  --cache-control "public, max-age=31536000, immutable"
```

`--delete` removes old hashed JavaScript and CSS objects that are no longer part
of the current build. Double-check the bucket name before using it.

## Recommended production setup: CloudFront and a private bucket

For a public civic-service website, use CloudFront in front of S3 so visitors
receive HTTPS and the bucket can remain private. Configure the S3 bucket as a
regular S3 origin—not an S3 website endpoint—and use CloudFront Origin Access
Control (OAC). Set the CloudFront default root object to `index.html`, redirect
HTTP viewers to HTTPS, and attach your domain certificate from AWS Certificate
Manager. Add a CloudFront response-headers policy for the same security headers
documented in `worker/index.ts`, because S3 files cannot reproduce the live
worker's response-header logic by themselves.

After uploading an updated build, create a CloudFront invalidation for `/*` or
use short cache settings for HTML and long cache settings for hashed assets.

## Safety and release checks

Before public launch:

1. Open the deployed URL in a private test browser window.
2. Confirm the header logo, search, categories, directory filters, external
   justice links, mobile layout, and English/Spanish controls.
3. Test **Quick exit** and the double-Escape shortcut. Confirm Back does not
   reopen the site.
4. Confirm there are no analytics or tracking requests.
5. Replace and verify all fictional demonstration service listings.
6. Run keyboard, screen-reader, and WCAG 2.1 AA checks.

The existing Docker and Sites deployment commands remain available. Only
`npm run build:s3` enables the S3-specific static export.
