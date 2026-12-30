import type { BGVRequest, UserItem } from '../types';
import { supabase } from '../lib/supabase';

const STORAGE_KEY = 'netbounce_bgv_requests';
const UNSUPPORTED_COLUMNS_KEY = 'nb_bgv_unsupported_columns';

// Columns that do not exist yet in the live Supabase table are detected
// automatically and skipped so sync never fails with HTTP 400.
const unsupportedColumns = new Set<string>();
try {
  const saved = localStorage.getItem(UNSUPPORTED_COLUMNS_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) parsed.forEach((c: string) => unsupportedColumns.add(c));
  }
} catch {}

let pendingWrites = 0;

function markUnsupportedColumns(cols: string[]) {
  cols.forEach((c) => unsupportedColumns.add(c));
  try {
    localStorage.setItem(UNSUPPORTED_COLUMNS_KEY, JSON.stringify([...unsupportedColumns]));
  } catch {}
}

function stripUnsupportedColumns<T extends Record<string, any>>(row: T): T {
  if (unsupportedColumns.size === 0) return row;
  const copy: any = { ...row };
  unsupportedColumns.forEach((c) => delete copy[c]);
  return copy;
}

function extractMissingColumns(message: string): string[] {
  const found = new Set<string>();
  const patterns = [
    /Could not find the '([^']+)' column/gi,
    /column "?([a-zA-Z_]+)"? of relation/gi,
    /column\s+"?(?:[a-zA-Z_]+\.)?([a-zA-Z_]+)"?\s+does not exist/gi,
  ];
  patterns.forEach((re) => {
    let m: RegExpExecArray | null;
    while ((m = re.exec(message)) !== null) {
      if (m[1]) found.add(m[1]);
    }
  });
  return [...found];
}

// Convert DB snake_case row to frontend BGVRequest
export function rowToRequest(row: any): BGVRequest {
  return {
    id: row.id,
    token: row.token,
    candidateName: row.candidate_name,
    positionOffered: row.position_offered,
    department: row.department,
    previousEmployer: row.previous_employer,
    previousEmail: row.previous_email,
    employeePhone: row.employee_phone,
    employmentStartDate: row.employment_start_date,
    employmentEndDate: row.employment_end_date,
    designation: row.designation,
    ctc: row.ctc || '',
    lastDrawnSalary: row.last_drawn_salary,
    reasonForLeaving: row.reason_for_leaving || '',
    customReasonForLeaving: row.custom_reason_for_leaving,
    noticePeriod: row.notice_period || 'Served',
    remarks: row.remarks,
    poshSection: row.posh_section || row.response_details?.poshSection,
    experienceLetterName: row.experience_letter_name,
    experienceLetterUrl: row.experience_letter_url,
    status: row.status,
    createdAt: row.created_at,
    sentAt: row.sent_at,
    openedAt: row.opened_at,
    respondedAt: row.responded_at,
    emailDetails: row.email_details,
    responseDetails: row.response_details,
  };
}

// Convert frontend BGVRequest to DB snake_case row
function requestToRow(req: BGVRequest) {
  return {
    id: req.id,
    token: req.token,
    candidate_name: req.candidateName,
    position_offered: req.positionOffered ?? null,
    department: req.department ?? null,
    previous_employer: req.previousEmployer ?? null,
    previous_email: req.previousEmail ?? null,
    employee_phone: req.employeePhone ?? null,
    employment_start_date: req.employmentStartDate ?? null,
    employment_end_date: req.employmentEndDate ?? null,
    designation: req.designation ?? null,
    ctc: req.ctc ?? '',
    last_drawn_salary: req.lastDrawnSalary ?? null,
    reason_for_leaving: req.reasonForLeaving ?? '',
    custom_reason_for_leaving: req.customReasonForLeaving ?? null,
    notice_period: req.noticePeriod ?? 'Served',
    remarks: req.remarks ?? null,
    posh_section: req.poshSection ?? null,
    experience_letter_name: req.experienceLetterName ?? null,
    experience_letter_url: req.experienceLetterUrl ?? null,
    status: req.status || 'Draft',
    created_at: req.createdAt ?? new Date().toISOString(),
    sent_at: req.sentAt ?? null,
    opened_at: req.openedAt ?? null,
    responded_at: req.respondedAt ?? null,
    email_details: req.emailDetails ?? null,
    response_details: req.responseDetails ?? null,
  };
}

export function getStoredRequests(): BGVRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to parse stored requests:', e);
  }
  return [];
}

