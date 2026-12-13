import { NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json({ error: "El carrito está vacío" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { error: "Falta configurar Supabase en el servidor" },
        { status: 500 }
      );
    }

    const ids = items.map((item: { id: string }) => item.id);
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name, price, stock")
      .in("id", ids)
      .eq("active", true);

    if (productsError) throw productsError;

    const preferenceItems = items.map((item: { id: string; quantity: number }) => {
      const product = products?.find((p) => p.id === item.id);
      if (!product) throw new Error("Producto no encontrado");
      const quantity = Math.max(1, Number(item.quantity) || 1);
      if (product.stock < quantity) {
        throw new Error(`No hay stock suficiente de ${product.name}`);
      }
      return {
        title: product.name,
        quantity,
        unit_price: Number(product.price),
        currency_id: "ARS",
      };
    });

    const total = preferenceItems.reduce(
    (sum: number, item: { unit_price: number; quantity: number }) =>
    sum + item.unit_price * item.quantity,
    0
    );

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({ total, status: "pending" })
      .select("id")
      .single();

    if (orderError) throw orderError;

    await supabase.from("order_items").insert(
      items.map((item: { id: string; quantity: number }) => {
        const product = products?.find((p) => p.id === item.id);
        return {
          order_id: order.id,
          product_id: item.id,
          quantity: item.quantity,
          unit_price: Number(product?.price ?? 0),
        };
      })
    );

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json(
        { error: "Falta configurar Mercado Pago" },
        { status: 500 }
      );
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);

    const result = await preference.create({
      body: {
        items: preferenceItems,
        external_reference: order.id,
        back_urls: {
          success: `${siteUrl}/carrito?status=success`,
          failure: `${siteUrl}/carrito?status=failure`,
          pending: `${siteUrl}/carrito?status=pending`,
        },
        auto_return: "approved",
        notification_url: `${siteUrl}/api/webhook`,
      },
    });

    return NextResponse.json({ init_point: result.init_point });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error inesperado";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
