import { permanentRedirect } from "next/navigation";

// Product discovery is intentionally kept on the homepage selling section.
// This catches old links without exposing the retired product-detail UI.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function LegacyProductPage() {
  permanentRedirect("/#drops");
}