export function setStoredRequests(requests: BGVRequest[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    window.dispatchEvent(new Event('bgv-requests-updated'));

    // 1. Sync with server local file fallback (only during local Vite dev)
    if (import.meta.env.DEV) {
      fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requests),
      }).catch(() => {});
    }

    // 2. Sync with Supabase PostgreSQL in background
    if (requests.length > 0) {
      pendingWrites++;
      (async () => {
        try {
          let rows: Record<string, any>[] = requests.map((r) =>
            stripUnsupportedColumns(requestToRow(r) as Record<string, any>)
          );
          for (let attempt = 0; attempt < 8; attempt++) {
            const res: any = await supabase
              .from('bgv_requests')
              .upsert(rows, { onConflict: 'id' });
            if (!res?.error) return;

            const missing = extractMissingColumns(res.error.message || '').filter(
              (c) => !unsupportedColumns.has(c)
            );
            if (missing.length === 0) {
              console.warn('Supabase sync note:', res.error.message);
              return;
            }
            markUnsupportedColumns(missing);
            rows = rows.map((r) => stripUnsupportedColumns(r));
          }
        } catch (e) {
          console.warn('Supabase sync failed:', e);
        } finally {
          pendingWrites = Math.max(0, pendingWrites - 1);
        }
      })();
    }
  } catch (e) {
    console.error('Failed to store requests:', e);
  }
}

// Fetch single request by token directly from Supabase
export async function fetchRequestByToken(token: string): Promise<BGVRequest | null> {
  if (!token) return null;
  try {
    const { data, error } = await supabase
      .from('bgv_requests')
      .select('*')
      .eq('token', token)
      .maybeSingle();

    if (!error && data) {
      return rowToRequest(data);
    }
  } catch (err) {
    console.warn('Error fetching request by token:', err);
  }
  return null;
}

// Mark request as Opened in Supabase
export async function markRequestAsOpened(token: string): Promise<BGVRequest | null> {
  if (!token) return null;
  try {
    const now = new Date();
    const formatted =
      now.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' ' +
      now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const { data, error } = await supabase
      .from('bgv_requests')
      .update({
        status: 'Opened',
        opened_at: formatted,
      })
      .eq('token', token)
      .eq('status', 'Sent')
      .select()
      .maybeSingle();

    if (!error && data) {
      const converted = rowToRequest(data);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((r: BGVRequest) => (r.id === converted.id ? converted : r));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            window.dispatchEvent(new Event('bgv-requests-updated'));
          }
        } catch {}
      }
      return converted;
    }
  } catch (err) {
    console.warn('Error marking request as opened:', err);
  }
  return null;
}

// Submit employer verification response to Supabase
export async function submitVerificationResponse(
  requestId: string,
  responseData: NonNullable<BGVRequest['responseDetails']>
): Promise<boolean> {
  try {
    const respondedAt = responseData.submittedAt || new Date().toISOString();
    const poshSection = (responseData as any).poshSection ?? null;
    let updatePayload: Record<string, any> = {
      status: 'Responded',
      responded_at: respondedAt,
      response_details: responseData,
    };
    if (poshSection && !unsupportedColumns.has('posh_section')) {
      updatePayload.posh_section = poshSection;
    }

    pendingWrites++;
    try {
      let saved = false;
      for (let attempt = 0; attempt < 6; attempt++) {
        updatePayload = stripUnsupportedColumns(updatePayload);
        const { error } = await supabase
          .from('bgv_requests')
          .update(updatePayload)
          .eq('id', requestId);
        if (!error) {
          saved = true;
          break;
        }
        const missing = extractMissingColumns(error.message || '').filter(
          (c) => !unsupportedColumns.has(c)
        );
        if (missing.length === 0) {
          console.error('Supabase response update error:', error.message);
          return false;
        }
        markUnsupportedColumns(missing);
      }
      if (!saved) return false;
    } finally {
      pendingWrites = Math.max(0, pendingWrites - 1);
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const updated = parsed.map((r: BGVRequest) =>
            r.id === requestId
              ? {
                  ...r,
                  status: 'Responded' as const,
                  respondedAt,
                  responseDetails: responseData,
                  poshSection: poshSection || r.poshSection,
                }
              : r
          );
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          window.dispatchEvent(new Event('bgv-requests-updated'));
        }
      } catch {}
    }
    return true;
  } catch (err) {
    console.error('Exception submitting verification response:', err);
    return false;
  }
}

