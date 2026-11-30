-- La capacidad de cada oferta se comparte entre reservas con horarios solapados.
-- Bloquear la fila de la oferta serializa las confirmaciones concurrentes.
create or replace function public.check_reservation_capacity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  item_capacity integer;
  occupied_seats integer;
begin
  if new.status not in ('pending', 'confirmed') then
    return new;
  end if;

  select capacity into item_capacity
  from public.bookable_items
  where id = new.bookable_item_id
  for update;

  if not found then
    raise exception 'La opción seleccionada ya no está disponible';
  end if;

  select coalesce(sum(party_size), 0)::integer into occupied_seats
  from public.reservations
  where bookable_item_id = new.bookable_item_id
    and status in ('pending', 'confirmed')
    and starts_at < new.ends_at
    and ends_at > new.starts_at
    and (tg_op = 'INSERT' or id <> new.id);

  if occupied_seats + new.party_size > item_capacity then
    raise exception 'No hay suficientes asientos disponibles. Quedan %.',
      greatest(item_capacity - occupied_seats, 0);
  end if;

  return new;
end;
$$;

revoke all on function public.check_reservation_capacity() from public, anon, authenticated;

create trigger z_reservations_capacity_guard
before insert or update of bookable_item_id, starts_at, ends_at, party_size, status
on public.reservations
for each row execute function public.check_reservation_capacity();

-- Consulta de disponibilidad para mostrar el inventario sin exponer las reservas.
create or replace function public.get_available_seats(
  p_bookable_item_id uuid,
  p_starts_at timestamptz,
  p_ends_at timestamptz
)
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  item_capacity integer;
  occupied_seats integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Debes iniciar sesión para consultar la disponibilidad';
  end if;
  if p_starts_at <= now() or p_ends_at <= p_starts_at then
    raise exception 'El horario seleccionado no es válido';
  end if;

  select capacity into item_capacity
  from public.bookable_items b
  join public.establishments e on e.id = b.establishment_id
  where b.id = p_bookable_item_id and b.is_active and e.is_active;
  if not found then
    raise exception 'La opción seleccionada no está disponible';
  end if;

  select coalesce(sum(party_size), 0)::integer into occupied_seats
  from public.reservations
  where bookable_item_id = p_bookable_item_id
    and status in ('pending', 'confirmed')
    and starts_at < p_ends_at
    and ends_at > p_starts_at;

  return greatest(item_capacity - occupied_seats, 0);
end;
$$;

revoke all on function public.get_available_seats(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function public.get_available_seats(uuid, timestamptz, timestamptz) to authenticated;
