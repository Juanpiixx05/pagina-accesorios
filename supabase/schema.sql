create extension if not exists pgcrypto;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  created_at timestamptz default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text,
  customer_email text,
  total numeric(10,2) not null default 0,
  status text not null default 'pending',
  payment_id text,
  created_at timestamptz default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null
);

alter table categories enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

drop policy if exists "Categorias publicas" on categories;
create policy "Categorias publicas" on categories
  for select using (true);

drop policy if exists "Productos activos publicos" on products;
create policy "Productos activos publicos" on products
  for select using (active = true);

insert into categories (name, slug) values
  ('Fundas', 'fundas'),
  ('Cargadores', 'cargadores'),
  ('Auriculares', 'auriculares')
on conflict (slug) do nothing;

insert into products (category_id, name, description, price, stock, image_url)
select c.id, 'Funda transparente', 'Funda antiimpacto compatible con varios modelos.', 8500, 20,
  'https://placehold.co/600x600/e2e8f0/334155?text=Funda'
from categories c where c.slug = 'fundas'
and not exists (select 1 from products where name = 'Funda transparente');

insert into products (category_id, name, description, price, stock, image_url)
select c.id, 'Cargador rápido 20W', 'Cargador USB-C de pared con carga rápida.', 15000, 15,
  'https://placehold.co/600x600/e2e8f0/334155?text=Cargador'
from categories c where c.slug = 'cargadores'
and not exists (select 1 from products where name = 'Cargador rápido 20W');

insert into products (category_id, name, description, price, stock, image_url)
select c.id, 'Auriculares inalámbricos', 'Auriculares Bluetooth con estuche de carga.', 32000, 10,
  'https://placehold.co/600x600/e2e8f0/334155?text=Auriculares'
from categories c where c.slug = 'auriculares'
and not exists (select 1 from products where name = 'Auriculares inalámbricos');
