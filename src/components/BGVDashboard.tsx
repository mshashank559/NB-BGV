import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ListChecks,
  Users,
  Clock3,
  Plus,
  Search,
  Download,
  Sparkles,
  LogOut,
  ChevronDown,
  Settings,
} from 'lucide-react';
import type { BGVRequest, BGVStatus, UserItem } from '../types';
import { BGVMetricCards } from './BGVMetricCards';
import { BGVVerificationVolumeChart } from './BGVVerificationVolumeChart';
import { BGVRequestsTable } from './BGVRequestsTable';
import { UserManagementView } from './UserManagementView';
import { AuditLogsView } from './AuditLogsView';
import { SettingsView } from './SettingsView';
import { getSettings } from '../lib/settings';

import { isRoleAllowed } from '../lib/settings';

interface BGVDashboardProps {
  requests: BGVRequest[];
  users: UserItem[];
  currentUserRole?: string;
  onOpenAddModal: () => void;
  onViewDetails: (request: BGVRequest) => void;
  onEditDraft?: (request: BGVRequest) => void;
  onSendReminder: (request: BGVRequest) => void;
  onOpenEmployerForm: (request: BGVRequest) => void;
  onDownloadEmailPDF: (request: BGVRequest) => void;
  onDownloadResponsePDF: (request: BGVRequest) => void;
  onCopyLink: (request: BGVRequest) => void;
  onCancelRequest: (requestId: string) => void;
  onAddUser: (user: Omit<UserItem, 'id' | 'createdAt'>) => void;
  onDeleteUser: (id: string) => void;
  onExportMasterSummary: () => void;
  onSignOut?: () => void;
}

