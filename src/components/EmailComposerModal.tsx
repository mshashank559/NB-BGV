import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Mail, ShieldCheck, Sparkles, FileText, Lock, ExternalLink } from 'lucide-react';
import type { BGVRequest } from '../types';
import { getSettings } from '../lib/settings';

interface EmailComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestData: Partial<BGVRequest> | null;
  currentUserEmail?: string;       // The person initiating the BGV
  onConfirmSend: (emailPayload: {
    to: string;
    cc: string[];
    subject: string;
    personalNote: string;
    companyPolicy?: string;
    ccInitiator?: boolean;
  }) => void;
}

export const EmailComposerModal: React.FC<EmailComposerModalProps> = ({
  isOpen,
  onClose,
  requestData,
  currentUserEmail,
  onConfirmSend,
}) => {
  const [settings] = useState(() => getSettings());

  const defaultSubject = `Employment Verification Request – ${requestData?.candidateName || 'Candidate'} – Netbounce Placements LLP`;
  const [toAddress, setToAddress] = useState(requestData?.previousEmail || '');
  // CC dropdown - preselected initiator where known
  const [ccInitiator, setCcInitiator] = useState(true);
  const [ccAddresses, setCcAddresses] = useState('');
  const [subject, setSubject] = useState(defaultSubject);
  const [personalNote, setPersonalNote] = useState('');
  const [companyPolicy, setCompanyPolicy] = useState(settings.companyPolicy || '');

  const handleSend = () => {
    if (!toAddress) {
      alert('Recipient email (To) is required.');
      return;
    }
    const ccList: string[] = [];
    // Add Shreyas Sasi email from settings (always in CC, no duplicates)
    if (settings.shreyasSasiEmail && !ccList.includes(settings.shreyasSasiEmail)) {
      ccList.push(settings.shreyasSasiEmail);
    }
    // Add initiator CC if selected
    if (ccInitiator && currentUserEmail && !ccList.includes(currentUserEmail)) {
      ccList.push(currentUserEmail);
    }
    // Add custom CC addresses from input
    if (ccAddresses) {
      ccAddresses.split(',').map((s) => s.trim()).filter(Boolean).forEach((email) => {
        if (!ccList.includes(email)) {
          ccList.push(email);
        }
      });
    }
    onConfirmSend({
      to: toAddress,
      cc: ccList,
      subject,
      personalNote,
      companyPolicy: companyPolicy || undefined,
      ccInitiator,
    });
  };

  if (!isOpen || !requestData) return null;

  const previewToken = requestData.token || '8f4c29a1e0b53d7199c824ba014ef9c5d8a23e1b7c4d5f6a9e0b1c2d3e4f5a6b';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/45 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-4xl max-h-[92vh] bg-gradient-to-b from-[#0f2e6e]/95 via-[#133d8c]/92 to-[#0c2457]/95 backdrop-blur-3xl rounded-[32px] shadow-[0_24px_90px_rgba(37,99,235,0.35)] border border-sky-400/40 text-white flex flex-col overflow-hidden relative"
        >
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-10 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="shrink-0 px-6 sm:px-8 py-5 border-b border-sky-400/30 bg-[#0c275f]/90 backdrop-blur-2xl flex items-center justify-between z-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-400 text-white flex items-center justify-center shadow-lg shadow-sky-500/30 border border-white/30">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black tracking-tight text-white">Email Composer & Mailbox Preview</h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-400/25 text-sky-200 border border-sky-300/40 uppercase tracking-wider">
                    HR Department
                  </span>
                </div>
                <p className="text-xs font-medium text-sky-200/75 mt-0.5">
                  Official Netbounce verification template dispatched via verified SMTP gateway
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-sky-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6 z-10">
            <div className="bg-[#153f8a]/60 backdrop-blur-xl p-5 rounded-3xl border border-sky-400/35 space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-sky-400/25">
                <span className="text-[11px] font-black text-sky-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-sky-300" />
                  Verified SMTP Gateway Dispatch Settings
                </span>
                <span className="text-[10px] font-mono text-emerald-300 font-bold bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-400/40">
                  From: HR Department &lt;{settings.shreyasSasiEmail || 'bgv@netbounceplacement.com'}&gt;
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-sky-100 mb-1">
                    To (Employer Official HR Email) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="email"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-sky-400/40 text-xs bg-[#0b214f]/80 text-white font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-300 placeholder-sky-300/40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-sky-100 mb-1 flex items-center justify-between">
                    <span>CC Initiator (HR Department)</span>
                    <label className="flex items-center gap-2 text-xs font-bold text-sky-100 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ccInitiator}
                        onChange={(e) => setCcInitiator(e.target.checked)}
                        className="w-4 h-4 text-sky-400 rounded border-white/40 bg-[#0b214f]/80 focus:ring-sky-400 cursor-pointer"
                      />
                      CC Me
                    </label>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sky-100 mb-1">
                  Additional CC Addresses (comma-separated)
                </label>
                <input
                  type="text"
                  value={ccAddresses}
                  onChange={(e) => setCcAddresses(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sky-400/40 text-xs bg-[#0b214f]/80 text-white font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-300 placeholder-sky-300/40"
                  placeholder="shreyas.sasi@netbounceplacement.com, hr@netbounceplacement.com"
                />
                <p className="text-[10px] text-sky-200/60 mt-1">
                  Shreyas Sasi is auto-added to CC on all BGV emails. No duplicates.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sky-100 mb-1">
                  Subject Line
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sky-400/40 text-xs bg-[#0b214f]/80 text-white font-bold focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sky-100 mb-1 flex items-center justify-between">
                  <span>Executive Note to Employer Verifier</span>
                  <span className="text-[10px] text-sky-200/80 font-normal">Rendered in email body</span>
                </label>
                <textarea
                  rows={2}
                  value={personalNote}
                  onChange={(e) => setPersonalNote(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sky-400/40 text-xs bg-[#0b214f]/80 text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sky-100 mb-1">
                  Company Policy Reference
                </label>
                <input
                  type="text"
                  value={companyPolicy}
                  onChange={(e) => setCompanyPolicy(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sky-400/40 text-xs bg-[#0b214f]/80 text-white font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-300"
                  placeholder="https://netbounceplacement.com/hr-policy"
                />
                <p className="text-[10px] text-sky-200/60 mt-1">
                  Company policy included in email response
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-black text-sky-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-300" />
                  Live Recipient Mailbox Rendering Preview
                </span>
                <span className="text-[10px] text-sky-200/80 font-medium">As shown in recipient inbox</span>
              </div>

              <div className="rounded-[28px] overflow-hidden shadow-2xl border border-white/20 bg-white text-slate-900 font-sans">
                <div className="relative bg-[#3876ba] bg-[url('https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?w=1200&auto=format&fit=crop&q=80')] bg-cover bg-center px-6 sm:px-8 py-7 text-white border-b-2 border-sky-300 overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent z-1" />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                    <div className="flex items-center">
                      <img
                        src="/netbounce-logo.png"
                        alt="NETBOUNCE PLACEMENTS LLP"
                        className="h-10 sm:h-12 w-auto object-contain filter drop-shadow-[0_4px_16px_rgba(0,0,0,0.25)]"
                      />
                    </div>
                    <div className="flex flex-col sm:items-end gap-1.5">
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-xl border border-white/40 shadow-sm shadow-black/10">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                        <ShieldCheck className="w-4 h-4 text-white" />
                        <span className="text-[11px] font-black tracking-wider text-white uppercase drop-shadow-xs">
                          Official Verification Notice
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/25 backdrop-blur-md border border-white/20 shadow-xs">
                        <span className="text-[10px] font-bold text-sky-200 uppercase tracking-wider">REF ID</span>
                        <span className="text-[11px] font-mono font-black text-white tracking-wider">
                          {requestData.id || 'NB-BGV-1001'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  {/* Removed "Dear HR Operations Team" salutation */}
                  <div>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      The candidate below has declared prior employment with your organization and has been offered an appointment at <strong>Netbounce Placements LLP</strong>. As part of our mandatory background verification compliance, please confirm their previous tenure and designation details.
                    </p>
                  </div>

                  {/* Company Policy */}
                  {companyPolicy && (
                    <div className="relative rounded-2xl p-4 sm:p-5 bg-blue-50/60 border border-blue-200 shadow-xs">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span className="text-[11px] font-black text-blue-900 uppercase tracking-wider">
                          Company Policy
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed pl-6">
                        Please refer to our company policy: <a href={companyPolicy} className="text-blue-600 underline hover:text-blue-700" target="_blank" rel="noopener noreferrer">{companyPolicy}</a>
                      </p>
                    </div>
                  )}

                  {/* Executive Note */}
                  {personalNote && (
                    <div className="relative rounded-2xl p-4 sm:p-5 bg-slate-50/60 border border-slate-200 shadow-xs">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-4 h-4 text-slate-500" />
                        <span className="text-[11px] font-black text-slate-700 uppercase tracking-wider">
                          Executive Note
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 italic leading-relaxed pl-6">
                        "{personalNote}"
                      </p>
                    </div>
                  )}

                  <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                    <div className="bg-slate-900 px-4 py-2.5 flex items-center justify-between text-white">
                      <span className="text-[11px] font-black tracking-wider uppercase">
                        Declared Employment Credentials
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Verification Target</span>
                    </div>
                    <table className="w-full text-left text-xs border-collapse">
                      <tbody className="divide-y divide-slate-100">
                        <tr className="bg-slate-50/60">
                          <td className="py-2.5 px-4 font-bold text-slate-500 w-2/5">Candidate Full Name</td>
                          <td className="py-2.5 px-4 font-black text-slate-900 text-sm">{requestData.candidateName}</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-4 font-bold text-slate-500">Position Offered (Netbounce)</td>
                          <td className="py-2.5 px-4 font-bold text-blue-700">{requestData.positionOffered || 'N/A'}</td>
                        </tr>
                        <tr className="bg-slate-50/60">
                          <td className="py-2.5 px-4 font-bold text-slate-500">Department</td>
                          <td className="py-2.5 px-4 font-semibold text-slate-800">{requestData.department}</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-4 font-bold text-slate-500">Previous Organization</td>
                          <td className="py-2.5 px-4 font-extrabold text-slate-900">{requestData.previousEmployer}</td>
                        </tr>
                        <tr className="bg-slate-50/60">
                          <td className="py-2.5 px-4 font-bold text-slate-500">Declared Designation</td>
                          <td className="py-2.5 px-4 font-bold text-slate-800">{requestData.designation}</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-4 font-bold text-slate-500">Declared Employment Tenure</td>
                          <td className="py-2.5 px-4 font-mono font-bold text-slate-800">
                            {requestData.employmentStartDate} to {requestData.employmentEndDate}
                          </td>
                        </tr>
                        {requestData.ctc && (
                          <tr className="bg-slate-50/60">
                            <td className="py-2.5 px-4 font-bold text-slate-500">Declared Last CTC</td>
                            <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{requestData.ctc}</td>
                          </tr>
                        )}
                        {requestData.lastDrawnSalary && (
                          <tr className="bg-slate-50/60">
                            <td className="py-2.5 px-4 font-bold text-slate-500">Last Drawn Salary</td>
                            <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{requestData.lastDrawnSalary}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="text-center py-3">
                    <p className="text-xs text-slate-500 font-semibold mb-3">
                      Please click below to verify or correct the candidate's employment details (takes &lt; 2 minutes):
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        window.open(`${window.location.origin}/?token=${previewToken}`, '_blank');
                      }}
                      title="Open verification form in a new tab"
                      className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white font-black text-xs shadow-xl shadow-blue-600/35 border border-white/25 hover:brightness-110 transition-all cursor-pointer active:scale-95 group"
                    >
                      <span>Confirm Employment Details</span>
                      <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                    <span className="block text-[10.5px] text-blue-600 font-semibold mt-1.5">
                      ↗ Opens public verification link in a separate window
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-[11px] text-slate-500">
                    <p className="font-bold text-slate-700 mb-0.5">Or copy and paste this verification URL into your browser:</p>
                    <button
                      type="button"
                      onClick={() => {
                        window.open(`${window.location.origin}/?token=${previewToken}`, '_blank');
                      }}
                      className="font-mono text-blue-600 hover:underline break-all text-[10.5px] text-left cursor-pointer"
                    >
                      {`${window.location.origin}/?token=${previewToken}`}
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-200 text-center text-[10.5px] text-slate-400 font-medium space-y-1">
                    <p>This is an automated background verification request dispatched on behalf of Netbounce Placements LLP.</p>
                    <p className="font-mono text-[9.5px]">© {new Date().getFullYear()} Netbounce Placements LLP. All rights reserved.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 px-6 sm:px-8 py-4 border-t border-sky-400/30 bg-[#0c275f]/95 backdrop-blur-2xl flex items-center justify-between z-20">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-sky-100 hover:text-white hover:bg-white/15 transition-all cursor-pointer border border-sky-300/30"
            >
              Back to Edit
            </button>
            <button
              onClick={handleSend}
              className="px-7 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white text-xs font-black shadow-lg shadow-sky-500/30 flex items-center gap-2 transition-all cursor-pointer active:scale-95 border border-white/30"
            >
              <Send className="w-4 h-4" />
              <span>Confirm & Dispatch Official Email</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
