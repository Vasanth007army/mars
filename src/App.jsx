import React, { useEffect, useState } from 'react';
import { Award, Menu } from 'lucide-react';
import CoursesView from './components/courses/CoursesView';
import DashboardView from './components/dashboard/DashboardView';
import GeneratorView from './components/generator/GeneratorView';
import CertificatePreviewModal from './components/history/CertificatePreviewModal';
import HistoryView from './components/history/HistoryView';
import Sidebar from './components/layout/Sidebar';
import { CertificateCanvas } from './components/certificate/CertificateCanvas';
import { GRADE_OPTIONS } from './data/courses';
import { CERTIFICATE_TEMPLATES } from './data/templates';
import {
  generateCertificateId,
  getTodayISO,
  loadBranding,
  loadCertificates,
  loadCourses,
  saveBranding,
  saveCertificates,
  saveCourses,
} from './utils/storage';
import { DEFAULT_SIGNATURE_OPTIONS } from './utils/processSignature';

function buildInitialFormData(coursesList, branding) {
  const defaultCourse = coursesList[0] || { name: 'Full Stack Development', defaultDuration: '6 Months', code: 'FSD' };
  const today = getTodayISO();
  return {
    studentName: 'Alex Rivera',
    certificateId: generateCertificateId(defaultCourse.code),
    courseName: defaultCourse.name,
    courseDuration: defaultCourse.defaultDuration || '6 Months',
    startDate: '',
    completionDate: today,
    grade: GRADE_OPTIONS[0],
    instituteName: branding.instituteName || 'Mars Skill Hub Academy',
    authorizedPersonName: branding.authorizedPersonName || 'Dr. Aarav Sharma',
    issueDate: today,
    logoDataUrl: branding.logoDataUrl || '',
    signatureDataUrl: branding.signatureDataUrl || '',
    signatureOriginalDataUrl: branding.signatureOriginalDataUrl || branding.signatureDataUrl || '',
    signatureOptions: branding.signatureOptions || { ...DEFAULT_SIGNATURE_OPTIONS },
  };
}

