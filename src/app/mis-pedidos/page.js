import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CalendarDays, ClipboardList } from 'lucide-react';
import { createClient } from '../../lib/supabase/server';
import { cancelReservation } from './actions';
import ClearPendingBooking from '../../components/booking/ClearPendingBooking';

const STATUS = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
  completed: 'Completada',
};

export default async function MyOrdersPage({ searchParams }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/signin');

  const { data: orders, error } = await supabase
    .from('reservations')
    .select('id, booking_code, starts_at, party_size, status, total_price, currency, bookable_items(name, establishments(name, category, location))')
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <section className="max-w-4xl mx-auto px-4 py-10">
      {params?.pending_booking_id && <ClearPendingBooking requestId={params.pending_booking_id} />}
      <h1 className="text-3xl font-black text-slate-900">Mis pedidos</h1>
      <p className="mt-2 text-slate-500">Tus reservas y servicios asociados a esta cuenta.</p>
      {params?.confirmada && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-emerald-800">¡Reserva registrada! Puedes consultar aquí su estado.</p>}
      {params?.cancelada && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-emerald-800">La reserva se canceló correctamente y sus asientos volvieron a estar disponibles.</p>}
      {params?.error === 'cancelacion' && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">No se pudo cancelar la reserva. Inténtalo de nuevo.</p>}
      {params?.error === 'no-cancelable' && <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-4 text-amber-800">Esta reserva ya no se puede cancelar porque ya comenzó, ya fue cancelada o no pertenece a tu cuenta.</p>}
      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">No fue posible cargar tus pedidos.</p>}
      {!error && !orders?.length && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 font-bold text-slate-800">Aún no tienes pedidos</h2>
          <Link href="/reservar" className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 font-bold text-white">Explorar opciones</Link>
        </div>
      )}
      <div className="mt-6 space-y-4">
        {orders?.map((order) => {
          const offer = Array.isArray(order.bookable_items) ? order.bookable_items[0] : order.bookable_items;
          const establishment = Array.isArray(offer?.establishments) ? offer.establishments[0] : offer?.establishments;
          const canCancel = ['pending', 'confirmed'].includes(order.status)
            && new Date(order.starts_at) > new Date();
          return (
            <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-wide text-blue-600">{order.booking_code}</p><h2 className="mt-1 text-lg font-bold">{establishment?.name || offer?.name}</h2><p className="text-sm text-slate-500">{offer?.name} · {establishment?.location}</p></div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">{STATUS[order.status] || order.status}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-5 border-t border-slate-100 pt-4 text-sm text-slate-600">
                <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{new Date(order.starts_at).toLocaleDateString('es-MX')}</span>
                <span>{order.party_size} {order.party_size === 1 ? 'persona' : 'personas'}</span>
                <strong className="text-slate-900">{new Intl.NumberFormat('es-MX', { style: 'currency', currency: order.currency.trim() }).format(order.total_price)}</strong>
              </div>
              {canCancel && (
                <form action={cancelReservation} className="mt-4 border-t border-slate-100 pt-4">
                  <input type="hidden" name="reservation_id" value={order.id} />
                  <button
                    type="submit"
                    className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    Cancelar reserva
                  </button>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
