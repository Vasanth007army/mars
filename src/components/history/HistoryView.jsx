import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  Edit3,
  Eye,
  FileImage,
  FilePlus2,
  FileText,
  Search,
  Trash2,
} from 'lucide-react';
import { CERTIFICATE_TEMPLATES } from '../../data/templates';
import { downloadCertificateAsPDF, downloadCertificateAsPNG } from '../../utils/exportCertificate';
import { formatDisplayDate } from '../../utils/storage';
import { CertificateCanvas } from '../certificate/CertificateCanvas';

export default function HistoryView({
  certificates,
  onPreviewCertificate,
  onEditCertificate,
  onDeleteCertificate,
  onGenerateNew,
}) {
  const [search, setSearch] = useState('');
  const [downloadingKey, setDownloadingKey] = useState('');
  const [exportTarget, setExportTarget] = useState(null);
  const [exportError, setExportError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const hiddenExportRef = useRef(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return certificates;
    return certificates.filter(
      (cert) =>
        cert.data.studentName.toLowerCase().includes(q) ||
        cert.data.courseName.toLowerCase().includes(q) ||
        cert.data.certificateId.toLowerCase().includes(q)
    );
  }, [certificates, search]);

  const triggerDirectDownload = (cert, type) => {
    setExportTarget(cert);
    setDownloadingKey(`${cert.id}-${type}`);

    // Wait two animation frames so React mounts the hidden off-screen A4 canvas with cert data
    requestAnimationFrame(() => {
      requestAnimationFrame(async () => {
        try {
          setExportError('');
          if (type === 'png') {
            await downloadCertificateAsPNG(
              hiddenExportRef.current,
              cert.data.studentName,
              cert.data.certificateId
            );
          } else {
            await downloadCertificateAsPDF(
              hiddenExportRef.current,
              cert.data.studentName,
              cert.data.certificateId
            );
          }
        } catch (err) {
          console.error(err);
          setExportError(err?.message || 'Failed to export certificate.');
        } finally {
          setDownloadingKey('');
          setExportTarget(null);
        }
      });
    });
  };

  return (
    <div className="animate-fade-slide space-y-6">
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-white">
              Certificate History ({certificates.length})
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              All generated credentials stored locally in your browser&apos;s localStorage
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, course, or ID..."
                className="glass-input w-full rounded-xl py-2 pr-3 pl-9 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={onGenerateNew}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:brightness-110"
            >
              <FilePlus2 className="h-4 w-4" />
              New Certificate
            </button>
          </div>
        </div>

        {exportError && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
            {exportError}
          </div>
        )}

        {certificates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/30">
              <Award className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">No saved certificates yet</h3>
            <p className="mt-1 max-w-md text-sm text-slate-400">
              Generate a certificate and click &ldquo;Save to History&rdquo; to archive it here for instant previewing and re-downloading.
            </p>
            <button
              type="button"
              onClick={onGenerateNew}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              <FilePlus2 className="h-4 w-4" />
              Generate New Certificate
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            No certificates match &ldquo;{search}&rdquo;.
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filtered.map((cert) => {
              const tpl = CERTIFICATE_TEMPLATES.find((t) => t.id === cert.styleConfig?.templateId);
              const isConfirming = confirmDeleteId === cert.id;

              return (
                <div
                  key={cert.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/55 p-4 transition hover:border-indigo-400/35 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-bold text-white">{cert.data.studentName}</h3>
                      <span className="rounded-lg bg-indigo-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-indigo-300">
                        {cert.data.certificateId}
                      </span>
                      {tpl && (
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                          {tpl.shortName}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>
                        Course: <strong className="text-slate-200">{cert.data.courseName}</strong>
                      </span>
                      <span>Issue Date: {formatDisplayDate(cert.data.issueDate)}</span>
                      {cert.data.grade && <span>Grade: {cert.data.grade}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewCertificate(cert)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>

                    <button
                      type="button"
                      disabled={!!downloadingKey}
                      onClick={() => triggerDirectDownload(cert, 'pdf')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/20 px-3 py-2 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-500/30 transition hover:bg-indigo-500/30 disabled:opacity-50"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {downloadingKey === `${cert.id}-pdf` ? 'Exporting...' : 'PDF'}
                    </button>

                    <button
                      type="button"
                      disabled={!!downloadingKey}
                      onClick={() => triggerDirectDownload(cert, 'png')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
                    >
                      <FileImage className="h-3.5 w-3.5" />
                      {downloadingKey === `${cert.id}-png` ? 'Exporting...' : 'PNG'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditCertificate(cert)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCertificate(cert.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-slate-300 hover:bg-white/10"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(cert.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Off-screen unscaled canvas for direct History PNG/PDF downloads */}
      {exportTarget && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-10000px',
            top: '0',
            width: '1123px',
            height: '794px',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <CertificateCanvas
            ref={hiddenExportRef}
            data={exportTarget.data}
            styleConfig={exportTarget.styleConfig}
          />
        </div>
      )}
    </div>
  );
}
