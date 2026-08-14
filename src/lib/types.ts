export type StaffRole =
  | "Registered Manager"
  | "Clinical Lead"
  | "Registered Nurse"
  | "Senior Care Assistant"
  | "Care Assistant"
  | "Coordinator";

export type EmploymentType = "full_time" | "part_time" | "bank";

export type TrainingCategory = "core" | "clinical";

export interface TrainingRecord {
  name: string;
  category: TrainingCategory;
  completedAt: string; // ISO
  expiresAt: string; // ISO
}

export interface StaffMember {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  role: StaffRole;
  email: string;
  phone: string;
  address: string;
  startDate: string;
  employmentType: EmploymentType;
  dbsExpiry: string;
  rightToWorkExpiry: string | null;
  nmcPin: string | null;
  nmcExpiry: string | null;
  assignedClientIds: string[];
  training: TrainingRecord[];
}

export type ServiceType =
  | "Domiciliary"
  | "Day & Night"
  | "Respite"
  | "Supported Living"
  | "Complex Care";

export type RiskLevel = "low" | "medium" | "high";

export interface CareClient {
  id: string;
  clientReference: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: "Female" | "Male";
  address: string;
  phone: string;
  gpPractice: string;
  serviceType: ServiceType;
  fundingType: string;
  localAuthority: string;
  conditions: string[];
  medications: string[];
  allergies: string;
  mobilityNeeds: string;
  careFlags: string[];
  riskLevel: RiskLevel;
  status: "active" | "on_hold";
  admissionDate: string;
  carePlanNextReview: string;
  riskAssessmentNextReview: string;
  assignedStaffIds: string[];
  notes?: string;
}

export interface PolicyDocument {
  id: string;
  title: string;
  category: string;
  version: string;
  owner: string;
  lastReview: string;
  nextReview: string;
}

export type ExpiryStatus = "valid" | "expiring" | "overdue";

export type ExpiryCategory =
  | "Staff documents"
  | "Training & competency"
  | "Client reviews"
  | "Policies";

export interface ExpiryItem {
  id: string;
  category: ExpiryCategory;
  subType: string;
  title: string;
  ownerId: string | null;
  ownerName: string;
  ownerType: "staff" | "client" | "organisation";
  expiresAt: string;
  daysLeft: number;
  status: ExpiryStatus;
  ref: string | null; // e.g. NMC pin / client ref for report detail
}

export interface StaffComplianceRow {
  staff: StaffMember;
  tracked: number;
  valid: number;
  expiring: number;
  overdue: number;
  score: number; // % not overdue
}

export interface DashboardStats {
  activeClients: number;
  activeStaff: number;
  totalTracked: number;
  overdueCount: number;
  expiringCount: number;
  validCount: number;
  overallCompliance: number;
  expiringByCategory: { category: ExpiryCategory; overdue: number; expiring: number; valid: number }[];
}
