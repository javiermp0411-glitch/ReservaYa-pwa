import InfoPage, { InfoSection } from '../../components/content/InfoPage';

export const metadata = {
  title: 'Términos y condiciones | ReservaYa',
  description: 'Información de uso de la versión actual de ReservaYa.',
};

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Información de uso"
      title="Términos y condiciones"
      description="Estos términos describen el funcionamiento básico de ReservaYa en su versión actual."
    >
      <InfoSection title="Uso de la plataforma">
        <p>ReservaYa permite explorar establecimientos y enviar solicitudes de reserva para sus opciones disponibles. Para consultar disponibilidad, crear reservas y acceder a pedidos se requiere una cuenta y conexión a internet.</p>
      </InfoSection>
      <InfoSection title="Solicitudes y disponibilidad">
        <p>Una solicitud guardada localmente sin conexión no se envía al servidor, no confirma una reserva ni bloquea asientos. Al recuperar la conexión, la disponibilidad se verifica de nuevo cuando la persona decide enviarla. El servidor determina si puede registrarse.</p>
      </InfoSection>
      <InfoSection title="Cuenta y reservas">
        <p>La persona usuaria es responsable de mantener el acceso a su cuenta y de revisar los datos de cada solicitud. Las reservas propias futuras pendientes o confirmadas pueden cancelarse desde <strong>Mis pedidos</strong>, de acuerdo con la política de cancelación.</p>
      </InfoSection>
      <InfoSection title="Pagos">
        <p>La versión actual de ReservaYa no procesa pagos dentro de la plataforma. Los precios se muestran como información del catálogo y deben verificarse al momento de solicitar el servicio.</p>
      </InfoSection>
      <p className="my-7 rounded-2xl bg-blue-50 p-4 text-sm leading-6 text-blue-900">
        Esta página es informativa y no sustituye una revisión jurídica para el lanzamiento comercial del servicio.
      </p>
    </InfoPage>
  );
}
