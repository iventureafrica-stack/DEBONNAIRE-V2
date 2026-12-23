# DÉBONNAIRE backup and installation

Snapshot of the published DÉBONNAIRE storefront, version 178, 21 December 2026.

## Contents

- `source/` — application source, dependency lockfile, CMS, APIs, design assets and database migrations.
- `media/originals/` — 4,818 recovered original image files, including historical assets. The current storefront also contains small static assets in `source/public/`.
- `media/manifest.json` — file sizes and SHA-256 checksums.
- `database/` — live D1 table snapshots and `restore.sql` for a fresh database.
- `source/scripts/backup/` — local preparation, administrator setup, database restore and optional R2 upload utilities.

The live products and journal are largely source-code catalogues. Database snapshots capture the current CMS overrides and settings. Admin sessions and rate-limit counters are intentionally excluded. Production secrets are never included. Historical media can include files no longer used in the current storefront. The snapshot is not a copy of the hosting account, DNS or Cloudflare configuration.

## Run locally

Install Node.js 22.13 or newer and npm. Extract both ZIP files into the same directory, merging their DEBONNAIRE-backup folders. Keep the folders together. Use a terminal inside `DEBONNAIRE-backup/source`.

1. Install dependencies

   ```sh
   npm ci
   ```

2. Verify media checksums, copy images into the local public directory, and create local secrets. Replace the email with your administrator email.

   ```sh
   node scripts/backup/prepare-local.mjs owner@example.com
   ```

   This creates `.dev.vars` if it does not already exist. It generates a new media-signing key. Do not commit or share that file. Local images are served directly for convenience. Do not deploy the populated `public/` directory to a public host.

3. Build the Worker and restore the database into an empty local D1 database

   ```sh
   npm run build
   node scripts/backup/restore-local-db.mjs
   ```

   The restore creates tables and imports the snapshot. It is intended for a **new** database. If you already have local data, back it up first. Do not rerun the restore over an existing database.

4. Create a local administrator password

   ```sh
   node scripts/backup/create-admin.mjs owner@example.com
   node scripts/backup/restore-local-db.mjs .local-admin.sql
   ```

   Use the same email as in `.dev.vars`. The password is entered hidden. Delete `.local-admin.sql` after import. This bootstrap is for an administrator controlling the local installation. The hosted setup screen requires a verified owner identity.

5. Start the local Worker

   ```sh
   node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js dev --config dist/server/wrangler.json --local --persist-to .wrangler/state --env-file .dev.vars --ip 127.0.0.1 --port 8787
   ```

   Open http://127.0.0.1:8787 and http://127.0.0.1:8787/admin. Keep the terminal running. Stop with Ctrl+C. After changing source, rebuild before restarting this command. If secure-cookie login behaves differently in your browser, use a trusted local HTTPS setup.

## Restore to Cloudflare

Use a **new** Cloudflare account resources or dedicated empty database and private R2 bucket. This source was built for Cloudflare Workers, D1 and R2. It is not a static HTML site or a PHP application.

1. Install dependencies as above. Create a D1 database and private R2 bucket in your Cloudflare account. Keep the bucket private.
2. Build from a **fresh extraction**, without running the local media-copy step. Run `npm ci` and `npm run build`. The source public directory should contain only the files originally supplied there.
3. Set the following environment variables to your own resource names and ID, then generate a production configuration.

   ```sh
   export CLOUDFLARE_WORKER_NAME=your-worker
   export CLOUDFLARE_DATABASE_ID=your-database-uuid
   export CLOUDFLARE_DATABASE_NAME=your-database
   export CLOUDFLARE_R2_BUCKET=your-private-bucket
   node scripts/backup/configure-cloudflare.mjs
   ```

   Review `dist/server/wrangler.production.json`. Regenerate it after every build. On Windows, set variables with PowerShell `$env:NAME="value"` instead.
4. Import the snapshot into the **empty** remote D1 database. Verify the target before running.

   ```sh
   npx wrangler d1 execute DB --remote --config dist/server/wrangler.production.json --file ../database/restore.sql
   ``` Configure a new administrator via the local hash-generation script and securely import only its SQL, or use the verified-owner setup flow if your host supports it. Never upload the local SQL file publicly.
5. Restore media to R2. Install Python 3 and `boto3` in a virtual environment. Set `CLOUDFLARE_ACCOUNT_ID`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` to credentials scoped to the new bucket. These are not included in this backup. From `source/` run

   ```sh
   python scripts/backup/upload-r2.py --bucket YOUR_PRIVATE_BUCKET
   python scripts/backup/upload-r2.py --bucket YOUR_PRIVATE_BUCKET --apply
   ```

   The first command verifies checksums only. The second uploads under `protected/originals/`. The media uploader does not delete existing objects, but can replace matching keys, so use a new bucket.
6. Set Worker secrets `ADMIN_EMAIL` and `MEDIA_SIGNING_KEY` using Wrangler secret management. Generate a new cryptographically random signing key of at least 32 characters. Do not reuse or publish secrets. The original Sites identity integration is platform-specific. On a standalone Worker use the password login and adapt any owner-verification routes before relying on them.
7. Deploy using your reviewed Wrangler configuration.

   ```sh
   npx wrangler secret put ADMIN_EMAIL --config dist/server/wrangler.production.json
   npx wrangler secret put MEDIA_SIGNING_KEY --config dist/server/wrangler.production.json
   npx wrangler deploy --config dist/server/wrangler.production.json
   ```
 Configure your domain and HTTPS separately. Sites-hosted deployments require the Sites platform’s own deployment workflow and bindings; this ZIP cannot recreate the existing Sites project automatically.

## Verification

Check the homepage, Accessories intro, three Paul Smith product pages, gallery images, search, currency selector, wishlist, bag, admin login and a test enquiry. Confirm database bindings and R2 access. Verify mobile widths and verify that private bucket access is not public. Back up the restored database and bucket periodically.

## Backup limits

The media archive was reconstructed from source history plus the latest referenced missing images. Five historical images were compared byte-for-byte with the live site and all matched. The 23 missing referenced image paths were downloaded successfully. There is no independent R2 inventory export, so unreferenced live objects or separately uploaded files may be absent. The current CMS product, order, enquiry and journal tables were empty at export; settings were captured. Production credentials, deployment identity, external services, domain settings and ephemeral sessions are excluded. Keep the archive private and maintain a separate encrypted copy.

## Test status

Dependency installation, production build, media checksum verification, local D1 import and administrator SQL import succeeded during packaging. The sandbox blocked the Wrangler development server with a system network-interface error, so the live local browser session was not verified. Cloudflare production deployment was not attempted.
