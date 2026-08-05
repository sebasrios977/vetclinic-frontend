import { formatDate } from '../../utils/formatDate';

/**
 * Lista compacta; cada fila abre el detalle en un modal (lo maneja la página).
 *
 * @param {object} props
 * @param {object[]} props.records
 * @param {(record: object) => void} props.onSelect
 * @param {boolean} [props.showPet=false] - Muestra el nombre de la mascota (útil en la vista global, no en la de una mascota puntual).
 */
export function MedicalRecordList({ records, onSelect, showPet = false }) {
  return (
    <ul className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
      {records.map((record) => (
        <li key={record._id}>
          <button
            type="button"
            onClick={() => onSelect(record)}
            className="flex w-full cursor-pointer flex-col gap-1 px-4 py-3 text-left hover:bg-slate-50"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">{record.diagnosis}</span>
              <span className="text-sm text-slate-500">{formatDate(record.date)}</span>
            </div>
            <span className="text-sm text-slate-500">
              {showPet && record.pet?.name ? `${record.pet.name} · ` : ''}
              {record.reason}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
