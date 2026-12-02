import InfoPage, { InfoSection } from '../../components/content/InfoPage';

export const metadata = {
  title: 'Política de cancelación | ReservaYa',
  description: 'Cómo cancelar una reserva en ReservaYa.',
};

export default function CancellationPolicyPage() {
  return (
    <InfoPage
      eyebrow="Administración de reservas"
      title="Política de cancelación"
      description="Esta página explica cómo cancelar una reserva desde ReservaYa."
    >
      <InfoSection title="¿Qué reservas puedo cancelar?">
        <p>Desde <strong>Mis pedidos</strong> puedes cancelar una reserva propia que esté pendiente o confirmada y cuya fecha de inicio aún no haya llegado. Las reservas que ya comenzaron, se completaron o fueron canceladas no muestran la opción de cancelación.</p>
      </InfoSection>
      <InfoSection title="¿Cómo la cancelo?">
        <ol className="list-inside list-decimal space-y-1">
          <li>Inicia sesión y abre el menú de tu cuenta.</li>
          <li>Entra a <strong>Mis pedidos</strong>.</li>
          <li>En la reserva correspondiente, selecciona <strong>Cancelar reserva</strong>.</li>
        </ol>
        <p>La cancelación se registra cuando el sistema la confirma. Después, los asientos asociados vuelven a contarse como disponibles.</p>
      </InfoSection>
      <InfoSection title="Solicitudes sin conexión">
        <p>Una solicitud guardada en el dispositivo mientras estás sin conexión todavía no es una reserva. Puedes descartarla desde la app. No ocupa asientos y no requiere una cancelación en el servidor.</p>
      </InfoSection>
      <p className="my-7 rounded-2xl bg-blue-50 p-4 text-sm leading-6 text-blue-900">
        Si no aparece la opción para cancelar, la reserva puede haber comenzado o su estado puede haber cambiado.
      </p>
    </InfoPage>
  );
}
