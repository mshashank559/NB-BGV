import type { BehaviouralQuestion } from '../types';

export interface BGVSettings {
  // --- Pending: Do not invent values. Admin must configure via portal. ---
  shreyasSasiEmail: string;        // Always in CC on all BGV emails
  companyPolicy: string;           // Company policy text or URL for emails
  rolesAllowedToEdit: string[];    // Who can edit BGV records (e.g. ['HR Admin', 'HR Specialist'])
  rolesAllowedToViewPOSH: string[];// Who can view POSH section (e.g. ['HR Admin', 'Compliance Officer'])

  // --- Branding ---
  brandLogo: string;
  brandPrimaryColor: string;       // e.g. #0f172a
  brandSecondaryColor: string;     // e.g. #2563eb
  brandFont: string;               // e.g. Manrope Variable

  // --- Behavioural Questions (configurable by authorized users) ---
  behaviouralQuestions: BehaviouralQuestion[];
}

const DEFAULT_SETTINGS: BGVSettings = {
  shreyasSasiEmail: '',            // PENDING: configure in Settings
  companyPolicy: '',               // PENDING: configure in Settings
  rolesAllowedToEdit: ['HR Admin', 'HR Specialist'],
  rolesAllowedToViewPOSH: ['HR Admin', 'Compliance Officer'],
  brandLogo: '/netbounce-logo.png',
  brandPrimaryColor: '#0f172a',
  brandSecondaryColor: '#2563eb',
  brandFont: 'Manrope Variable',
  behaviouralQuestions: [
    {
      id: 'q1',
      category: 'Work Ethics',
      question: "How would you rate the candidate's punctuality, reliability, and adherence to workplace policies?",
      active: true,
    },
    {
      id: 'q2',
      category: 'Teamwork',
      question: 'How effectively did the candidate collaborate with peers, support team goals, and contribute to group success?',
      active: true,
    },
    {
      id: 'q3',
      category: 'Communication Skills',
      question: 'How clearly and professionally did the candidate communicate with colleagues, supervisors, and stakeholders?',
      active: true,
    },
    {
      id: 'q4',
      category: 'Work Ethics',
      question: 'Did the candidate demonstrate ownership, accountability, and integrity in their assigned responsibilities?',
      active: true,
    },
    {
      id: 'q5',
      category: 'Communication Skills',
      question: 'How well did the candidate handle feedback, conflict resolution, and workplace communication challenges?',
      active: true,
    },
  ],
};

const STORAGE_KEY = 'nb_bgv_settings';

export function getSettings(): BGVSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    }
  } catch {}
  return { ...DEFAULT_SETTINGS };
}

export function updateSettings(partial: Partial<BGVSettings>): BGVSettings {
  const current = getSettings();
  const next = { ...current, ...partial };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('nb-settings-updated'));
  } catch {}
  return next;
}

export function isRoleAllowed(role: string | undefined, allowedRoles: string[]): boolean {
  if (!role) return false;
  return allowedRoles.includes(role);
}

export default {
  getSettings,
  updateSettings,
  isRoleAllowed,
};
