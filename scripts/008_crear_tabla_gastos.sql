create table if not exists gastos (
  id uuid primary key default uuid_generate_v4(),
  descripcion text not null,
  monto numeric(10,2) not null,
  fecha timestamp default now(),
  creado_por text default 'admin'
);

