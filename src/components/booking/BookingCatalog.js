'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  Building2, Utensils, Compass, Star, MapPin, Calendar, Filter,
  ShieldCheck, Clock, Layers, Database,
} from 'lucide-react';
import { checkAvailableSeats, createReservation } from '../../app/reservar/actions';

const CATEGORIES = [
  { id: 'all', label: 'Todo', Icon: Layers },
  { id: 'hotels', label: 'Alojamientos', Icon: Building2 },
  { id: 'restaurants', label: 'Servicios', Icon: Utensils },
  { id: 'experiences', label: 'Experiencias', Icon: Compass },
];
const TITLES = {
  all: 'Todo',
  hotels: 'Alojamientos',
  restaurants: 'Servicios',
  experiences: 'Experiencias',
};
const PENDING_BOOKING_KEY = 'reservaya-pending-booking-v1';

function CategoryIcon({ category }) {
  const Icon = category === 'hotels' ? Building2 : category === 'restaurants' ? Utensils : Compass;
  return <Icon className="w-12 h-12" />;
}

function ListingImage({ item }) {
  return (
    <div className={`sm:w-48 h-40 rounded-xl ${item.imageBg} flex items-center justify-center relative shrink-0 overflow-hidden`}>
      {item.imageUrl && (
        <Image
          src={item.imageUrl}
          alt={`Fotografía de ${item.name}`}
          fill
          sizes="(max-width: 640px) 100vw, 192px"
          className="object-cover"
        />
      )}
      {!item.imageUrl && <CategoryIcon category={item.category} />}
      <span className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
        {item.tag}
      </span>
    </div>
  );
}

