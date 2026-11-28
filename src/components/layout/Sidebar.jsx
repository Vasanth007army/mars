import React from 'react';
import {
  Award,
  BookOpen,
  FilePlus2,
  History,
  LayoutDashboard,
  Sparkles,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'generator', label: 'Generate Certificate', icon: FilePlus2 },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'history', label: 'Certificate History', icon: History },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  instituteName,
  totalCertificates,
  totalCourses,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-slate-950/90 backdrop-blur-2xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30">
              <Award className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-white">
                {instituteName || 'Mars Skill Hub'}
              </div>
              <div className="text-[11px] font-medium text-indigo-300/80">
                Certificate Admin Studio
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Administration
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500/25 via-blue-500/15 to-transparent text-white ring-1 ring-indigo-400/40 shadow-lg shadow-indigo-950/50'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4.5 w-4.5 transition-colors ${
                      isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {item.label}
                </span>

                {item.id === 'courses' && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                    {totalCourses}
                  </span>
                )}
                {item.id === 'history' && (
                  <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">
                    {totalCertificates}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Studio Status Card */}
        <div className="p-4">
          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-4 w-4" />
              A4 Landscape Ready
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              All certificates, custom courses, and branding are saved locally in your browser.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectTab('generator');
                onCloseMobile();
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 transition hover:brightness-110"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              New Certificate
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
