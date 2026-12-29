-- Expand private product-download storage MIME support for common archive variants.
-- Existing bucket privacy, size limit and access policies remain unchanged.
update storage.buckets
set allowed_mime_types = array[
  'application/zip',
  'application/x-zip-compressed',
  'application/vnd.rar',
  'application/x-rar-compressed',
  'application/x-compressed',
  'application/octet-stream',
  'application/pdf',
  'image/png',
  'image/jpeg',
  'video/mp4'
]
where id = 'product-downloads';
