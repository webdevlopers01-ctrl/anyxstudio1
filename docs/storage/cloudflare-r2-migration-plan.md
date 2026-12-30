# ANYX STUDIO — Cloudflare R2 Storage Migration Plan

Status: planning / preview branch only  
Production branch: `main` (unchanged)  
Preview branch: `preview/cloudflare-r2-storage-migration`

## Goals

- Keep Supabase Postgres, Auth, RLS, profiles, orders, Razorpay records, customer accounts, and inventory unchanged.
- Move object storage and public media delivery from Supabase Storage to Cloudflare R2.
- Reduce Supabase Storage cached-egress pressure without changing application behavior or deleting existing data.
- Preserve private access for paid downloadable products.
- Make migration reversible until every asset and workflow is verified.

## Current application findings

- Browser and server Supabase clients are in `lib/supabase/client.ts` and `lib/supabase/server.ts`.
- Homepage media records are read from `home_media_slots`; current homepage code expects 18 card slots and 25 logo slots.
- Homepage media uploads currently use the Supabase Storage bucket `work-media`.
- Display posts are read from `work_posts`; post media uploads currently use `work-media`.
- Product download uploads currently use the private Supabase Storage bucket `product-downloads` (confirm all upload and download paths before migration).
- Existing database rows contain public URLs and/or storage paths. These must remain intact during the migration; do not rewrite or delete them until a verified mapping and rollback plan exist.

## Target architecture

- Supabase remains the system of record for relational data, authentication, authorization, and business workflows.
- Cloudflare R2 stores binary objects: homepage logos/cards, Display media, product covers, and downloadable product files.
- Public visual media is delivered through a dedicated custom media hostname backed by R2 and Cloudflare caching.
- Paid downloads remain private: use a server-side authenticated route to verify the Supabase user and purchase entitlement, then issue a short-lived R2 presigned GET URL. Never expose R2 secret credentials or make the downloads bucket public.
- R2 credentials are server-only environment variables. No R2 secret may use a `NEXT_PUBLIC_` prefix.

## Required configuration (never commit values)

- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_PUBLIC`
- `R2_BUCKET_PRIVATE`
- `R2_PUBLIC_BASE_URL` (custom media hostname)
- Optional server-side cache/signing configuration as required by implementation.

Use separate public-media and private-download buckets (or strictly separated prefixes with equivalent access controls). Configure CORS only for the production and approved preview origins that need browser uploads; prefer server-mediated uploads for private files.

## Phased implementation

### Phase 0 — Protect and inventory (no production writes)
1. Confirm Supabase project is accessible again; the current organization dashboard showed Cached Egress at 17.992 GB / 5 GB and services restricted.
2. Export database schema and take a database backup before any data migration.
3. Inventory every Supabase Storage bucket, object count, total bytes, MIME types, public/private setting, and object paths.
4. Inventory every database reference to Supabase Storage URLs/paths, including `home_media_slots`, `work_posts`, product cover records, and `product_items`.
5. Confirm current storage policies and product purchase-entitlement checks.
6. Produce a manifest with source bucket/path, destination bucket/key, byte size, MIME type, visibility, and referencing table/row. Do not log signed URLs or secrets.

### Phase 1 — R2 foundation (preview only)
1. Create R2 buckets and API credentials in Cloudflare dashboard.
2. Configure a dedicated media hostname and HTTPS.
3. Add a server-only R2 client using the S3-compatible API and a supported AWS S3 SDK.
4. Add typed helpers for upload, delete, public URL generation, object existence/head checks, and private presigned downloads.
5. Add size/type validation and safe object-key generation.
6. Add health/config checks that fail closed if required secrets are absent.

### Phase 2 — Dual-read / controlled uploads (preview only)
1. Add a storage provider abstraction; retain Supabase Storage as the legacy provider.
2. Read existing records using their current Supabase URLs without changing them.
3. Upload new preview assets to R2 and store an explicit provider/key reference in metadata or a backward-compatible DB field.
4. Do not silently infer provider from URL if an explicit source marker can be stored.
5. Ensure replacement/deletion only affects the object belonging to the selected provider.

### Phase 3 — Copy and verify existing objects
1. Copy from Supabase Storage to R2 using the manifest.
2. Verify every copied object by byte size and checksum where available; verify content-type and public/private access.
3. Generate a mapping report and identify missing, duplicate, or inaccessible source objects.
4. Keep all source objects in Supabase Storage untouched during verification.
5. Confirm all existing logo slots, card slots, Display posts, product images, and paid downloads resolve correctly in preview.

### Phase 4 — Workflow validation
Test in preview using non-production test accounts and test products:
- Owner Panel: upload/replace/remove card and logo; verify slot metadata.
- Display: create/edit/delete a test post and verify its image/video.
- Shop: create a test product with cover and multiple downloadable files.
- Customer inventory: purchase test flow or controlled entitlement fixture; download every file via short-lived signed URL.
- Verify unauthenticated users cannot access private downloads.
- Verify existing Supabase Auth, RLS, Razorpay webhook, orders, and inventory are unchanged.
- Test mobile and desktop image rendering, caching headers, and failure/retry behavior.

### Phase 5 — Cutover and rollback
1. Cut over only after all preview checks pass and user explicitly approves production deployment.
2. Use a reversible feature flag/provider setting for the production storage backend.
3. Keep Supabase source objects and DB references during a defined rollback window.
4. Monitor R2 request/error metrics and Supabase cached egress.
5. Remove legacy Supabase objects only after explicit approval, verified backups, and a completed retention window.

## Security and reliability requirements

- R2 secret keys must only be used server-side.
- Private product downloads must be authorized against Supabase purchase/inventory records before signing.
- Never expose the private bucket or long-lived object credentials to the browser.
- Restrict CORS to known site origins; validate file type, extension, size, and generated keys.
- Add upload cleanup for failed DB writes, but do not delete a previous asset until the replacement DB reference is committed and verified.
- Preserve all current database IDs, ownership fields, RLS policies, and payment/inventory logic.
- Add explicit UI errors for storage/database failures; do not display an empty-content state when a fetch failed.

## Cost and quota note

R2 advertises no internet egress charge, but storage capacity, Class A/B request quotas, and any paid usage still apply. This is not an unlimited-free guarantee. Optimize images (WebP/AVIF where appropriate), cache public assets, and measure actual request/storage usage before launch.

## Current implementation status

- [x] Created isolated preview branch from current `main`.
- [x] Documented target architecture and safety constraints.
- [ ] Supabase database/storage backup and object inventory.
- [ ] Cloudflare R2 bucket/credentials/hostname setup.
- [ ] Storage provider abstraction and preview implementation.
- [ ] Asset copy and checksum verification.
- [ ] Preview workflow/security tests.
- [ ] User approval for production cutover.

No production code, database records, storage objects, or live environment variables have been changed by this planning commit.
