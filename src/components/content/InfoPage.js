export default function InfoPage({ eyebrow, title, description, children }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-6 py-10 sm:px-10 sm:py-12">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">{description}</p>
        </header>
        <div className="divide-y divide-slate-100 px-6 sm:px-10">
          {children}
        </div>
      </div>
    </section>
  );
}

export function InfoSection({ title, children }) {
  return (
    <section className="py-7 first:pt-8 last:pb-9">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-7 text-slate-600">{children}</div>
    </section>
  );
}
