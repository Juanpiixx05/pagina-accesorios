import { NextResponse } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const paymentId = body?.data?.id;

    if (!paymentId) return NextResponse.json({ ok: true });

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const supabase = getSupabaseAdmin();

    if (!accessToken || !supabase) {
      return NextResponse.json({ ok: true });
    }

    const client = new MercadoPagoConfig({ accessToken });
    const payment = new Payment(client);
    const result = await payment.get({ id: paymentId });

    const orderId = result.external_reference;
    const status = result.status === "approved" ? "paid" : result.status;

    if (orderId) {
      await supabase.from("orders").update({ status }).eq("id", orderId);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
