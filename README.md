# Accesorios para celulares

Tienda base hecha con Next.js 15, Tailwind CSS, Supabase y Mercado Pago Checkout Pro.

## 1. Instalar

```bash
npm install
```

## 2. Configurar Supabase

1. Creá un proyecto en [Supabase](https://supabase.com).
2. Abrí el SQL Editor y ejecutá el contenido de `supabase/schema.sql`.
3. En Project Settings > API copiá:
   - Project URL
   - anon public key
   - service_role key

## 3. Variables de entorno

Copiá `.env.example` a `.env.local` y completá:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
MERCADOPAGO_ACCESS_TOKEN=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

La `service_role` key solo se usa en el servidor. No la expongas en el navegador.

## 4. Ejecutar

```bash
npm run dev
```

Abrí `http://localhost:3000`.

## 5. Mercado Pago

1. Creá una aplicación en el panel de desarrolladores de Mercado Pago.
2. Copiá el Access Token de prueba o producción.
3. Para probar el webhook en local, exponé tu puerto con ngrok y actualizá `NEXT_PUBLIC_SITE_URL`.

## Estructura

- `app/`: páginas y rutas API.
- `components/`: header, tarjetas y botones.
- `context/`: carrito con localStorage.
- `lib/`: clientes de Supabase y tipos.
- `supabase/schema.sql`: tablas, políticas y datos de ejemplo.

## Pendientes para producción

- Verificar la firma del webhook de Mercado Pago.
- Agregar panel de administración con autenticación.
- Validar stock y crear la orden dentro de una transacción.
- Agregar datos del cliente y envío.
