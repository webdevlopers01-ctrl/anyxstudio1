type ImageKitUploadOptions = { folder: string; file: File };

export async function uploadToImageKit({ folder, file }: ImageKitUploadOptions): Promise<{ url: string; fileId: string; name: string }> {
  const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;
  if (!endpoint) throw new Error("ImageKit URL endpoint is not configured.");

  const authResponse = await fetch("/api/imagekit-auth", { method: "POST", credentials: "same-origin" });
  const auth = await authResponse.json().catch(() => ({}));
  if (!authResponse.ok) throw new Error(auth.error || "ImageKit authorization failed.");

  const body = new FormData();
  body.append("file", file);
  body.append("fileName", file.name.replace(/[^a-zA-Z0-9._-]/g, "-"));
  body.append("folder", folder);
  body.append("useUniqueFileName", "true");
  body.append("publicKey", auth.publicKey);
  body.append("token", auth.token);
  body.append("expire", String(auth.expire));
  body.append("signature", auth.signature);

  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", body });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.url) throw new Error(result.message || result.help || "ImageKit upload failed.");
  return { url: result.url, fileId: result.fileId, name: result.name };
}
