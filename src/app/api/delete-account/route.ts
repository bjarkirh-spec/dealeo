import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  await admin.from("favorites").delete().eq("user_id", user.id);
  await admin.from("user_redemptions").delete().eq("user_id", user.id);
  await admin.from("restaurant_follows").delete().eq("user_id", user.id);
  await admin.from("reviews").delete().eq("user_id", user.id);
  await admin.from("deal_tips").delete().eq("user_id", user.id);
  await admin.auth.admin.deleteUser(user.id);

  return NextResponse.json({ ok: true });
}
