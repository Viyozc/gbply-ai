import { NextResponse } from "next/server";
import { generateGbpContent, isLLMConfigured, type GeneratedGbp } from "@/lib/llm";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!isLLMConfigured()) {
    return NextResponse.json(
      { error: "LLM not configured (set LLM_API_KEY). Add it in .env to enable generation." },
      { status: 503 }
    );
  }

  let body: { businessName?: string; category?: string; city?: string; notes?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.businessName) {
    return NextResponse.json({ error: "businessName is required" }, { status: 400 });
  }

  try {
    const content = await generateGbpContent({
      businessName: body.businessName,
      category: body.category ?? "",
      city: body.city ?? "",
      notes: body.notes,
    });

    // 落库（匿名试用 user_email 为空；失败不影响返回）
    if (supabase) {
      supabase
        .from("gbp_assets")
        .insert({
          business_name: body.businessName,
          category: body.category ?? null,
          city: body.city ?? null,
          posts: content.posts,
          qa: content.qa,
          description: content.description,
          attributes: content.attributes,
          review_reply: content.reviewReply,
        })
        .then(({ error }) => {
          if (error) console.error("gbp_assets insert failed", error.message);
        });
    }

    return NextResponse.json(content as GeneratedGbp);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 500 }
    );
  }
}
