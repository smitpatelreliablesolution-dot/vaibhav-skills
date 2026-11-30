import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
  // Expire only tagged catalog/translation/company caches without purging /admin or root layouts
  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ revalidated: true });
}
