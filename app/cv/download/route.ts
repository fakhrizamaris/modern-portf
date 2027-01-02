import { readFile } from "node:fs/promises";
import path from "node:path";
export const dynamic = "force-static";
export async function GET() {
  const bytes = await readFile(
    path.join(process.cwd(), "public", "cv", "Fakhri_Djamaris_CV.pdf"),
  );
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Fakhri_Djamaris_CV.pdf"',
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
