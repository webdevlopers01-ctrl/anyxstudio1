import { permanentRedirect } from "next/navigation";

// The store lives on the homepage. Keep old bookmarks from opening the retired UI.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function Shop() {
  permanentRedirect("/#drops");
}
