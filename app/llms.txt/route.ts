import { buildLlmsTxt, llmsHeaders } from "@/lib/llms";

// Rebuilt at most hourly, so a rate or content change reaches AI crawlers
// without a redeploy.
export const revalidate = 3600;

export async function GET() {
  return new Response(await buildLlmsTxt(), { headers: llmsHeaders });
}
