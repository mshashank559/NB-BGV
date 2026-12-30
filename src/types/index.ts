export type BGVStatus = 'Draft' | 'Sent' | 'Opened' | 'Responded' | 'Expired' | 'Cancelled';

export interface BehaviouralQuestion {
  id: string;
  category: 'Teamwork' | 'Work Ethics' | 'Communication Skills';
  question: string;
  active: boolean;
}

export interface BehaviouralRatings {
  q1PerformanceUnderPressure?: number | null;
  q2ProblemSolving?: number | null;
  q3TeamworkCommunication?: number | null;
  q4ReceivingFeedback?: number | null;
  q5OwnershipReliability?: number | null;
  comment?: string;
  averageScore?: number | null;
}

export interface POSHSection {
  hasPOSHConcern: boolean | null;
  poshDetails?: string;
  disciplinaryAction?: string;
  responsibleAction?: string;
  handledBy?: string;
  confidential: boolean;
}

export interface BGVRequest {
  id: string;
  token: string;
  candidateName: string;
  positionOffered: string;
  department: string;
  previousEmployer: string;
  previousEmail: string;
  employmentStartDate: string;
  employmentEndDate: string;
  designation: string;
  ctc: string;
  lastDrawnSalary?: string;           // New: Optional Last Drawn Salary
  reasonForLeaving: string;
  customReasonForLeaving?: string;   // New: Custom reason text when "Custom" selected
  noticePeriod: 'Served' | 'Not served';
  employeePhone?: string;            // New: Optional employee phone (not mandatory)
  remarks?: string;                  // New: Separate Remarks field
  poshSection?: POSHSection;         // New: POSH & Disciplinary (restricted/confidential)
  experienceLetterName?: string;
  experienceLetterUrl?: string;
  status: BGVStatus;
  createdAt: string;
  sentAt?: string;
  openedAt?: string;
  respondedAt?: string;
  emailDetails?: {
    to: string;
    cc: string[];
    subject: string;
    sentDate: string;
    personalNote?: string;           // Deprecated - NB Memorandum Note removed
    companyPolicy?: string;          // New: Company policy reference
    ccInitiator?: boolean;           // New: CC the person who initiates BGV
  };
  responseDetails?: {
    confirmed: boolean;
    rehireEligibility: 'Eligible' | 'Not eligible' | 'Not sure';
    remarks: string;
    verifierName: string;
    verifierDesignation: string;
    verifierEmail: string;
    verifierPhone?: string;          // Changed: Optional (was mandatory)
    submittedAt: string;
    behaviouralRatings?: BehaviouralRatings;
  };
}

export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: 'HR Admin' | 'HR Specialist' | 'Verifier Lead' | 'Compliance Officer';
  status: 'Active' | 'Inactive';
  avatar: string;
  createdAt: string;
  authorizedForPOSH?: boolean;       // New: Can view POSH section
}
