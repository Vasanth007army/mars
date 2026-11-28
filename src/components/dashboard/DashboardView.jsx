import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Download,
  Eye,
  FilePlus2,
  Layers,
  Sparkles,
} from 'lucide-react';
import { CERTIFICATE_TEMPLATES } from '../../data/templates';
import { formatDisplayDate } from '../../utils/storage';

export default function DashboardView({
  certificates,
  courses,
  onGenerateNew,
  onSelectTemplateAndGenerate,
  onViewHistory,
  onViewCourses,
  onPreviewCertificate,
}) {
  const recentCertificates = certificates.slice(0, 5);

  const stats = [
    {
      label: 'Total Certificates Generated',
      value: certificates.length,
      sub: certificates.length === 1 ? '1 issued credential' : `${certificates.length} issued credentials`,
      icon: Award,
      gradient: 'from-indigo-500/20 to-blue-500/10',
      iconColor: 'text-indigo-400',
      ring: 'ring-indigo-500/30',
    },
    {
      label: 'Total Courses',
      value: courses.length,
      sub: `${courses.filter((c) => c.isCustom).length} custom added`,
      icon: BookOpen,
      gradient: 'from-cyan-500/20 to-teal-500/10',
      iconColor: 'text-cyan-400',
      ring: 'ring-cyan-500/30',
      onClick: onViewCourses,
    },
    {
      label: 'Certificate Templates',
      value: CERTIFICATE_TEMPLATES.length,
      sub: 'A4 Landscape designs',
      icon: Layers,
      gradient: 'from-amber-500/20 to-orange-500/10',
      iconColor: 'text-amber-400',
      ring: 'ring-amber-500/30',
    },
  ];

  return (
    <div className="animate-fade-slide space-y-6">
      {/* Hero Banner */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              Programming Institute Administration
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Generate &amp; Manage Official Student Certificates
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Create customized A4 landscape certificates with your institute logo, authorized signature,
              customizable typography, and instant high-resolution PDF &amp; PNG downloads.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onGenerateNew}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-blue-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-600/30 transition hover:scale-[1.02] hover:brightness-110 active:scale-[0.99]"
            >
              <FilePlus2 className="h-4.5 w-4.5" />
              Generate New Certificate
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              onClick={stat.onClick}
              className={`glass-panel rounded-2xl p-5 transition duration-200 hover:border-white/25 ${
                stat.onClick ? 'cursor-pointer' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold tracking-tight text-white">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{stat.sub}</p>
                </div>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.gradient} ring-1 ${stat.ring}`}
                >
                  <Icon className={`h-6 w-6 ${stat.iconColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Certificates + Template Quick Launch */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Certificates */}
        <div className="glass-panel rounded-3xl p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Recent Certificates</h2>
              <p className="text-xs text-slate-400">
                Latest credentials issued and saved in local history
              </p>
            </div>
            {certificates.length > 0 && (
              <button
                type="button"
                onClick={onViewHistory}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {recentCertificates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-white">No certificates generated yet</h3>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                Click &ldquo;Generate New Certificate&rdquo; to create your first student credential and save it here.
              </p>
              <button
                type="button"
                onClick={onGenerateNew}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
              >
                <FilePlus2 className="h-4 w-4" />
                Create First Certificate
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {recentCertificates.map((cert) => {
                const tpl = CERTIFICATE_TEMPLATES.find((t) => t.id === cert.styleConfig?.templateId);
                return (
                  <div
                    key={cert.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/55 p-4 transition hover:border-indigo-400/35 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-white">
                          {cert.data.studentName}
                        </span>
                        <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-300">
                          {cert.data.certificateId}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span className="text-slate-300">{cert.data.courseName}</span>
                        <span>•</span>
                        <span>Issued {formatDisplayDate(cert.data.issueDate)}</span>
                        {tpl && (
                          <>
                            <span>•</span>
                            <span className="text-amber-300/90">{tpl.shortName}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPreviewCertificate(cert)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => onPreviewCertificate(cert)}
                        title="Open export options"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/20 px-3 py-1.5 text-xs font-medium text-indigo-200 ring-1 ring-indigo-500/30 transition hover:bg-indigo-500/30"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Export
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Certificate Templates Gallery */}
        <div className="glass-panel rounded-3xl p-6 xl:col-span-5">
          <div className="border-b border-white/10 pb-4">
            <h2 className="text-lg font-bold text-white">Certificate Templates</h2>
            <p className="text-xs text-slate-400">
              Click any template to launch the generator with that design
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {CERTIFICATE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectTemplateAndGenerate(tpl.id)}
                className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-slate-900/50 p-3 text-left transition hover:border-indigo-400/50 hover:bg-slate-900/80"
              >
                <div
                  className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border shadow-inner"
                  style={{
                    background: tpl.previewGradient,
                    borderColor: tpl.previewAccent,
                  }}
                >
                  <div
                    className="absolute inset-1.5 rounded border opacity-60"
                    style={{ borderColor: tpl.previewAccent }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-white group-hover:text-indigo-300">
                      {tpl.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                      {tpl.badge}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-400">{tpl.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
