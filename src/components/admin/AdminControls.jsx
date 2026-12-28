'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';

export function Field({ label, value, onChange, type = 'text', placeholder, min, max, step, required = true, help }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">{label}</span>
      <input
        type={type}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        required={required}
        className="form-control min-h-[44px]"
      />
      {help && <span className="mt-1 block text-xs text-[#57554F]">{help}</span>}
    </label>
  );
}

export function TextAreaField({ label, value, onChange, rows = 4, maxLength, help }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">{label}</span>
      <textarea
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        maxLength={maxLength}
        required
        className="form-control min-h-28 resize-y"
      />
      {help && <span className="mt-1 block text-xs text-[#57554F]">{help}</span>}
    </label>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="form-control">
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

export function ToggleField({ label, checked, onChange }) {
  return (
    <label className="flex min-h-[44px] min-w-0 items-center gap-3 border-b border-dashed border-[#141414]/40 py-2">
      <input type="checkbox" checked={Boolean(checked)} onChange={(event) => onChange(event.target.checked)} className="h-5 w-5 accent-[#141414]" />
      <span className="break-words font-mono text-[10px] tracking-[0.06em]">{label}</span>
    </label>
  );
}

export function SaveButton({ busy, children = 'SIMPAN PERUBAHAN' }) {
  return <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'MENYIMPAN…' : `${children} ↗`}</button>;
}

export function ActionMessage({ children, error = false }) {
  if (!children) return null;
  return <p role="status" className={`break-words text-sm ${error ? 'text-[#D63324]' : 'text-[#141414]'}`}>{children}</p>;
}

export function RecordRows({ rows, title, summary, onEdit, onDelete, onCreate, deleteLabel = 'HAPUS' }) {
  return (
    <div className="mt-6 min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg">{title}</h3>
        <button type="button" onClick={onCreate} className="btn-outline ml-auto min-h-[44px]"><Plus size={15} strokeWidth={1.5} /> BARU</button>
      </div>
      <table className="hidden w-full table-fixed border-collapse text-left md:table">
        <thead className="border-y border-dashed border-[#141414] font-mono text-[10px] tracking-[0.08em]">
          <tr><th className="w-[30%] py-3 pr-3">NAMA / ITEM</th><th className="py-3 pr-3">RINGKASAN</th><th className="w-[24%] py-3 text-right">AKSI</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-dashed border-[#141414]/60 align-top">
              <td className="break-words py-4 pr-3 font-semibold">{row.label}</td>
              <td className="break-words py-4 pr-3 text-sm text-[#57554F]">{summary(row)}</td>
              <td className="py-3 text-right">
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={() => onEdit(row)} className="btn-outline min-h-[44px] !px-2.5"><Pencil size={14} strokeWidth={1.5} /> EDIT</button>
                  <button type="button" onClick={() => onDelete(row)} className="btn-outline min-h-[44px] !px-2.5"><Trash2 size={14} strokeWidth={1.5} /> {deleteLabel}</button>
                </div>
              </td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan="3" className="py-5 text-sm text-[#57554F]">Belum ada data.</td></tr>}
        </tbody>
      </table>
      <div className="space-y-0 md:hidden">
        {rows.map((row) => (
          <article key={row.id} className="min-w-0 border-b border-dashed border-[#141414] py-4">
            <h4 className="break-words font-display text-base">{row.label}</h4>
            <div className="mt-2 break-words text-sm leading-6 text-[#57554F]">{summary(row)}</div>
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => onEdit(row)} className="btn-outline min-h-[44px]"><Pencil size={14} strokeWidth={1.5} /> EDIT</button>
              <button type="button" onClick={() => onDelete(row)} className="btn-outline min-h-[44px]"><Trash2 size={14} strokeWidth={1.5} /> {deleteLabel}</button>
            </div>
          </article>
        ))}
        {rows.length === 0 && <p className="py-5 text-sm text-[#57554F]">Belum ada data.</p>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, description, busy, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#141414]/70 p-4">
      <section role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="max-h-[90dvh] w-full max-w-[440px] overflow-y-auto border border-[#141414] bg-[#EFECE5] p-5 text-[#141414] sm:p-7">
        <p className="font-mono text-[10px] tracking-[0.08em]">FÓLKI / KONFIRMASI</p>
        <h2 id="confirm-title" className="mt-3 font-display text-2xl">{title}</h2>
        <p className="mt-3 break-words text-sm leading-6 text-[#57554F]">{description}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" disabled={busy} onClick={onCancel} className="btn-outline">BATAL</button>
          <button type="button" disabled={busy} onClick={onConfirm} className="btn-primary disabled:opacity-50">{busy ? 'MENGHAPUS…' : 'YA, HAPUS'}</button>
        </div>
      </section>
    </div>
  );
}
