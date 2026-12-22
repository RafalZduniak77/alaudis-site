import { galleryDataset, galleryProjectId } from "@/lib/gallery/config";
import { publishedAsset } from "@/lib/gallery/server";
import { mediaResponse } from "@/lib/gallery/delivery";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ kind: string; id: string; part: string }> };

export async function GET(request: Request, context: Params) {
  const { kind, id, part } = await context.params;
  if ((kind !== "photo" && kind !== "video") || (kind === "video") !== (part === "film")) {
    return new Response(null, { status: 404 });
  }
  return mediaResponse(request, kind, galleryProjectId, galleryDataset, () => publishedAsset(id, part));
}

export const HEAD = GET;
