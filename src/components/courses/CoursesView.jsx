import React, { useMemo, useState } from 'react';
import { BookOpen, FilePlus2, Plus, Search, Trash2 } from 'lucide-react';
import { COURSE_CATEGORIES } from '../../data/courses';

export default function CoursesView({ courses, onAddCourse, onDeleteCourse, onIssueForCourse }) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Custom');
  const [newDuration, setNewDuration] = useState('3 Months');
  const [newCode, setNewCode] = useState('');
  const [formError, setFormError] = useState('');

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory =
        selectedCategory === 'All'
          ? true
          : selectedCategory === 'Custom'
            ? course.isCustom || course.category === 'Custom'
            : course.category === selectedCategory;
      const matchesSearch =
        !q ||
        course.name.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        (course.code || '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [courses, search, selectedCategory]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) {
      setFormError('Please enter a course name.');
      return;
    }
    const duplicate = courses.some(
      (c) => c.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      setFormError('A course with this name already exists.');
      return;
    }

    const derivedCode =
      newCode.trim().toUpperCase().slice(0, 4) ||
      trimmedName
        .replace(/[^A-Za-z0-9 ]/g, '')
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 4) ||
      'CST';

    onAddCourse({
      id: `custom-${Date.now()}`,
      name: trimmedName,
      category: newCategory,
      defaultDuration: newDuration.trim() || '3 Months',
      code: derivedCode,
      isCustom: true,
    });

    setNewName('');
    setNewCode('');
    setNewDuration('3 Months');
    setFormError('');
  };

  return (
    <div className="animate-fade-slide space-y-6">
      {/* Header + Add Custom Course Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Add Custom Course</h2>
              <p className="text-xs text-slate-400">
                Add institute-specific tracks to the course catalog
              </p>
            </div>
          </div>

          <form onSubmit={handleAddSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Course Name *
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setFormError('');
                }}
                placeholder="e.g. Cloud DevOps & Kubernetes"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
                >
                  {COURSE_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-900">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Default Duration
                </label>
                <input
                  type="text"
                  value={newDuration}
                  onChange={(e) => setNewDuration(e.target.value)}
                  placeholder="e.g. 3 Months"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Course Code (Optional, for Certificate IDs)
              </label>
              <input
                type="text"
                maxLength={4}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                placeholder="e.g. DEV"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-sm uppercase"
              />
            </div>

            {formError && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-950/50 transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Add Course to Catalog
            </button>
          </form>
        </div>

        {/* Catalog List */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-white">
                Course Catalog ({courses.length})
              </h2>
              <p className="text-xs text-slate-400">
                25 built-in programming &amp; technical tracks plus your custom courses
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="glass-input w-full rounded-xl py-2 pr-3 pl-9 text-sm"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            {COURSE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-500 text-white shadow-md shadow-indigo-600/30'
                      : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Courses Grid */}
          {filteredCourses.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No courses match your search filter.
            </div>
          ) : (
            <div className="mt-5 grid max-h-[540px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/55 p-4 transition hover:border-indigo-400/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-300">
                          {course.code || 'CRS'}
                        </span>
                        {course.isCustom ? (
                          <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                            Custom
                          </span>
                        ) : (
                          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                            Standard
                          </span>
                        )}
                      </div>

                      {course.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCourse(course.id)}
                          title="Delete custom course"
                          className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <h3 className="mt-2.5 flex items-center gap-2 text-sm font-bold text-white">
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                      <span className="truncate">{course.name}</span>
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {course.category} • {course.defaultDuration}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onIssueForCourse(course)}
                    className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-400/25 bg-indigo-500/10 py-1.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    Issue Certificate
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