export default function BookingCatalog({ items, category, destination, errorMessage, bookingError }) {
  const router = useRouter();
  const [selectedItem, setSelectedItem] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [partySize, setPartySize] = useState(1);
  const [availability, setAvailability] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const [cachedItems, setCachedItems] = useState(null);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [pendingBookingMessage, setPendingBookingMessage] = useState('');
  const catalogKey = `reservaya-catalog-v1:${category}:${destination.trim().toLowerCase()}`;
  const displayedItems = errorMessage && cachedItems ? cachedItems : items;
  const isShowingCachedCatalog = Boolean(errorMessage && cachedItems);

  useEffect(() => {
    const updateOnlineStatus = () => setIsOnline(navigator.onLine);
    updateOnlineStatus();
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PENDING_BOOKING_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (parsed?.id && parsed?.itemId && parsed?.date && Number.isInteger(parsed?.partySize)) {
        setPendingBooking(parsed);
      }
    } catch {
      localStorage.removeItem(PENDING_BOOKING_KEY);
    }
  }, []);

  useEffect(() => {
    try {
      if (!errorMessage) {
        localStorage.setItem(catalogKey, JSON.stringify({
          savedAt: new Date().toISOString(),
          items,
        }));
        setCachedItems(null);
        return;
      }

      const saved = localStorage.getItem(catalogKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items)) setCachedItems(parsed.items);
      }
    } catch {
      // The catalog remains usable if browser storage is unavailable or full.
    }
  }, [catalogKey, errorMessage, items]);

  function selectItem(item) {
    setSelectedItem(item);
    setBookingDate('');
    setPartySize(1);
    setAvailability(null);
  }

  function saveOfflineBooking(event) {
    event.preventDefault();
    if (isOnline || !selectedItem || !bookingDate) return;

    if (pendingBooking) {
      setPendingBookingMessage('Ya tienes una solicitud pendiente. Envíala cuando vuelvas a tener conexión o descártala antes de guardar otra.');
      return;
    }

    const request = {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      offerName: selectedItem.offerName,
      location: selectedItem.location,
      price: selectedItem.price,
      category,
      date: bookingDate,
      partySize,
      savedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(PENDING_BOOKING_KEY, JSON.stringify(request));
      setPendingBooking(request);
      setPendingBookingMessage('');
      setSelectedItem(null);
      setBookingDate('');
      setAvailability(null);
    } catch {
      setPendingBookingMessage('No se pudo guardar la solicitud en este dispositivo. Revisa el espacio de almacenamiento del navegador.');
    }
  }

  function discardPendingBooking() {
    localStorage.removeItem(PENDING_BOOKING_KEY);
    setPendingBooking(null);
    setPendingBookingMessage('');
  }

  useEffect(() => {
    let active = true;
    setAvailability(null);
    if (selectedItem && bookingDate) {
      if (!isOnline) {
        setAvailability({ available: null, error: 'offline' });
        return () => { active = false; };
      }
      checkAvailableSeats(selectedItem.id, bookingDate, partySize).then((result) => {
        if (result.error === 'sign-in-required') {
          const returnTo = `${window.location.pathname}${window.location.search}`;
          router.push(`/auth/signin?next=${encodeURIComponent(returnTo)}`);
          return;
        }
        if (active) setAvailability(result);
      }).catch(() => {
        if (active) setAvailability({ available: null, error: 'availability-unavailable' });
      });
    }
    return () => { active = false; };
  }, [selectedItem, bookingDate, partySize, isOnline, router]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{TITLES[category]}</h1>
          <p className="text-sm text-slate-500">
            {destination ? `Resultados para “${destination}”` : 'Selecciona tu opción favorita para consultar disponibilidad y reservar'}
          </p>
          <p className={`text-xs flex items-center gap-1.5 mt-2 font-medium ${isShowingCachedCatalog || !isOnline ? 'text-amber-700' : 'text-emerald-700'}`}>
            <Database className="w-3.5 h-3.5" />
            {isShowingCachedCatalog ? 'Catálogo guardado en este dispositivo' : isOnline ? 'Catálogo en vivo desde Supabase' : 'Sin conexión'}
          </p>
        </div>

        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {CATEGORIES.map(({ id, label, Icon }) => (
            <Link
              key={id}
              href={`/reservar?category=${id}`}
              onClick={() => selectItem(null)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${category === id ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              <Icon className="w-4 h-4" /> {label}
            </Link>
          ))}
        </div>
      </div>

      {pendingBooking && (
        <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5" aria-live="polite">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-bold text-amber-950">Solicitud guardada en este dispositivo · Pendiente de envío</p>
              <p className="mt-1 text-sm text-amber-900">
                {pendingBooking.offerName || pendingBooking.itemName} · {pendingBooking.date} · {pendingBooking.partySize} {pendingBooking.partySize === 1 ? 'persona' : 'personas'}
              </p>
              <p className="mt-1 text-xs text-amber-800">
                {isOnline
                  ? 'Ya hay conexión. Al continuar, se comprobará la disponibilidad actual antes de enviar la solicitud.'
                  : 'No se han apartado asientos. La disponibilidad se comprobará cuando vuelvas a tener conexión.'}
              </p>
              {pendingBookingMessage && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{pendingBookingMessage}</p>}
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {isOnline && (
                <form action={createReservation}>
                  <input type="hidden" name="bookable_item_id" value={pendingBooking.itemId} />
                  <input type="hidden" name="booking_date" value={pendingBooking.date} />
                  <input type="hidden" name="party_size" value={pendingBooking.partySize} />
                  <input type="hidden" name="catalog_category" value={pendingBooking.category || category} />
                  <input type="hidden" name="pending_booking_id" value={pendingBooking.id} />
                  <button type="submit" className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
                    Verificar disponibilidad y enviar
                  </button>
                </form>
              )}
              <button type="button" onClick={discardPendingBooking} className="rounded-xl border border-amber-400 px-4 py-2.5 text-sm font-semibold text-amber-950 hover:bg-amber-100">
                Descartar
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center text-sm text-slate-500 px-1">
            <span>{errorMessage && !cachedItems ? 'Catálogo no disponible' : `${displayedItems.length} ${displayedItems.length === 1 ? 'resultado' : 'resultados'}${isShowingCachedCatalog ? ' guardados' : ' de Supabase'}`}</span>
            <span className="flex items-center gap-1 font-medium text-slate-700">
              <Filter className="w-4 h-4" /> Recomendados
            </span>
          </div>

          {errorMessage && !cachedItems && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {errorMessage}
            </div>
          )}
          {isShowingCachedCatalog && (
            <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              Mostrando el último catálogo guardado. Los precios y la disponibilidad pueden haber cambiado.
            </div>
          )}
          {bookingError && (
            <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
              {bookingError === 'sin-cupo' ? 'No quedan suficientes asientos para esa fecha y cantidad. Elige otra fecha o reduce el grupo.' : 'No pudimos registrar la reserva. Inicia sesión y vuelve a intentarlo.'}
            </div>
          )}

          {(!errorMessage || cachedItems) && displayedItems.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <Compass className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h2 className="font-bold text-slate-800">No encontramos opciones</h2>
              <p className="text-sm text-slate-500 mt-2">Prueba otro destino o consulta todas las categorías.</p>
              <Link href="/reservar?category=all" className="inline-block mt-5 text-sm font-semibold text-blue-600 hover:underline">
                Ver todo el catálogo
              </Link>
            </div>
          )}

          <div className="space-y-4">
            {displayedItems.map((item) => (
              <div
                key={item.id}
                onClick={() => selectItem(item)}
                className={`bg-white rounded-2xl border transition-all p-5 flex flex-col sm:flex-row gap-5 cursor-pointer shadow-sm hover:shadow-md ${selectedItem?.id === item.id ? 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-50/10' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <ListingImage item={item} />
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex justify-between items-start gap-3">
                      <h3 className="font-bold text-lg text-slate-900">{item.name}</h3>
                      <span className="flex items-center gap-1 bg-amber-50 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-lg border border-amber-200/50 whitespace-nowrap">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {item.rating} ({item.reviews})
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" /> {item.location}
                    </p>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-2">{item.desc}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <div>
                      <span className="text-xs text-slate-400 block">{item.offerName}</span>
                      <span className="text-base font-extrabold text-blue-600">{item.price}</span>
                    </div>
                    <button type="button" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-blue-600/20">
                      Seleccionar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <h3 className="font-bold text-lg text-slate-900 border-b border-slate-100 pb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" /> Resumen de Reserva
            </h3>

            {selectedItem && !isOnline ? (
              <form onSubmit={saveOfflineBooking} className="space-y-4">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  Puedes guardar esta solicitud en el dispositivo y enviarla cuando vuelva la conexión. No se apartarán asientos hasta confirmarla online.
                </div>
                {pendingBookingMessage && <p role="alert" className="text-sm text-red-700">{pendingBookingMessage}</p>}
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-1">
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{selectedItem.tag}</span>
                  <h4 className="font-bold text-slate-900 text-base">{selectedItem.name}</h4>
                  <p className="text-xs text-slate-500">{selectedItem.offerName} · {selectedItem.location}</p>
                </div>
                <div>
                  <label htmlFor="offline-booking-date" className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Fecha solicitada</label>
                  <input id="offline-booking-date" type="date" required value={bookingDate} onChange={(event) => setBookingDate(event.target.value)} min={new Date().toISOString().slice(0, 10)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
                </div>
                <div>
                  <label htmlFor="offline-booking-party-size" className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Personas (máximo {selectedItem.capacity})</label>
                  <select id="offline-booking-party-size" value={partySize} onChange={(event) => setPartySize(Number(event.target.value))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600">
                    {Array.from({ length: Math.min(selectedItem.capacity, 8) }, (_, index) => (
                      <option key={index + 1} value={index + 1}>{index + 1} {index === 0 ? 'persona' : 'personas'}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" disabled={Boolean(pendingBooking)} className="w-full rounded-xl bg-amber-600 px-4 py-3 font-bold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-slate-400">
                  Guardar solicitud pendiente
                </button>
              </form>
            ) : selectedItem && isShowingCachedCatalog ? (
              <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Puedes consultar este elemento guardado, pero necesitas datos actuales y conexión para verificar disponibilidad y completar una reserva.
              </div>
            ) : selectedItem ? (
                <form action={createReservation} className="space-y-4">
                  <input type="hidden" name="bookable_item_id" value={selectedItem.id} />
                  <input type="hidden" name="catalog_category" value={category} />
                  <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-1">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{selectedItem.tag}</span>
                    <h4 className="font-bold text-slate-900 text-base">{selectedItem.name}</h4>
                    <p className="text-xs text-slate-500">{selectedItem.offerName} · {selectedItem.location}</p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label htmlFor="booking-date" className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Fecha seleccionada</label>
                      <input id="booking-date" name="booking_date" type="date" required value={bookingDate} onChange={(event) => setBookingDate(event.target.value)} min={new Date().toISOString().slice(0, 10)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
                    </div>
                    <div>
                      <label htmlFor="booking-people" className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Personas (máximo {selectedItem.capacity})</label>
                      <select id="booking-people" name="party_size" value={partySize} onChange={(event) => setPartySize(Number(event.target.value))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600">
                        {Array.from({ length: Math.min(selectedItem.capacity, 8) }, (_, index) => (
                          <option key={index + 1} value={index + 1}>{index + 1} {index === 0 ? 'persona' : 'personas'}</option>
                        ))}
                      </select>
                    </div>
                    {bookingDate && (
                      <p aria-live="polite" className={`text-sm font-semibold ${availability?.available === 0 || availability?.enough === false ? 'text-red-600' : 'text-emerald-700'}`}>
                        {availability?.error === 'sign-in-required'
                          ? 'Inicia sesión para consultar los asientos disponibles.'
                          : availability?.error
                            ? 'No pudimos consultar los asientos. Verifica tu conexión e inténtalo de nuevo.'
                            : availability?.available == null
                              ? 'Consultando asientos disponibles…'
                              : availability.available === 0
                                ? 'Agotado para esta fecha'
                                : `${availability.available} ${availability.available === 1 ? 'asiento disponible' : 'asientos disponibles'}`}
                      </p>
                    )}
                    <div className="bg-slate-50 p-3 rounded-xl space-y-2 text-sm">
                      <div className="flex justify-between text-slate-600">
                        <span>Tarifa base</span>
                        <span className="font-semibold">{selectedItem.price}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Impuestos y tasas</span>
                        <span className="font-semibold">Incluido</span>
                      </div>
                      <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-200">
                        <span>Total estimado</span>
                        <span className="text-blue-600">{selectedItem.price}</span>
                      </div>
                    </div>
                  </div>

                  <button type="submit" disabled={!availability || availability.error || availability.enough === false} className="w-full bg-blue-600 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2">
                    <ShieldCheck className="w-5 h-5" /> Confirmar reserva
                  </button>
                  <p className="text-[11px] text-center text-slate-400">
                    La reserva quedará asociada a tu cuenta. No se realizará ningún cargo.
                  </p>
                </form>
            ) : (
              <div className="text-center py-12 space-y-3">
                <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <Clock className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-600">Ningún lugar seleccionado</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Selecciona un establecimiento del catálogo para ver los detalles y simular una reserva.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