export const BGVDashboard: React.FC<BGVDashboardProps> = ({
  requests,
  users,
  currentUserRole,
  onOpenAddModal,
  onViewDetails,
  onEditDraft,
  onSendReminder,
  onOpenEmployerForm,
  onDownloadEmailPDF,
  onDownloadResponsePDF,
  onCopyLink,
  onCancelRequest,
  onAddUser,
  onDeleteUser,
  onExportMasterSummary,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'requests' | 'users' | 'audit' | 'settings'>('dashboard');
  const settings = getSettings();
  const canEdit = isRoleAllowed(currentUserRole, settings.rolesAllowedToEdit);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'All' | BGVStatus>('All');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Dynamically filter requests by search term so KPIs and charts sync in real time
  const searchFilteredRequests = requests.filter((req) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      req.candidateName.toLowerCase().includes(q) ||
      req.previousEmployer.toLowerCase().includes(q) ||
      req.department.toLowerCase().includes(q) ||
      req.id.toLowerCase().includes(q) ||
      req.previousEmail.toLowerCase().includes(q)
    );
  });

  const navigationItems = [
    { id: 'dashboard' as const, label: 'Executive Dashboard', short: 'Dashboard', icon: LayoutDashboard },
    { id: 'requests' as const, label: 'All BGV Requests', short: 'All Requests', icon: ListChecks, badge: requests.length },
    { id: 'users' as const, label: 'User Management', short: 'HR Team', icon: Users, badge: users.length },
    { id: 'audit' as const, label: 'Compliance & Audit', short: 'Audit Logs', icon: Clock3 },
    { id: 'settings' as const, label: 'Settings', short: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen w-full bg-nb-lighter font-sans selection:bg-blue-200/30">
      {/* Main Page Layout Wrapper */}
      <div className="relative z-10 w-full min-h-screen flex flex-col p-3 sm:p-5 lg:p-7 pb-28">
        
        {/* 2. Top Premium Header Pill */}
        <header className="nb-glass relative z-50 rounded-3xl p-3 sm:px-6 mb-6 flex items-center justify-between gap-4">
          {/* Brand Mark with Official Netbounce Placements LLP Logo */}
          <div className="flex items-center gap-3.5 shrink-0 pl-1">
            <img
              src="/netbounce-logo.png"
              alt="NETBOUNCE PLACEMENT LLC"
              className="h-8 sm:h-9 w-auto object-contain transition-transform hover:scale-105 drop-shadow-sm"
            />
          </div>

          {/* Center Search Pill */}
          <div className="hidden md:flex items-center gap-2 flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gradient-to-tr from-nb-primary to-nb-secondary flex items-center justify-center">
                <Search className="w-2.5 h-2.5 text-white" />
              </div>
              <input
                type="text"
                placeholder="Search candidates, employer, ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-2xl border border-nb-light bg-white text-nb-text-dark font-medium placeholder-nb-text-light focus:outline-none focus:ring-2 focus-ring-nb-secondary/20 focus:border-nb-secondary transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-nb-text-muted hover:text-nb-primary text-xs font-bold p-0.5 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Export PDF Button */}
            <button
              onClick={onExportMasterSummary}
              title="Download Master BGV Summary PDF"
              className="btn-nb-secondary flex items-center gap-1.5 px-4 py-2.5 text-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export PDF</span>
            </button>

            {/* Primary Action Button */}
            <button
              onClick={onOpenAddModal}
              className="btn-nb-primary flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Verification Request</span>
            </button>

            {/* User Profile Pill with Sign Out Dropdown */}
            <div className="relative pl-3 border-l border-nb-light">
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2.5 p-1 rounded-xl bg-white/50 hover:bg-nb-light transition-all cursor-pointer group select-none"
                aria-label="User Profile"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-nb-primary to-nb-secondary text-white font-black text-xs flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
                  B
                </div>
                <div className="hidden xl:block">
                  <p className="text-xs font-bold text-nb-text-dark leading-none">BGV Admin</p>
                  <p className="text-[10px] text-nb-text-muted font-medium mt-0.5">HR Department</p>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-nb-text-light transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Profile Dropdown Popover */}
              <AnimatePresence>
                {isProfileMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsProfileMenuOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute right-0 mt-3 w-64 p-3 rounded-xl bg-white border border-nb-light shadow-nb-xl z-50 text-nb-text-dark space-y-3"
                    >
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-nb-light border border-nb-lighter">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-nb-primary to-nb-secondary text-white font-black text-sm flex items-center justify-center shadow-sm shrink-0">
                          B
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-nb-text-dark truncate">BGV Administrator</p>
                          <p className="text-[10.5px] text-nb-text-muted font-semibold truncate">bgv@netbounceplacement.com</p>
                          <span className="text-[9.5px] font-mono text-nb-text-light">HR Department Lead</span>
                        </div>
                      </div>

                      <div className="pt-1 border-t border-nb-lighter">
                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            onSignOut?.();
                          }}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-nb-danger hover:bg-nb-light transition-all cursor-pointer group"
                        >
                          <span className="flex items-center gap-2">
                            <LogOut className="w-4 h-4 text-nb-danger group-hover:text-nb-danger" />
                            <span>Sign Out</span>
                          </span>
                          <span className="text-[9.5px] font-mono text-nb-text-light">End Session</span>
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* 3. Main Content Stage */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {/* Executive Header Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-nb-text-dark">
                      Executive Dashboard
                    </h1>
                    <p className="text-sm font-medium text-nb-text-muted mt-1">
                      Overview of candidate background verification requests, SLA timelines, and employer confirmations.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-nb-light text-nb-primary border border-nb-secondary/20 shadow-xs">
                      <Sparkles className="w-3.5 h-3.5 text-nb-secondary" />
                      Live BGV Engine v1.0
                    </span>
                  </div>
                </div>

                {/* 5 PRD KPI Metric Cards (Synced live with Search & Real-time State) */}
                <BGVMetricCards
                  requests={searchFilteredRequests}
                  selectedStatus={selectedStatusFilter}
                  onSelectStatus={(st) => {
                    setSelectedStatusFilter(st);
                    setActiveTab('requests');
                  }}
                />

                {/* Middle Section: Full-Width Verification Volume Chart (Dynamic Real-Time Data) */}
                <div className="w-full">
                  <BGVVerificationVolumeChart requests={searchFilteredRequests} />
                </div>
              </motion.div>
            )}

            {activeTab === 'requests' && (
              <motion.div
                key="requests"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-nb-text-dark">
                      All Verification Requests
                    </h1>
                    <p className="text-sm font-medium text-nb-text-muted mt-1">
                      Manage and inspect all {requests.length} employment background checks with full lifecycle tracking.
                    </p>
                  </div>
                  <button
                    onClick={onOpenAddModal}
                    className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/25 active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Request</span>
                  </button>
                </div>

                <BGVRequestsTable
                  requests={requests}
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  selectedStatus={selectedStatusFilter}
                  onSelectStatus={setSelectedStatusFilter}
                  onViewDetails={onViewDetails}
                  onEditDraft={onEditDraft}
                  canEdit={canEdit}
                  onSendReminder={onSendReminder}
                  onOpenEmployerForm={onOpenEmployerForm}
                  onDownloadEmailPDF={onDownloadEmailPDF}
                  onDownloadResponsePDF={onDownloadResponsePDF}
                  onCopyLink={onCopyLink}
                  onCancelRequest={onCancelRequest}
                />
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <UserManagementView
                  users={users}
                  onAddUser={onAddUser}
                  onDeleteUser={onDeleteUser}
                />
              </motion.div>
            )}

            {activeTab === 'audit' && (
              <motion.div
                key="audit"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <AuditLogsView
                  requests={requests}
                  onSelectRequest={onViewDetails}
                  onDownloadEmailPDF={onDownloadEmailPDF}
                  onDownloadResponsePDF={onDownloadResponsePDF}
                />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <SettingsView
                  currentUserRole={currentUserRole}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* 4. Floating Bottom Premium Dock */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-[95vw]">
        <nav
          aria-label="Navigation Dock"
          className="relative flex items-center gap-1 sm:gap-2 p-1.5 rounded-2xl bg-white border border-nb-light shadow-nb-xl"
        >
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer select-none ${
                  isActive
                    ? 'bg-nb-gradient text-white shadow-nb-sm scale-102'
                    : 'text-nb-text-muted hover:text-nb-primary hover:bg-nb-light'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="font-semibold whitespace-nowrap">{item.short}</span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold leading-none ${
                      isActive
                        ? 'bg-white/20 text-white ring-1 ring-white/30'
                        : 'bg-nb-light text-nb-primary border border-nb-light/30'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="w-[1px] h-5 bg-nb-light mx-1 hidden sm:block shrink-0" />

          {/* Quick Add Request Pill in Dock */}
          <button
            onClick={onOpenAddModal}
            title="Create New Verification Request"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-nb-gradient text-white text-xs font-bold shadow-nb-sm hover:shadow-nb-md transition-all active:scale-95 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="font-semibold whitespace-nowrap">New Request</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
