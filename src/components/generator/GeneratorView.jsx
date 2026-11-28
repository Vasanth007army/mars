import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Droplet,
  Eraser,
  FileImage,
  FileText,
  Layers,
  Palette,
  Printer,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Save,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { GRADE_OPTIONS } from '../../data/courses';
import {
  BACKGROUND_PRESETS,
  CERTIFICATE_TEMPLATES,
  FONT_OPTIONS,
} from '../../data/templates';
import { downloadCertificateAsPDF, downloadCertificateAsPNG } from '../../utils/exportCertificate';
import {
  DEFAULT_SIGNATURE_OPTIONS,
  SIGNATURE_COLOR_PRESETS,
  normalizeUploadedSignature,
  processSignatureImage,
} from '../../utils/processSignature';
import { generateCertificateId } from '../../utils/storage';
import CertificatePreviewFrame from '../certificate/CertificatePreviewFrame';

const PANEL_TABS = [
  { id: 'details', label: 'Student Details', icon: UserCheck },
  { id: 'templates', label: 'Templates (6)', icon: Layers },
  { id: 'customize', label: 'Customize', icon: Palette },
];

export default function GeneratorView({
  formData,
  setFormData,
  styleConfig,
  setStyleConfig,
  courses,
  editingId,
  onSaveCertificate,
  onResetForm,
  onBrandingChange,
}) {
  const [panelTab, setPanelTab] = useState('details');
  const [exporting, setExporting] = useState('');
  const [statusMessage, setStatusMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const exportRef = useRef(null);
  const sigSeqRef = useRef(0);

  const showNotice = (type, text) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleCourseChange = (courseName) => {
    const matched = courses.find((c) => c.name === courseName);
    setFormData((prev) => ({
      ...prev,
      courseName,
      courseDuration: matched?.defaultDuration || prev.courseDuration,
    }));
    if (errors.courseName) {
      setErrors((prev) => ({ ...prev, courseName: '' }));
    }
  };

  const handleRegenerateId = () => {
    const matched = courses.find((c) => c.name === formData.courseName);
    updateField('certificateId', generateCertificateId(matched?.code || 'MSH'));
  };

  const handleTemplateSelect = (tpl) => {
    setStyleConfig({
      templateId: tpl.id,
      ...tpl.defaults,
    });
  };

  const sigOpts = { ...DEFAULT_SIGNATURE_OPTIONS, ...(formData.signatureOptions || {}) };

  const applySignatureProcessing = async (sourceUrl, nextOpts) => {
    if (!sourceUrl) return;
    const seq = ++sigSeqRef.current;
    setFormData((prev) => ({
      ...prev,
      signatureOriginalDataUrl: sourceUrl,
      signatureOptions: nextOpts,
    }));

    try {
      const processedUrl = await processSignatureImage(sourceUrl, nextOpts);
      if (seq !== sigSeqRef.current) return;
      setFormData((prev) => ({
        ...prev,
        signatureOriginalDataUrl: sourceUrl,
        signatureOptions: nextOpts,
        signatureDataUrl: processedUrl,
      }));
      onBrandingChange({
        signatureOriginalDataUrl: sourceUrl,
        signatureOptions: nextOpts,
        signatureDataUrl: processedUrl,
      });
    } catch (err) {
      if (seq !== sigSeqRef.current) return;
      console.error('Signature processing failed:', err);
      showNotice('error', 'Could not process signature image.');
    }
  };

  const handleSignatureOptionChange = (partial) => {
    const sourceUrl = formData.signatureOriginalDataUrl || formData.signatureDataUrl;
    if (!sourceUrl) return;
    const nextOpts = { ...sigOpts, ...partial };
    // Normalize rotation within -180..180
    if (nextOpts.rotation > 180) nextOpts.rotation -= 360;
    if (nextOpts.rotation < -180) nextOpts.rotation += 360;
    applySignatureProcessing(sourceUrl, nextOpts);
  };

  const handleResetSignatureEdits = () => {
    const sourceUrl = formData.signatureOriginalDataUrl || formData.signatureDataUrl;
    if (!sourceUrl) return;
    applySignatureProcessing(sourceUrl, { ...DEFAULT_SIGNATURE_OPTIONS });
    showNotice('success', 'Signature reset to original upload.');
  };

  const handleImageUpload = (field, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showNotice('error', 'Please select a valid image file (PNG, JPG, SVG, or WebP).');
      return;
    }
    const maxBytes = field === 'signatureDataUrl' ? 5 * 1024 * 1024 : 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      showNotice(
        'error',
        `Image size should be under ${field === 'signatureDataUrl' ? '5 MB' : '2 MB'}.`
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const rawUrl = reader.result;
      if (field === 'signatureDataUrl') {
        try {
          const normalized = await normalizeUploadedSignature(rawUrl);
          await applySignatureProcessing(normalized, sigOpts);
          showNotice('success', 'Authorized signature uploaded.');
        } catch {
          showNotice('error', 'Failed to read signature image.');
        }
      } else {
        updateField(field, rawUrl);
        onBrandingChange({ [field]: rawUrl });
        showNotice('success', 'Institute logo updated.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = (field) => {
    if (field === 'signatureDataUrl') {
      setFormData((prev) => ({
        ...prev,
        signatureDataUrl: '',
        signatureOriginalDataUrl: '',
        signatureOptions: { ...DEFAULT_SIGNATURE_OPTIONS },
      }));
      onBrandingChange({
        signatureDataUrl: '',
        signatureOriginalDataUrl: '',
        signatureOptions: { ...DEFAULT_SIGNATURE_OPTIONS },
      });
    } else {
      updateField(field, '');
      onBrandingChange({ [field]: '' });
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!formData.studentName.trim()) nextErrors.studentName = 'Student Full Name is required.';
    if (!formData.certificateId.trim()) nextErrors.certificateId = 'Certificate ID is required.';
    if (!formData.courseName.trim()) nextErrors.courseName = 'Course Name is required.';
    if (!formData.courseDuration.trim()) nextErrors.courseDuration = 'Course Duration is required.';
    if (!formData.instituteName.trim()) nextErrors.instituteName = 'Institute Name is required.';
    if (!formData.authorizedPersonName.trim()) {
      nextErrors.authorizedPersonName = 'Authorized Person Name is required.';
    }
    if (!formData.issueDate.trim()) nextErrors.issueDate = 'Certificate Issue Date is required.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setPanelTab('details');
      showNotice('error', 'Please fill in the highlighted required fields.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    onSaveCertificate();
    showNotice(
      'success',
      editingId ? 'Certificate updated in history!' : 'Certificate saved to history!'
    );
  };

  const handleExportPNG = async () => {
    if (!validateForm()) return;
    try {
      setExporting('png');
      await downloadCertificateAsPNG(
        exportRef.current,
        formData.studentName,
        formData.certificateId
      );
      showNotice('success', 'High-resolution PNG downloaded!');
    } catch (err) {
      console.error(err);
      showNotice('error', 'Could not export PNG. Please try again.');
    } finally {
      setExporting('');
    }
  };

  const handleExportPDF = async () => {
    if (!validateForm()) return;
    try {
      setExporting('pdf');
      await downloadCertificateAsPDF(
        exportRef.current,
        formData.studentName,
        formData.certificateId
      );
      showNotice('success', 'A4 Landscape PDF downloaded!');
    } catch (err) {
      console.error(err);
      showNotice('error', 'Could not export PDF. Please try again.');
    } finally {
      setExporting('');
    }
  };

  const handlePrint = () => {
    if (!validateForm()) return;
    window.print();
  };

  const currentTemplate =
    CERTIFICATE_TEMPLATES.find((t) => t.id === styleConfig.templateId) || CERTIFICATE_TEMPLATES[0];

  const handleResetStyles = () => {
    setStyleConfig({
      templateId: currentTemplate.id,
      ...currentTemplate.defaults,
    });
    showNotice('success', 'Template colors and typography restored to defaults.');
  };

  return (
    <div className="animate-fade-slide space-y-5">
      {/* Top Status Banner */}
      {statusMessage && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
            statusMessage.type === 'error'
              ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
              : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT COLUMN: Controls & Form */}
        <div className="glass-panel flex flex-col rounded-3xl p-5 xl:col-span-5">
          {/* Panel Mode Tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/60 p-1.5">
            {PANEL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = panelTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPanelTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-md shadow-indigo-900/50'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: STUDENT DETAILS FORM */}
          {panelTab === 'details' && (
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">
                  {editingId ? 'Edit Certificate Details' : 'Student & Course Details'}
                </h2>
                <button
                  type="button"
                  onClick={onResetForm}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  New / Reset
                </button>
              </div>

              {/* 1. Student Full Name */}
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  value={formData.studentName}
                  onChange={(e) => updateField('studentName', e.target.value)}
                  placeholder="e.g. Priya Deshmukh"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
                {errors.studentName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.studentName}</p>
                )}
              </div>

              {/* 2. Certificate ID */}
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Certificate ID *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.certificateId}
                    onChange={(e) => updateField('certificateId', e.target.value)}
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleRegenerateId}
                    title="Auto-generate Certificate ID"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Auto
                  </button>
                </div>
                {errors.certificateId && (
                  <p className="mt-1 text-xs text-rose-400">{errors.certificateId}</p>
                )}
              </div>

              {/* 3. Course Name & 4. Course Duration */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Course Name *
                  </label>
                  <select
                    value={formData.courseName}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.name} className="bg-slate-900">
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {errors.courseName && (
                    <p className="mt-1 text-xs text-rose-400">{errors.courseName}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Course Duration *
                  </label>
                  <input
                    type="text"
                    value={formData.courseDuration}
                    onChange={(e) => updateField('courseDuration', e.target.value)}
                    placeholder="e.g. 6 Months"
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  {errors.courseDuration && (
                    <p className="mt-1 text-xs text-rose-400">{errors.courseDuration}</p>
                  )}
                </div>
              </div>

              {/* 5. Start Date & 6. Completion Date */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => updateField('startDate', e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Completion Date
                  </label>
                  <input
                    type="date"
                    value={formData.completionDate}
                    onChange={(e) => updateField('completionDate', e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              {/* 7. Grade / Performance & 10. Certificate Issue Date */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Grade / Performance
                  </label>
                  <input
                    type="text"
                    list="grade-presets"
                    value={formData.grade}
                    onChange={(e) => updateField('grade', e.target.value)}
                    placeholder="Select or type grade..."
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <datalist id="grade-presets">
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Certificate Issue Date *
                  </label>
                  <input
                    type="date"
                    value={formData.issueDate}
                    onChange={(e) => updateField('issueDate', e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                  {errors.issueDate && (
                    <p className="mt-1 text-xs text-rose-400">{errors.issueDate}</p>
                  )}
                </div>
              </div>

              {/* 8. Institute Name & 9. Authorized Person Name */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Institute Name *
                  </label>
                  <input
                    type="text"
                    value={formData.instituteName}
                    onChange={(e) => {
                      updateField('instituteName', e.target.value);
                      onBrandingChange({ instituteName: e.target.value });
                    }}
                    placeholder="Mars Skill Hub Academy"
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  {errors.instituteName && (
                    <p className="mt-1 text-xs text-rose-400">{errors.instituteName}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Authorized Person Name *
                  </label>
                  <input
                    type="text"
                    value={formData.authorizedPersonName}
                    onChange={(e) => {
                      updateField('authorizedPersonName', e.target.value);
                      onBrandingChange({ authorizedPersonName: e.target.value });
                    }}
                    placeholder="Dr. Aarav Sharma"
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  {errors.authorizedPersonName && (
                    <p className="mt-1 text-xs text-rose-400">{errors.authorizedPersonName}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CERTIFICATE TEMPLATES */}
          {panelTab === 'templates' && (
            <div className="mt-5 space-y-3">
              <div>
                <h2 className="text-base font-bold text-white">Choose Certificate Template</h2>
                <p className="text-xs text-slate-400">
                  Select from 6 professionally crafted A4 landscape designs
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
                {CERTIFICATE_TEMPLATES.map((tpl) => {
                  const selected = styleConfig.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleTemplateSelect(tpl)}
                      className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-indigo-400 bg-indigo-500/15 ring-1 ring-indigo-400/50'
                          : 'border-white/10 bg-slate-900/55 hover:border-white/25'
                      }`}
                    >
                      <div
                        className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border"
                        style={{
                          background: tpl.previewGradient,
                          borderColor: tpl.previewAccent,
                        }}
                      >
                        <div
                          className="absolute inset-1.5 rounded border opacity-75"
                          style={{ borderColor: tpl.previewAccent }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold text-white">
                            {tpl.name}
                          </span>
                          {selected && (
                            <span className="rounded-full bg-indigo-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                          {tpl.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: CUSTOMIZATION OPTIONS */}
          {panelTab === 'customize' && (
            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">Design &amp; Branding</h2>
                  <p className="text-xs text-slate-400">
                    Upload logo, signature, colors, fonts, and name scale
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetStyles}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-white/10"
                >
                  <RotateCcw className="h-3 w-3" />
                  Defaults
                </button>
              </div>

              {/* Logo & Signature Uploaders */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">Institute Logo</span>
                    {formData.logoDataUrl && (
                      <button
                        type="button"
                        onClick={() => handleClearImage('logoDataUrl')}
                        className="text-rose-400 hover:text-rose-300"
                        title="Remove logo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  {formData.logoDataUrl && (
                    <div className="mt-2 flex h-12 items-center justify-center rounded-lg bg-white/5 p-1">
                      <img
                        src={formData.logoDataUrl}
                        alt="Logo preview"
                        className="max-h-10 object-contain"
                      />
                    </div>
                  )}
                  <label className="mt-2.5 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/20 bg-white/5 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-400/50 hover:text-white">
                    <Upload className="h-3.5 w-3.5" />
                    {formData.logoDataUrl ? 'Replace Logo' : 'Upload Logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload('logoDataUrl', e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">
                      Authorized Signature
                    </span>
                    {formData.signatureDataUrl && (
                      <button
                        type="button"
                        onClick={() => handleClearImage('signatureDataUrl')}
                        className="text-rose-400 hover:text-rose-300"
                        title="Remove signature"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  {formData.signatureDataUrl && (
                    <div
                      className="mt-2 flex h-12 items-center justify-center rounded-lg border border-white/15 p-1"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
                        backgroundSize: '12px 12px',
                        backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
                        backgroundColor: '#f8fafc',
                      }}
                    >
                      <img
                        src={formData.signatureDataUrl}
                        alt="Signature preview"
                        className="max-h-10 object-contain"
                      />
                    </div>
                  )}
                  <label className="mt-2.5 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/20 bg-white/5 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-400/50 hover:text-white">
                    <Upload className="h-3.5 w-3.5" />
                    {formData.signatureDataUrl ? 'Replace Signature' : 'Upload Signature'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload('signatureDataUrl', e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              {/* Signature Studio: Remove Background, Rotate, & Color Change */}
              {(formData.signatureOriginalDataUrl || formData.signatureDataUrl) && (
                <div className="space-y-3.5 rounded-2xl border border-indigo-400/25 bg-slate-900/75 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wide text-indigo-200 uppercase">
                      Signature Adjustments
                    </span>
                    <button
                      type="button"
                      onClick={handleResetSignatureEdits}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/10"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  </div>

                  {/* 1. Remove Background */}
                  <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Eraser className="h-4 w-4 text-cyan-300" />
                        <div>
                          <div className="text-xs font-semibold text-white">
                            Remove Background
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Make white/paper background transparent
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={sigOpts.removeBg}
                        onClick={() =>
                          handleSignatureOptionChange({ removeBg: !sigOpts.removeBg })
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                          sigOpts.removeBg ? 'bg-cyan-500' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            sigOpts.removeBg ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {sigOpts.removeBg && (
                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="text-slate-300">Cleanup Sensitivity</span>
                          <span className="font-mono text-cyan-300">{sigOpts.bgThreshold}</span>
                        </div>
                        <input
                          type="range"
                          min={140}
                          max={248}
                          step={1}
                          value={sigOpts.bgThreshold}
                          onChange={(e) =>
                            handleSignatureOptionChange({ bgThreshold: Number(e.target.value) })
                          }
                          className="h-1.5 w-full cursor-pointer accent-cyan-400"
                        />
                      </div>
                    )}
                  </div>

                  {/* 2. Rotate Signature */}
                  <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <RotateCw className="h-3.5 w-3.5 text-indigo-300" />
                        Rotate Signature
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleSignatureOptionChange({ rotation: sigOpts.rotation - 90 })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10"
                          title="Rotate 90° counter-clockwise"
                        >
                          <RotateCcw className="h-3 w-3" />
                          90°
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleSignatureOptionChange({ rotation: sigOpts.rotation + 90 })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10"
                          title="Rotate 90° clockwise"
                        >
                          <RotateCw className="h-3 w-3" />
                          90°
                        </button>
                        <span className="min-w-[44px] rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-center font-mono text-[11px] font-semibold text-indigo-300">
                          {sigOpts.rotation}°
                        </span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={sigOpts.rotation}
                      onChange={(e) =>
                        handleSignatureOptionChange({ rotation: Number(e.target.value) })
                      }
                      className="mt-2.5 h-1.5 w-full cursor-pointer accent-indigo-500"
                    />
                  </div>

                  {/* 3. Signature Color Change */}
                  <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <Droplet className="h-3.5 w-3.5 text-amber-300" />
                        Signature Color
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {sigOpts.inkColor === 'original' ? 'Original' : sigOpts.inkColor}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {SIGNATURE_COLOR_PRESETS.map((preset) => {
                        const active =
                          sigOpts.inkColor.toLowerCase() === preset.value.toLowerCase();
                        if (preset.value === 'original') {
                          return (
                            <button
                              key={preset.value}
                              type="button"
                              onClick={() => handleSignatureOptionChange({ inkColor: 'original' })}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                active
                                  ? 'border-indigo-400 bg-indigo-500/25 text-white'
                                  : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              Original
                            </button>
                          );
                        }
                        return (
                          <button
                            key={preset.value}
                            type="button"
                            title={preset.label}
                            onClick={() =>
                              handleSignatureOptionChange({ inkColor: preset.value })
                            }
                            className={`h-7 w-7 rounded-lg border transition ${
                              active
                                ? 'scale-110 border-indigo-400 ring-2 ring-indigo-400/50'
                                : 'border-white/25 hover:scale-105'
                            }`}
                            style={{ backgroundColor: preset.value }}
                          />
                        );
                      })}

                      <label
                        title="Pick custom signature ink color"
                        className="flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2 text-[11px] text-slate-300 hover:bg-white/10"
                      >
                        <input
                          type="color"
                          value={
                            sigOpts.inkColor === 'original' ? '#0f172a' : sigOpts.inkColor
                          }
                          onChange={(e) =>
                            handleSignatureOptionChange({ inkColor: e.target.value })
                          }
                          className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                        />
                        Custom
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Background Presets + Custom Picker */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">
                    Certificate Background
                  </label>
                  <span className="font-mono text-[11px] text-slate-400">
                    {styleConfig.backgroundColor}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {BACKGROUND_PRESETS.map((bg) => {
                    const active =
                      styleConfig.backgroundColor.toLowerCase() === bg.value.toLowerCase();
                    return (
                      <button
                        key={bg.value}
                        type="button"
                        title={bg.label}
                        onClick={() =>
                          setStyleConfig((prev) => ({ ...prev, backgroundColor: bg.value }))
                        }
                        className={`h-8 w-8 rounded-lg border transition ${
                          active
                            ? 'scale-110 border-indigo-400 ring-2 ring-indigo-400/50'
                            : 'border-white/25 hover:scale-105'
                        }`}
                        style={{ backgroundColor: bg.value }}
                      />
                    );
                  })}
                  <label
                    title="Custom background color"
                    className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs text-slate-300 hover:bg-white/10"
                  >
                    <input
                      type="color"
                      value={styleConfig.backgroundColor}
                      onChange={(e) =>
                        setStyleConfig((prev) => ({ ...prev, backgroundColor: e.target.value }))
                      }
                      className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                    />
                    Custom
                  </label>
                </div>
              </div>

              {/* Text & Accent Color Pickers */}
              <div className="grid grid-cols-3 gap-3">
                <label className="rounded-xl border border-white/10 bg-slate-900/60 p-2.5">
                  <span className="block text-[11px] font-medium text-slate-300">Accent / Border</span>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="color"
                      value={styleConfig.accentColor}
                      onChange={(e) =>
                        setStyleConfig((prev) => ({ ...prev, accentColor: e.target.value }))
                      }
                      className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11px] text-slate-400">
                      {styleConfig.accentColor}
                    </span>
                  </div>
                </label>

                <label className="rounded-xl border border-white/10 bg-slate-900/60 p-2.5">
                  <span className="block text-[11px] font-medium text-slate-300">Student Name</span>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="color"
                      value={styleConfig.nameColor}
                      onChange={(e) =>
                        setStyleConfig((prev) => ({ ...prev, nameColor: e.target.value }))
                      }
                      className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11px] text-slate-400">
                      {styleConfig.nameColor}
                    </span>
                  </div>
                </label>

                <label className="rounded-xl border border-white/10 bg-slate-900/60 p-2.5">
                  <span className="block text-[11px] font-medium text-slate-300">Body Text</span>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="color"
                      value={styleConfig.textColor}
                      onChange={(e) =>
                        setStyleConfig((prev) => ({ ...prev, textColor: e.target.value }))
                      }
                      className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11px] text-slate-400">
                      {styleConfig.textColor}
                    </span>
                  </div>
                </label>
              </div>

              {/* Font Selection */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Typography &amp; Font Style
                </label>
                <select
                  value={
                    FONT_OPTIONS.find(
                      (f) =>
                        f.body === styleConfig.fontFamily &&
                        f.name === styleConfig.nameFontFamily
                    )?.id || 'custom'
                  }
                  onChange={(e) => {
                    const chosen = FONT_OPTIONS.find((f) => f.id === e.target.value);
                    if (chosen) {
                      setStyleConfig((prev) => ({
                        ...prev,
                        fontFamily: chosen.body,
                        nameFontFamily: chosen.name,
                      }));
                    }
                  }}
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id} className="bg-slate-900">
                      {f.label}
                    </option>
                  ))}
                  <option value="custom" className="bg-slate-900" hidden>
                    Template Default Font
                  </option>
                </select>
              </div>

              {/* Student Name Size Slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">
                    Student Name Size
                  </label>
                  <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-300">
                    {styleConfig.studentNameSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={32}
                  max={68}
                  step={1}
                  value={styleConfig.studentNameSize}
                  onChange={(e) =>
                    setStyleConfig((prev) => ({
                      ...prev,
                      studentNameSize: Number(e.target.value),
                    }))
                  }
                  className="h-2 w-full cursor-pointer accent-indigo-500"
                />
                <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                  <span>Compact (32px)</span>
                  <span>Balanced (50px)</span>
                  <span>Display (68px)</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Live A4 Landscape Preview & Export Actions */}
        <div className="space-y-4 xl:col-span-7">
          <div className="glass-panel rounded-3xl p-5">
            {/* Preview Header + Actions */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  <h2 className="text-sm font-bold text-white">
                    Live A4 Landscape Preview (297 × 210 mm)
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Template: <span className="text-indigo-300">{currentTemplate.name}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-950/50 transition hover:bg-emerald-500"
                >
                  <Save className="h-3.5 w-3.5" />
                  {editingId ? 'Update History' : 'Save to History'}
                </button>

                <button
                  type="button"
                  disabled={!!exporting}
                  onClick={handleExportPDF}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-900/50 transition hover:brightness-110 disabled:opacity-60"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {exporting === 'pdf' ? 'Exporting...' : 'Download PDF'}
                </button>

                <button
                  type="button"
                  disabled={!!exporting}
                  onClick={handleExportPNG}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-60"
                >
                  <FileImage className="h-3.5 w-3.5" />
                  {exporting === 'png' ? 'Exporting...' : 'Download PNG'}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              </div>
            </div>

            {/* Responsive A4 Preview */}
            <CertificatePreviewFrame
              data={formData}
              styleConfig={styleConfig}
              exportRef={exportRef}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>
                High-DPI 2× rasterization ensures crisp typography and zero clipping in PNG &amp; PDF exports.
              </span>
              <span className="inline-flex items-center gap-1 text-indigo-300">
                <Download className="h-3 w-3" />
                Ready for download
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
