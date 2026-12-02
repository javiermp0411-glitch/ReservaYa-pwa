'use server';

import { redirect } from 'next/navigation';
import { createClient } from '../../lib/supabase/server';

export async function createReservation(formData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/signin');

  const itemId = String(formData.get('bookable_item_id') || '');
  const date = String(formData.get('booking_date') || '');
  const partySize = Number(formData.get('party_size'));
  if (!itemId || !date || !Number.isInteger(partySize) || partySize < 1) {
    redirect('/reservar?error=datos');
  }

  const { error } = await supabase.from('reservations').insert({
    customer_id: user.id,
    bookable_item_id: itemId,
    starts_at: new Date(`${date}T12:00:00`).toISOString(),
    ends_at: new Date(new Date(`${date}T12:00:00`).getTime() + 86400000).toISOString(),
    party_size: partySize,
  });
  if (error) {
    const message = error.message?.includes('asientos disponibles') ? 'sin-cupo' : 'reserva';
    redirect(`/reservar?error=${message}`);
  }
  redirect('/mis-pedidos?confirmada=1');
}

export async function checkAvailableSeats(itemId, date, partySize, durationMinutes) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) {
      console.error('[Disponibilidad] Error de autenticación:', authError.message);
      return { available: null, error: 'availability-unavailable' };
    }
    if (!user) return { available: null, error: 'sign-in-required' };
    if (!date) return { available: null, error: 'date-required' };

    const { data: item, error: itemError } = await supabase
      .from('bookable_items')
      .select('duration_minutes, pricing_unit')
      .eq('id', itemId)
      .single();
    if (itemError || !item) {
      console.error('[Disponibilidad] No se pudo cargar la opción:', itemError?.message);
      return { available: null, error: 'availability-unavailable' };
    }

    const start = new Date(`${date}T12:00:00`);
    const duration = item.pricing_unit === 'night' ? 1440 : item.duration_minutes;
    const { data, error } = await supabase.rpc('get_available_seats', {
      p_bookable_item_id: itemId,
      p_starts_at: start.toISOString(),
      p_ends_at: new Date(start.getTime() + duration * 60000).toISOString(),
    });
    if (error) {
      console.error('[Disponibilidad] Error al consultar asientos:', error.message);
      return { available: null, error: 'availability-unavailable' };
    }
    return { available: data, enough: data >= partySize };
  } catch (error) {
    console.error('[Disponibilidad] No se pudo completar la consulta:', error.message);
    return { available: null, error: 'availability-unavailable' };
  }
}
