'use server';

import { redirect } from 'next/navigation';
import { createClient } from '../../lib/supabase/server';

export async function cancelReservation(formData) {
  const reservationId = String(formData.get('reservation_id') || '');
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/signin?next=%2Fmis-pedidos');
  }

  if (!reservationId) {
    redirect('/mis-pedidos?error=cancelacion');
  }

  const { data, error } = await supabase
    .from('reservations')
    .update({ status: 'cancelled' })
    .eq('id', reservationId)
    .eq('customer_id', user.id)
    .in('status', ['pending', 'confirmed'])
    .gt('starts_at', new Date().toISOString())
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('[Cancelación de reserva]', error.message);
    redirect('/mis-pedidos?error=cancelacion');
  }

  if (!data) {
    redirect('/mis-pedidos?error=no-cancelable');
  }

  redirect('/mis-pedidos?cancelada=1');
}