// Fetch latest requests directly from Supabase and sync local storage
export async function syncFromSupabase(): Promise<BGVRequest[] | null> {
  // Don't overwrite local state while a write is still in flight
  if (pendingWrites > 0) return null;
  try {
    const { data, error } = await supabase
      .from('bgv_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      const localList = getStoredRequests();
      const localById = new Map(localList.map((r) => [r.id, r]));
      const converted = data.map(rowToRequest).map((req) => {
        const local = localById.get(req.id);
        if (!local || unsupportedColumns.size === 0) return req;
        const merged = { ...req };
        if (unsupportedColumns.has('employee_phone') && !merged.employeePhone) {
          merged.employeePhone = local.employeePhone;
        }
        if (unsupportedColumns.has('last_drawn_salary') && !merged.lastDrawnSalary) {
          merged.lastDrawnSalary = local.lastDrawnSalary;
        }
        if (unsupportedColumns.has('custom_reason_for_leaving') && !merged.customReasonForLeaving) {
          merged.customReasonForLeaving = local.customReasonForLeaving;
        }
        if (unsupportedColumns.has('remarks') && !merged.remarks) {
          merged.remarks = local.remarks;
        }
        if (unsupportedColumns.has('posh_section') && !merged.poshSection) {
          merged.poshSection = local.poshSection;
        }
        return merged;
      });
      const serialized = JSON.stringify(converted);
      const previous = localStorage.getItem(STORAGE_KEY);
      if (previous !== serialized) {
        localStorage.setItem(STORAGE_KEY, serialized);
        window.dispatchEvent(new Event('bgv-requests-updated'));
      }
      return converted;
    }
  } catch (err) {
    console.warn('Could not reach Supabase yet (check table creation):', err);
  }
  return null;
}

// Setup Supabase Realtime Listener for Live Updates
export function subscribeToSupabaseRealtime(
  onRequestUpdate?: (requests: BGVRequest[]) => void,
  onUserUpdate?: (users: UserItem[]) => void
) {
  // Requests channel
  const reqChannel = supabase
    .channel('public:bgv_requests')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'bgv_requests' },
      async () => {
        const updated = await syncFromSupabase();
        if (updated && onRequestUpdate) {
          onRequestUpdate(updated);
        }
      }
    )
    .subscribe();

  // HR Users channel
  const userChannel = supabase
    .channel('public:hr_users')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'hr_users' },
      async () => {
        const updatedUsers = await fetchUsersFromSupabase();
        if (updatedUsers && onUserUpdate) {
          onUserUpdate(updatedUsers);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(reqChannel);
    supabase.removeChannel(userChannel);
  };
}

// ---------------------------------------------------------
// HR USERS SYNC FUNCTIONS (Supabase 'hr_users' Table)
// ---------------------------------------------------------
export async function fetchUsersFromSupabase(): Promise<UserItem[] | null> {
  try {
    const { data, error } = await supabase
      .from('hr_users')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        avatar: u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
        createdAt: u.created_at ? new Date(u.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      }));
    }
  } catch (err) {
    console.warn('Error fetching users from Supabase:', err);
  }
  return null;
}

export async function saveUserToSupabase(user: UserItem): Promise<boolean> {
  try {
    const { error } = await supabase.from('hr_users').upsert({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
      created_at: user.createdAt,
    }, { onConflict: 'id' });
    return !error;
  } catch (err) {
    console.warn('Error saving user to Supabase:', err);
    return false;
  }
}

export async function deleteUserFromSupabase(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('hr_users').delete().eq('id', id);
    return !error;
  } catch (err) {
    console.warn('Error deleting user from Supabase:', err);
    return false;
  }
}

export async function deleteRequestFromSupabase(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('bgv_requests').delete().eq('id', id);
    if (error) {
      console.warn('Error deleting request from Supabase:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Exception deleting request from Supabase:', err);
    return false;
  }
}

export async function deleteStoredRequest(requestId: string): Promise<BGVRequest[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let updated: BGVRequest[] = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        updated = parsed.filter((r) => r.id !== requestId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event('bgv-requests-updated'));
      }
    }
    // Delete from Supabase PostgreSQL
    await deleteRequestFromSupabase(requestId);
    return updated;
  } catch (err) {
    console.error('Failed to delete stored request:', err);
    return [];
  }
}

// ---------------------------------------------------------
// STORAGE: Upload Experience Letter to 'experience-letters' bucket
// ---------------------------------------------------------
export async function uploadExperienceLetterToSupabase(file: File): Promise<string | null> {
  try {
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filePath = `letters/${Date.now()}_${cleanFileName}`;

    const { error: uploadError } = await supabase.storage
      .from('experience-letters')
      .upload(filePath, file, { cacheControl: '3600', upsert: true });

    if (uploadError) {
      console.warn('Supabase storage upload error:', uploadError.message);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('experience-letters')
      .getPublicUrl(filePath);

    return urlData?.publicUrl || null;
  } catch (err) {
    console.warn('File upload exception:', err);
    return null;
  }
}
