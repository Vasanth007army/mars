import React, { useRef, useState } from 'react';
import { FileImage, FileText, Printer, X } from 'lucide-react';
import CertificatePreviewFrame from '../certificate/CertificatePreviewFrame';
import { downloadCertificateAsPDF, downloadCertificateAsPNG } from '../../utils/exportCertificate';

export default function CertificatePreviewModal({ certificate, onClose }) {
  const exportRef = useRef(null);
  const [exporting, setExporting] = useState('');
  const [exportError, setExportError] = useState('');

  if (!certificate) return null;

  const handlePNG = async () => {
    try {
      setExportError('');
      setExporting('png');
      await downloadCertificateAsPNG(
        exportRef.current,
        certificate.data.studentName,
        certificate.data.certificateId
      );
    } catch (err) {
      console.error(err);
      setExportError(err?.message || 'Failed to export PNG.');
    } finally {
      setExporting('');
    }
  };

  const handlePDF = async () => {
    try {
      setExportError('');
      setExporting('pdf');
      await downloadCertificateAsPDF(
        exportRef.current,
        certificate.data.studentName,
        certificate.data.certificateId
      );
    } catch (err) {
      console.error(err);
      setExportError(err?.message || 'Failed to export PDF.');
    } finally {
      setExporting('');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md">
      <div className="glass-panel flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-white">
              {certificate.data.studentName} — {certificate.data.courseName}
            </h3>
            <p className="font-mono text-xs text-indigo-300">
              {certificate.data.certificateId}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!!exporting}
              onClick={handlePDF}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
            >
              <FileText className="h-3.5 w-3.5" />
              {exporting === 'pdf' ? 'Generating PDF...' : 'Download PDF'}
            </button>
            <button
              type="button"
              disabled={!!exporting}
              onClick={handlePNG}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-60"
            >
              <FileImage className="h-3.5 w-3.5" />
              {exporting === 'png' ? 'Generating PNG...' : 'Download PNG'}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {exportError && (
          <div className="mx-6 mt-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs text-rose-200">
            {exportError}
          </div>
        )}

        {/* Certificate Preview */}
        <div className="overflow-y-auto p-6">
          <CertificatePreviewFrame
            data={certificate.data}
            styleConfig={certificate.styleConfig}
            exportRef={exportRef}
          />
        </div>
      </div>
    </div>
  );
}
