import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';
import { formatDateTime } from '../../utils/formatDate';

/** Par label/valor; no renderiza nada si `value` está vacío. */
function Field({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="whitespace-pre-wrap text-sm text-slate-800">{value}</dd>
    </div>
  );
}

/**
 * Detalle completo de una consulta (diagnóstico, tratamiento, signos
 * vitales, prescripciones). El botón "Editar" solo se muestra para
 * admin/veterinario.
 *
 * @param {object} props
 * @param {object} props.record
 * @param {() => void} props.onEdit
 */
export function MedicalRecordDetail({ record, onEdit }) {
  const { hasRole } = useAuth();
  const canEdit = hasRole('admin', 'veterinario');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{formatDateTime(record.date)}</p>
          <p className="text-sm text-slate-500">Dr(a). {record.veterinarian?.name}</p>
        </div>
        {canEdit && (
          <Button variant="secondary" size="sm" onClick={onEdit}>
            Editar
          </Button>
        )}
      </div>

      <dl className="flex flex-col gap-3">
        <Field label="Motivo" value={record.reason} />
        <Field label="Diagnóstico" value={record.diagnosis} />
        <Field label="Tratamiento" value={record.treatment} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Peso" value={record.weight ? `${record.weight} kg` : null} />
          <Field label="Temperatura" value={record.temperature ? `${record.temperature} °C` : null} />
        </div>
        <Field label="Notas" value={record.notes} />
      </dl>

      {record.prescriptions?.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
            Prescripciones
          </p>
          <ul className="flex flex-col divide-y divide-slate-100 rounded-lg border border-slate-200">
            {record.prescriptions.map((prescription, index) => (
              <li key={index} className="flex flex-col gap-0.5 px-3 py-2 text-sm">
                <span className="font-medium text-slate-800">{prescription.medication}</span>
                <span className="text-slate-500">
                  {prescription.dosage}
                  {prescription.duration ? ` · ${prescription.duration}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