function buildInitialStyle(templateId = 'classic-gold') {
  const tpl =
    CERTIFICATE_TEMPLATES.find((t) => t.id === templateId) || CERTIFICATE_TEMPLATES[0];
  return {
    templateId: tpl.id,
    ...tpl.defaults,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [courses, setCourses] = useState(() => loadCourses());
  const [certificates, setCertificates] = useState(() => loadCertificates());
  const [branding, setBranding] = useState(() => loadBranding());

  const [formData, setFormData] = useState(() =>
    buildInitialFormData(loadCourses(), loadBranding())
  );
  const [styleConfig, setStyleConfig] = useState(() => buildInitialStyle('classic-gold'));
  const [editingId, setEditingId] = useState(null);
  const [previewCertificate, setPreviewCertificate] = useState(null);

  useEffect(() => {
    saveCourses(courses);
  }, [courses]);

  useEffect(() => {
    saveCertificates(certificates);
  }, [certificates]);

  useEffect(() => {
    saveBranding(branding);
  }, [branding]);

  const handleBrandingChange = (partial) => {
    setBranding((prev) => ({ ...prev, ...partial }));
  };

  const handleStartNewCertificate = (templateId = styleConfig.templateId) => {
    setEditingId(null);
    setFormData(buildInitialFormData(courses, branding));
    if (templateId) {
      setStyleConfig(buildInitialStyle(templateId));
    }
    setActiveTab('generator');
  };

  const handleIssueForCourse = (course) => {
    setEditingId(null);
    const today = getTodayISO();
    setFormData({
      studentName: '',
      certificateId: generateCertificateId(course.code),
      courseName: course.name,
      courseDuration: course.defaultDuration || '3 Months',
      startDate: '',
      completionDate: today,
      grade: GRADE_OPTIONS[0],
      instituteName: branding.instituteName,
      authorizedPersonName: branding.authorizedPersonName,
      issueDate: today,
      logoDataUrl: branding.logoDataUrl,
      signatureDataUrl: branding.signatureDataUrl,
      signatureOriginalDataUrl: branding.signatureOriginalDataUrl || branding.signatureDataUrl || '',
      signatureOptions: branding.signatureOptions || { ...DEFAULT_SIGNATURE_OPTIONS },
    });
    setActiveTab('generator');
  };

  const handleSaveCertificate = () => {
    const nowIso = new Date().toISOString();
    if (editingId) {
      setCertificates((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                updatedAt: nowIso,
                data: { ...formData },
                styleConfig: { ...styleConfig },
              }
            : item
        )
      );
    } else {
      const newRecord = {
        id: `cert-${Date.now()}`,
        createdAt: nowIso,
        updatedAt: nowIso,
        data: { ...formData },
        styleConfig: { ...styleConfig },
      };
      setCertificates((prev) => [newRecord, ...prev]);
      setEditingId(newRecord.id);
    }
  };

  const handleEditCertificate = (cert) => {
    setEditingId(cert.id);
    setFormData({
      ...cert.data,
      signatureOriginalDataUrl:
        cert.data.signatureOriginalDataUrl || cert.data.signatureDataUrl || '',
      signatureOptions: cert.data.signatureOptions || { ...DEFAULT_SIGNATURE_OPTIONS },
    });
    setStyleConfig({ ...cert.styleConfig });
    setActiveTab('generator');
  };

  const handleDeleteCertificate = (id) => {
    setCertificates((prev) => prev.filter((c) => c.id !== id));
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const handleAddCourse = (newCourse) => {
    setCourses((prev) => [newCourse, ...prev]);
  };

  const handleDeleteCourse = (courseId) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  const tabTitles = {
    dashboard: 'Admin Dashboard',
    generator: 'Certificate Studio',
    courses: 'Course Management',
    history: 'Certificate History',
  };

  const printableCertificate = previewCertificate || {
    data: formData,
    styleConfig,
  };

  return (
    <>
      <div className="no-print flex min-h-screen w-full text-slate-100">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          instituteName={branding.instituteName}
          totalCertificates={certificates.length}
          totalCourses={courses.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Mobile / Page Header */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-slate-950/75 px-4 py-3.5 backdrop-blur-xl sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 hover:bg-white/10 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2.5">
                <Award className="h-5 w-5 text-indigo-400 lg:hidden" />
                <span className="text-base font-bold tracking-tight text-white sm:text-lg">
                  {tabTitles[activeTab]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 sm:inline-block">
                Frontend LocalStorage Mode
              </span>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
            {activeTab === 'dashboard' && (
              <DashboardView
                certificates={certificates}
                courses={courses}
                onGenerateNew={() => handleStartNewCertificate()}
                onSelectTemplateAndGenerate={(tplId) => handleStartNewCertificate(tplId)}
                onViewHistory={() => setActiveTab('history')}
                onViewCourses={() => setActiveTab('courses')}
                onPreviewCertificate={(cert) => setPreviewCertificate(cert)}
              />
            )}

            {activeTab === 'generator' && (
              <GeneratorView
                formData={formData}
                setFormData={setFormData}
                styleConfig={styleConfig}
                setStyleConfig={setStyleConfig}
                courses={courses}
                editingId={editingId}
                onSaveCertificate={handleSaveCertificate}
                onResetForm={() => handleStartNewCertificate(styleConfig.templateId)}
                onBrandingChange={handleBrandingChange}
              />
            )}

            {activeTab === 'courses' && (
              <CoursesView
                courses={courses}
                onAddCourse={handleAddCourse}
                onDeleteCourse={handleDeleteCourse}
                onIssueForCourse={handleIssueForCourse}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                certificates={certificates}
                onPreviewCertificate={(cert) => setPreviewCertificate(cert)}
                onEditCertificate={handleEditCertificate}
                onDeleteCertificate={handleDeleteCertificate}
                onGenerateNew={() => handleStartNewCertificate()}
              />
            )}
          </main>
        </div>

        {/* Preview Modal for Dashboard & History */}
        <CertificatePreviewModal
          certificate={previewCertificate}
          onClose={() => setPreviewCertificate(null)}
        />
      </div>

      {/* Dedicated top-level A4 Landscape Print Layer (outside .no-print) */}
      <div className="print-only-container" aria-hidden="true">
        <div className="print-only-canvas">
          <CertificateCanvas
            data={printableCertificate.data}
            styleConfig={printableCertificate.styleConfig}
          />
        </div>
      </div>
    </>
  );
}
