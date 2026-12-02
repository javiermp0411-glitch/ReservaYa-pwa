import InfoPage, { InfoSection } from '../../components/content/InfoPage';

export const metadata = {
  title: 'Centro de ayuda | ReservaYa',
  description: 'Respuestas sobre búsqueda, disponibilidad y reservas en ReservaYa.',
};

export default function HelpPage() {
  return (
    <InfoPage
      eyebrow="Estamos para orientarte"
      title="Centro de ayuda"
      description="Encuentra respuestas sobre cómo explorar opciones, consultar disponibilidad y administrar tus reservas."
    >
      <InfoSection title="¿Cómo encuentro una opción?">
        <p>Usa las categorías del menú para explorar alojamientos, restaurantes o experiencias. En los destacados puedes abrir la categoría de cada opción y consultar el catálogo.</p>
      </InfoSection>
      <InfoSection title="¿Cómo consulto los asientos disponibles?">
        <p>Selecciona una opción, elige una fecha e inicia sesión. La disponibilidad se consulta en línea y puede cambiar antes de que se registre una reserva.</p>
      </InfoSection>
      <InfoSection title="¿Dónde encuentro mis reservas?">
        <p>Abre el menú de cuenta y selecciona <strong>Mis pedidos</strong>. Desde allí puedes consultar el estado y cancelar las reservas futuras que todavía sean cancelables.</p>
      </InfoSection>
      <InfoSection title="¿Qué ocurre si no tengo conexión?">
        <p>Puedes consultar el catálogo guardado previamente en este dispositivo y guardar una solicitud pendiente. Esta no queda confirmada ni aparta asientos hasta que recuperes internet y la envíes para verificar su disponibilidad.</p>
      </InfoSection>
      <p className="my-7 rounded-2xl bg-blue-50 p-4 text-sm leading-6 text-blue-900">
        La disponibilidad y el envío de reservas requieren conexión a internet.
      </p>
    </InfoPage>
  );
}
