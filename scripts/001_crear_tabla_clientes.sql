create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  apellido text not null,
  correo text not null unique,
  telefono text not null,
  plan_membresia text not null check (plan_membresia in ('2 dias', '3 dias' ,'4 dias', 'Libre')),
  fecha_registro timestamp with time zone default now(),
  activo boolean default true
);


alter table public.clientes enable row level security;


create policy "Permitir lectura de clientes"
  on public.clientes for select
  using (true);

create policy "Permitir inserción de clientes"
  on public.clientes for insert
  with check (true);

create policy "Permitir actualización de clientes"
  on public.clientes for update
  using (true);

create policy "Permitir eliminación de clientes"
  on public.clientes for delete
  using (true);


create index if not exists idx_clientes_correo on public.clientes(correo);
create index if not exists idx_clientes_activo on public.clientes(activo);
