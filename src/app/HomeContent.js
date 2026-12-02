import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight, CalendarCheck2, Compass, Heart, MapPin, ShieldCheck,
  Sparkles, Star,
} from 'lucide-react';

function getImageUrl(url) {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'images.unsplash.com' ? url : null;
  } catch {
    return null;
  }
}

function formatPrice(item) {
  const price = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: item.currency,
    maximumFractionDigits: 2,
  }).format(Number(item.unit_price));

  return Number(item.unit_price) === 0
    ? 'Reserva gratis'
    : `${price} / ${item.pricing_unit === 'night' ? 'noche' : item.pricing_unit === 'person' ? 'persona' : 'reserva'}`;
}

export default function HomeContent({ featured = [] }) {
  return (
    <div className="overflow-hidden bg-[#f8faff] pb-16">
      <section className="relative isolate overflow-hidden bg-[#f8faff]">
        <div className="pointer-events-none absolute -left-48 top-16 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-[30rem] w-[30rem] translate-x-1/3 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-xs font-bold tracking-wide text-blue-700 shadow-sm">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              TU PRÓXIMA EXPERIENCIA EMPIEZA AQUÍ
            </div>
            <h1 className="mt-7 text-4xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[4rem]">
              Reserva momentos que quieres recordar.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Descubre alojamientos, restaurantes y experiencias únicas. Elige tu favorito y consulta su disponibilidad en un solo lugar.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600">
              <span className="flex items-center gap-2">
                <CalendarCheck2 className="h-5 w-5 text-blue-600" aria-hidden="true" /> Disponibilidad actualizada
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600" aria-hidden="true" /> Reservas protegidas
              </span>
            </div>

            <div className="mt-10 flex items-center gap-4 border-t border-slate-200 pt-7">
              <div className="flex -space-x-2" aria-hidden="true">
                {['AM', 'JP', 'SC'].map((initials, index) => (
                  <span key={initials} className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#f8faff] text-xs font-bold text-white ${['bg-blue-600', 'bg-indigo-600', 'bg-cyan-600'][index]}`}>
                    {initials}
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-amber-400" aria-label="Valoración de 4.9 de 5">
                  {[...Array(5)].map((_, index) => <Star key={index} className="h-4 w-4 fill-current" aria-hidden="true" />)}
                </div>
                <p className="mt-1 text-xs text-slate-500">Una selección pensada para disfrutar</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -inset-6 -rotate-3 rounded-[3rem] bg-gradient-to-br from-blue-200/60 to-indigo-200/40" />
            <div className="relative overflow-hidden rounded-[2rem] border-8 border-white bg-slate-800 shadow-2xl shadow-blue-950/20">
              <Image
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85"
                alt="Costa tropical de aguas turquesas para inspirar el próximo viaje"
                width={700}
                height={720}
                priority
                className="h-[26rem] w-full object-cover sm:h-[32rem] lg:h-[35rem]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/5 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-md">
                  <Compass className="h-4 w-4" aria-hidden="true" /> Viaja a tu manera
                </span>
                <p className="mt-4 text-2xl font-black sm:text-3xl">Menos planes pendientes.<br />Más experiencias vividas.</p>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-3 flex items-center gap-3 rounded-2xl border border-white/70 bg-white p-4 shadow-xl shadow-blue-950/10 sm:-left-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <CalendarCheck2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500">Tu próximo plan</p>
                <p className="text-sm font-extrabold text-slate-900">Empieza en los destacados</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="destacados" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700">
            <span className="h-px w-8 bg-blue-600" /> Selección de la semana
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Una razón más para salir de la rutina</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Descubre las opciones mejor valoradas de nuestra comunidad. Elige un destacado para explorar su categoría y encontrar tu próximo plan.
          </p>
        </div>

        {featured.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => {
              const imageUrl = getImageUrl(item.image_url);
              return (
                <Link
                  key={item.id}
                  href={`/reservar?category=${item.category}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-4"
                >
                  <div className="relative h-64 overflow-hidden bg-gradient-to-br from-blue-100 to-indigo-100">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={`Fotografía de ${item.name}`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-blue-600">
                        <Compass className="h-16 w-16" aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/60 to-transparent" />
                    <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm">
                      {item.tags?.[0] || 'Destacado de la semana'}
                    </span>
                    <span className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-400 shadow-sm" aria-hidden="true">
                      <Heart className="h-4 w-4" />
                    </span>
                    <p className="absolute bottom-5 left-5 right-5 flex items-center gap-1.5 text-sm font-medium text-white">
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.location || item.city}</span>
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xl font-extrabold leading-tight text-slate-900 group-hover:text-blue-700">{item.name}</h3>
                      <span className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {Number(item.rating_average).toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{item.description}</p>
                    <div className="mt-auto flex items-end justify-between gap-4 border-t border-slate-100 pt-5 mt-6">
                      <div>
                        <span className="block text-xs font-medium text-slate-400">Desde</span>
                        <span className="mt-1 block text-sm font-extrabold text-blue-700">{formatPrice(item)}</span>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white" aria-hidden="true">
                        <ArrowRight className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-blue-100 bg-white p-10 text-center shadow-sm">
            <Compass className="mx-auto h-10 w-10 text-blue-500" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-extrabold text-slate-900">Preparando la selección de la semana</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Pronto encontrarás aquí alojamientos, restaurantes y experiencias destacados.</p>
          </div>
        )}
      </section>
    </div>
  );
}
