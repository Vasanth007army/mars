import { PREDEFINED_COURSES } from '../data/courses';
import { DEFAULT_SIGNATURE_OPTIONS } from './processSignature';

const KEYS = {
  CERTIFICATES: 'msh_certificates_v1',
  COURSES: 'msh_courses_v1',
  BRANDING: 'msh_branding_v1',
};

export const DEFAULT_BRANDING = {
  instituteName: 'Mars Skill Hub Academy',
  authorizedPersonName: 'Dr. Aarav Sharma',
  logoDataUrl: '',
  signatureDataUrl: '',
  signatureOriginalDataUrl: '',
  signatureOptions: { ...DEFAULT_SIGNATURE_OPTIONS },
};

export function loadCertificates() {
  try {
    const raw = localStorage.getItem(KEYS.CERTIFICATES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCertificates(certificates) {
  try {
    localStorage.setItem(KEYS.CERTIFICATES, JSON.stringify(certificates));
  } catch (err) {
    console.error('Failed to save certificates to localStorage:', err);
  }
}

export function loadCourses() {
  try {
    const raw = localStorage.getItem(KEYS.COURSES);
    if (!raw) return PREDEFINED_COURSES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return PREDEFINED_COURSES;
    return parsed;
  } catch {
    return PREDEFINED_COURSES;
  }
}

export function saveCourses(courses) {
  try {
    localStorage.setItem(KEYS.COURSES, JSON.stringify(courses));
  } catch (err) {
    console.error('Failed to save courses to localStorage:', err);
  }
}

export function loadBranding() {
  try {
    const raw = localStorage.getItem(KEYS.BRANDING);
    if (!raw) return DEFAULT_BRANDING;
    return { ...DEFAULT_BRANDING, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRANDING;
  }
}

export function saveBranding(branding) {
  try {
    localStorage.setItem(KEYS.BRANDING, JSON.stringify(branding));
  } catch (err) {
    console.error('Failed to save branding to localStorage:', err);
  }
}

export function generateCertificateId(courseCode = 'MSH') {
  const year = new Date().getFullYear();
  const cleanCode = (courseCode || 'MSH').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) || 'MSH';
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `CERT-${cleanCode}-${year}-${rand}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getTodayISO() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
