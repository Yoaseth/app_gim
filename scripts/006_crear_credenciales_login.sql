create table if not exists accesos_ingresos (
  id uuid primary key default uuid_generate_v4(),
  usuario text unique not null,
  contraseña text not null,
  creado_en timestamp default now()
);