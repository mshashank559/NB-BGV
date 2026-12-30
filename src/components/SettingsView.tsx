import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Shield,
  FileText,
  Palette,
  Type,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { getSettings, updateSettings, isRoleAllowed } from '../lib/settings';
import type { BehaviouralQuestion } from '../types';

interface SettingsViewProps {
  currentUserRole?: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUserRole,
}) => {
  const [settings, setSettings] = useState(() => getSettings());
  const [activeTab, setActiveTab] = useState<'email' | 'roles' | 'branding' | 'questions'>('email');
  const [toast, setToast] = useState<string | null>(null);

  type TabId = 'email' | 'roles' | 'branding' | 'questions';

  const tabItems: [TabId, string, any][] = [
    ['email', 'Email & CC', Mail],
    ['roles', 'Roles & Access', Shield],
    ['branding', 'Branding', Palette],
    ['questions', 'Behavioural Questions', Type],
  ];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = (partial: any) => {
    updateSettings(partial);
    setSettings({ ...settings, ...partial });
    showToast('Settings saved successfully');
  };

  const canEdit = isRoleAllowed(currentUserRole, settings.rolesAllowedToEdit);
  const canViewPOSH = isRoleAllowed(currentUserRole, settings.rolesAllowedToViewPOSH);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Portal Settings</h2>
          <p className="text-xs text-slate-300 mt-1">
            Configure email, roles, branding, and behavioural questions for Netbounce Placements LLP
          </p>
        </div>
        {!canEdit && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-bold border border-rose-400/30">
            <AlertTriangle className="w-3 h-3" />
            Read-only: your role cannot edit settings
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 rounded-2xl bg-white/10 border border-white/20 p-1">
        {tabItems.map((tab) => {
          const [id, label, Icon] = tab;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              disabled={!canEdit}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Email & CC Settings */}
      {activeTab === 'email' && (
        <div className="liquid-glass-card p-6 space-y-5">
          <h3 className="text-sm font-black text-white uppercase tracking-wider">Email Configuration</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Shreyas Sasi Email (Always in CC)
              </label>
              <input
                type="email"
                value={settings.shreyasSasiEmail}
                onChange={(e) => {
                  setSettings({ ...settings, shreyasSasiEmail: e.target.value });
                  handleSave({ shreyasSasiEmail: e.target.value });
                }}
                placeholder="shreyas.sasi@netbounceplacement.com"
                disabled={!canEdit}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                  !canEdit ? 'bg-white/5 text-slate-400 cursor-not-allowed' : 'bg-white text-slate-900'
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">
                This email is added to CC on every BGV email and notification. Stored in settings, not in code.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Company Policy (URL or Text)
              </label>
              <textarea
                rows={3}
                value={settings.companyPolicy}
                onChange={(e) => {
                  setSettings({ ...settings, companyPolicy: e.target.value });
                  handleSave({ companyPolicy: e.target.value });
                }}
                placeholder="https://netbounceplacement.com/hr-policy"
                disabled={!canEdit}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                  !canEdit ? 'bg-white/5 text-slate-400 cursor-not-allowed' : 'bg-white text-slate-900'
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Included in every BGV email response.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-[11px] text-slate-300">
              <strong className="text-white">Sender Name:</strong> HR Department (replaces previous designation)<br />
              <strong className="text-white">Salutation:</strong> "Dear HR Operations Team" removed from all templates<br />
              <strong className="text-white">NB Memorandum Note:</strong> Removed, replaced with Company Policy and Executive Note<br />
              <strong className="text-white">Duplicate CC:</strong> Automatically prevented
            </p>
          </div>
        </div>
      )}

      {/* Roles & Access Settings */}
      {activeTab === 'roles' && (
        <div className="liquid-glass-card p-6 space-y-5">
          <h3 className="text-sm font-black text-white uppercase tracking-wider">Roles & Access Control</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Roles Allowed to Edit BGV Records
              </label>
              <div className="space-y-2">
                {settings.rolesAllowedToEdit.map((role, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                    <span className="text-xs text-slate-200 truncate">{role}</span>
                    {!canEdit ? null : (
                      <button
                        onClick={() => {
                          const roles = settings.rolesAllowedToEdit.filter((_, i) => i !== idx);
                          setSettings({ ...settings, rolesAllowedToEdit: roles });
                          handleSave({ rolesAllowedToEdit: roles });
                        }}
                        className="text-[10px] text-rose-400 hover:text-rose-300"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    id="new-edit-role"
                    type="text"
                    placeholder="e.g. Compliance Officer"
                    className="flex-1 px-3 py-2 rounded-xl border text-xs font-mono bg-white/10 text-white focus:ring-2 focus:ring-blue-500/20"
                  />
                  {!canEdit ? null : (
                    <button
                      onClick={() => {
                        const input = document.getElementById('new-edit-role') as HTMLInputElement;
                        const val = input.value.trim();
                        if (val && !settings.rolesAllowedToEdit.includes(val)) {
                          const roles = [...settings.rolesAllowedToEdit, val];
                          setSettings({ ...settings, rolesAllowedToEdit: roles });
                          handleSave({ rolesAllowedToEdit: roles });
                          input.value = '';
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 disabled:opacity-50"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Roles Allowed to View POSH Section
              </label>
              <div className="space-y-2">
                {settings.rolesAllowedToViewPOSH.map((role, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    <span className="text-xs text-slate-200 truncate">{role}</span>
                    {!canEdit ? null : (
                      <button
                        onClick={() => {
                          const roles = settings.rolesAllowedToViewPOSH.filter((_, i) => i !== idx);
                          setSettings({ ...settings, rolesAllowedToViewPOSH: roles });
                          handleSave({ rolesAllowedToViewPOSH: roles });
                        }}
                        className="text-[10px] text-rose-400 hover:text-rose-300"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    id="new-posh-role"
                    type="text"
                    placeholder="e.g. Compliance Officer"
                    className="flex-1 px-3 py-2 rounded-xl border text-xs font-mono bg-white/10 text-white focus:ring-2 focus:ring-blue-500/20"
                  />
                  {!canEdit ? null : (
                    <button
                      onClick={() => {
                        const input = document.getElementById('new-posh-role') as HTMLInputElement;
                        const val = input.value.trim();
                        if (val && !settings.rolesAllowedToViewPOSH.includes(val)) {
                          const roles = [...settings.rolesAllowedToViewPOSH, val];
                          setSettings({ ...settings, rolesAllowedToViewPOSH: roles });
                          handleSave({ rolesAllowedToViewPOSH: roles });
                          input.value = '';
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-500 disabled:opacity-50"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-[11px] text-slate-300">
              <strong className="text-white">Your Role:</strong> {currentUserRole || 'Unknown'}<br />
              <strong className="text-white">Can Edit Settings:</strong> {canEdit ? 'Yes' : 'No'}<br />
              <strong className="text-white">Can View POSH:</strong> {canViewPOSH ? 'Yes' : 'No'}<br />
              <strong className="text-white">Server-side authorization:</strong> Edit requests are rejected if role is not in allowed list.
            </p>
          </div>
        </div>
      )}

      {/* Branding Settings */}
      {activeTab === 'branding' && (
        <div className="liquid-glass-card p-6 space-y-5">
          <h3 className="text-sm font-black text-white uppercase tracking-wider">Brand Identity</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Brand Logo URL
              </label>
              <input
                type="text"
                value={settings.brandLogo}
                onChange={(e) => {
                  setSettings({ ...settings, brandLogo: e.target.value });
                  handleSave({ brandLogo: e.target.value });
                }}
                placeholder="/netbounce-logo.png"
                disabled={!canEdit}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                  !canEdit ? 'bg-white/5 text-slate-400 cursor-not-allowed' : 'bg-white text-slate-900'
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Applied across portal pages and email templates.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Primary Colour
              </label>
              <input
                type="color"
                value={settings.brandPrimaryColor}
                onChange={(e) => {
                  setSettings({ ...settings, brandPrimaryColor: e.target.value });
                  handleSave({ brandPrimaryColor: e.target.value });
                }}
                disabled={!canEdit}
                className={`w-full h-10 rounded-xl border-0 bg-transparent cursor-pointer ${
                  !canEdit ? 'cursor-not-allowed opacity-50' : ''
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">{settings.brandPrimaryColor}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Secondary Colour
              </label>
              <input
                type="color"
                value={settings.brandSecondaryColor}
                onChange={(e) => {
                  setSettings({ ...settings, brandSecondaryColor: e.target.value });
                  handleSave({ brandSecondaryColor: e.target.value });
                }}
                disabled={!canEdit}
                className={`w-full h-10 rounded-xl border-0 bg-transparent cursor-pointer ${
                  !canEdit ? 'cursor-not-allowed opacity-50' : ''
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">{settings.brandSecondaryColor}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Brand Font
              </label>
              <input
                type="text"
                value={settings.brandFont}
                onChange={(e) => {
                  setSettings({ ...settings, brandFont: e.target.value });
                  handleSave({ brandFont: e.target.value });
                }}
                placeholder="Manrope Variable"
                disabled={!canEdit}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                  !canEdit ? 'bg-white/5 text-slate-400 cursor-not-allowed' : 'bg-white text-slate-900'
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Consistent across portal and emails.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[settings.brandPrimaryColor] flex items-center justify-center text-white font-black text-xs">
              N
            </div>
            <div className="flex-1">
              <p className="text-[11px] font-bold text-white">Preview</p>
              <p className="text-[10px] text-slate-400">Applied to all portal pages and email headers</p>
            </div>
          </div>
        </div>
      )}

      {/* Behavioural Questions Settings */}
      {activeTab === 'questions' && (
        <div className="liquid-glass-card p-6 space-y-5">
          <h3 className="text-sm font-black text-white uppercase tracking-wider">Behavioural Questions</h3>
          <p className="text-[11px] text-slate-300">
            Questions are shown to verifiers in the public form. Editing here does not alter answers already submitted in older records.
          </p>
          
          <div className="space-y-3">
            {settings.behaviouralQuestions.map((q, idx) => (
              <div key={q.id} className="p-3 rounded-xl bg-white/10 border border-white/15 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-300 uppercase">{q.category}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    q.active ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' : 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                  }`}>
                    {q.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-200 mb-1">Question</label>
                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) => {
                      const questions = [...settings.behaviouralQuestions];
                      questions[idx] = { ...questions[idx], question: e.target.value };
                      setSettings({ ...settings, behaviouralQuestions: questions });
                      handleSave({ behaviouralQuestions: questions });
                    }}
                    disabled={!canEdit}
                    className={`w-full px-3 py-2 rounded-xl border text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                      !canEdit ? 'bg-white/5 text-slate-400 cursor-not-allowed' : 'bg-white text-slate-900'
                    }`}
                  />
                </div>
                {!canEdit ? null : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const questions = [...settings.behaviouralQuestions];
                        questions[idx].active = !questions[idx].active;
                        setSettings({ ...settings, behaviouralQuestions: questions });
                        handleSave({ behaviouralQuestions: questions });
                      }}
                      className="px-3 py-2 rounded-xl text-xs font-bold border border-white/20 text-white hover:bg-white/10"
                    >
                      Toggle Active
                    </button>
                    <button
                      onClick={() => {
                        const questions = settings.behaviouralQuestions.filter((_, i) => i !== idx);
                        setSettings({ ...settings, behaviouralQuestions: questions });
                        handleSave({ behaviouralQuestions: questions });
                      }}
                      className="px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:text-rose-300"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}

            <div className="pt-2">
              <button
                onClick={() => {
                  const newId = `q${Date.now()}`;
                  const questions = [...settings.behaviouralQuestions, {
                    id: newId,
                    category: 'Work Ethics' as BehaviouralQuestion['category'],
                    question: 'New behavioural question...',
                    active: true,
                  } as BehaviouralQuestion];
                  setSettings({ ...settings, behaviouralQuestions: questions });
                  handleSave({ behaviouralQuestions: questions });
                }}
                disabled={!canEdit}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/20 text-xs font-bold text-white hover:bg-white/10"
              >
                <FileText className="w-4 h-4" />
                Add New Question
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-emerald-500/90 text-white text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>{toast}</span>
        </div>
      )}
    </motion.div>
  );
};
