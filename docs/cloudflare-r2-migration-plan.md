# ANYX STUDIO — Cloudflare R2 storage migration

Status: planning/audit branch only. Production is unchanged.

## Safety rules
- Keep `main` and the production Vercel domain untouched.
- Keep Supabase Postgres, Auth, RLS, RPCs, orders, Razorpay, inventory and customer profiles.
- Do not delete or overwrite any Supabase Storage object or database row during migration.
- Copy objects first, verify byte counts/checksums and access behavior, then switch reads/writes in preview.
- Retain the old Supabase object paths and URLs as rollback references until production approval.
- Never expose R2 secret access keys in browser code or commit them to Git.

## Existing storage usage found in the repository
- Public media bucket `work-media`: homepage media slots (18 cards + 25 logo slots), product cover images, and Display/work post media.
- Private bucket `product-downloads`: paid downloadable product files; customer inventory currently creates 300-second Supabase signed URLs.
- Private bucket `anyx-uploads`: customer/project request reference files; Owner Panel currently creates 300-second signed URLs.
- Supabase tables/columns keep metadata and references:
  - `home_media_slots.image_url`, `home_media_slots.storage_path`
  - `products.cover_image_url`
  - `work_posts.media_url`
  - `product_items.file_path`
  - project request upload paths (confirm exact column during full audit)

## Target architecture
- Supabase remains the system of record for Postgres, Auth, RLS and business data.
- R2 public-media bucket + custom public media domain for public images/videos.
- R2 private-downloads bucket for purchased assets; issue short-lived signed download URLs only after server-side purchase/ownership checks.
- R2 private-uploads bucket for customer reference uploads; issue short-lived signed read URLs only to authorized Owner/assigned staff.
- Browser never receives R2 account credentials or S3 secret keys. Browser upload/download authorization goes through authenticated Next.js route handlers.
- Set long-lived immutable cache headers for versioned public media; use image resizing/format optimization before upload where practical.

## Migration phases
1. Audit every Supabase Storage read/write/delete and every DB column containing a storage URL/path.
2. Add a server-only R2 S3-compatible client and typed storage adapter behind environment variables.
3. Add authenticated upload/signing route handlers with role/ownership checks and strict MIME/size/path validation.
4. Add a dry-run migration script that inventories objects and metadata without modifying source data.
5. Copy public and private objects to R2 with stable keys; verify object count, size and checksum. Do not delete source objects.
6. Update metadata URLs/keys in a reversible, logged database migration only after copy verification.
7. Update Owner Panel, Display, homepage, shop, customer inventory, project request reference links and delete flows to use the adapter.
8. Test preview end-to-end: owner uploads, customer uploads, public image delivery, private reference authorization, paid download authorization, Razorpay purchase-to-inventory flow, and cleanup.
9. Obtain user approval before production cutover. Keep a documented rollback path to Supabase URLs/paths.

## Required Cloudflare setup (user action later)
Create three R2 buckets:
- `anyx-public-media`
- `anyx-private-downloads`
- `anyx-private-uploads`

Enable a custom domain only for the public media bucket. Keep both private buckets non-public.
Create a scoped R2 API token with object read/write permissions only for these buckets. Add its credentials as Vercel Preview environment secrets only. Do not send secrets in chat or commit them.

## Preview environment variables (names only)
- `CLOUDFLARE_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_PUBLIC_BUCKET`
- `R2_PRIVATE_DOWNLOADS_BUCKET`
- `R2_PRIVATE_UPLOADS_BUCKET`
- `R2_PUBLIC_BASE_URL`

## Exit criteria before production
- All source objects copied and checksum-verified.
- No public/private access leak; private objects are not anonymously reachable.
- Owner Panel and customer flows pass in preview.
- No Supabase Storage reads/writes remain in the migrated paths.
- Production secrets and bucket configuration reviewed separately.
- Explicit user approval received for production cutover.
