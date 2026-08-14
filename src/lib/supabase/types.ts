export type UserRole = 'admin' | 'manager' | 'coordinator' | 'care_worker' | 'client' | 'family'

export interface StaffProfile {
  id: string
  user_id: string
  employee_id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  role: 'care_worker' | 'senior_care_worker' | 'team_leader' | 'coordinator' | 'manager'
  status: 'active' | 'inactive' | 'on_leave' | 'suspended'
  hire_date: string
  employment_type: 'full_time' | 'part_time' | 'bank' | 'agency'
  hourly_rate?: number
  bank_account?: string
  sort_code?: string
  nino?: string
  address_line1: string
  address_line2?: string
  city: string
  postcode: string
  emergency_contact_name: string
  emergency_contact_phone: string
  emergency_contact_relationship: string
  created_at: string
  updated_at: string
}

export interface StaffCompliance {
  id: string
  staff_id: string
  document_type: 'dbs' | 'right_to_work' | 'care_certificate' | 'medication_training' | 'moving_handling' | 'safeguarding_adults' | 'safeguarding_children' | 'infection_control' | 'fire_safety' | 'first_aid' | 'food_hygiene' | 'equality_diversity' | 'mental_capacity' | 'dols' | 'epilepsy_awareness' | 'dementia_awareness' | 'end_of_life' | 'other'
  document_name: string
  document_number?: string
  issue_date: string
  expiry_date: string
  issuing_body?: string
  status: 'valid' | 'expiring_soon' | 'expired' | 'missing'
  file_url?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface ClientProfile {
  id: string
  client_reference: string
  first_name: string
  last_name: string
  date_of_birth: string
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say'
  nhs_number?: string
  gp_practice?: string
  gp_phone?: string
  address_line1: string
  address_line2?: string
  city: string
  postcode: string
  phone: string
  email?: string
  emergency_contact_name: string
  emergency_contact_phone: string
  emergency_contact_relationship: string
  next_of_kin_name?: string
  next_of_kin_phone?: string
  next_of_kin_relationship?: string
  care_package_type: 'domiciliary' | 'supported_living' | 'live_in' | 'respite'
  funding_type: 'local_authority' | 'nhs_continuing_healthcare' | 'self_funded' | 'personal_budget' | 'mixed'
  local_authority?: string
  social_worker_name?: string
  social_worker_phone?: string
  social_worker_email?: string
  key_worker_id?: string
  status: 'active' | 'inactive' | 'discharged' | 'on_hold' | 'deceased'
  admission_date: string
  discharge_date?: string
  care_plan_version: number
  last_care_plan_review: string
  next_care_plan_review: string
  risk_level: 'low' | 'medium' | 'high'
  allergies?: string
  medical_conditions?: string
  medications?: string
  mobility_needs?: string
  communication_needs?: string
  dietary_requirements?: string
  cultural_religious_needs?: string
  preferences?: string
  created_at: string
  updated_at: string
}

export interface CarePlan {
  id: string
  client_id: string
  version: number
  status: 'draft' | 'active' | 'archived' | 'under_review'
  effective_from: string
  effective_to?: string
  created_by: string
  approved_by?: string
  approved_at?: string
  needs_assessment: string
  outcomes_goals: string
  interventions: string
  risk_assessments: string
  review_notes?: string
  created_at: string
  updated_at: string
}

export interface Visit {
  id: string
  client_id: string
  staff_id: string
  scheduled_start: string
  scheduled_end: string
  actual_start?: string
  actual_end?: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'missed' | 'cancelled' | 'late'
  visit_type: 'personal_care' | 'medication' | 'companionship' | 'domestic' | 'shopping' | 'appointment_escort' | 'wound_care' | 'catheter_care' | 'peg_feed' | 'other'
  notes?: string
  tasks_completed?: string[]
  incidents?: string
  mileage?: number
  travel_time_minutes?: number
  gps_verified?: boolean
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  entity_type: 'staff' | 'client' | 'organization' | 'policy'
  entity_id: string
  category: 'contract' | 'policy' | 'care_plan' | 'risk_assessment' | 'incident_report' | 'training_certificate' | 'insurance' | 'cqc' | 'hr' | 'finance' | 'other'
  title: string
  description?: string
  file_url: string
  file_name: string
  file_size: number
  mime_type: string
  tags: string[]
  version: number
  is_current: boolean
  uploaded_by: string
  approved_by?: string
  approved_at?: string
  review_date?: string
  expiry_date?: string
  status: 'draft' | 'active' | 'archived' | 'under_review' | 'expired'
  access_level: 'public' | 'staff' | 'management' | 'admin' | 'restricted'
  created_at: string
  updated_at: string
}

export interface Policy {
  id: string
  title: string
  code: string
  category: 'clinical' | 'hr' | 'health_safety' | 'safeguarding' | 'medication' | 'infection_control' | 'complaints' | 'whistleblowing' | 'data_protection' | 'equality' | 'mental_capacity' | 'other'
  version: number
  status: 'draft' | 'active' | 'archived' | 'under_review'
  effective_date: string
  review_date: string
  next_review_date: string
  owner_id: string
  approved_by?: string
  approved_at?: string
  summary: string
  content: string
  related_regulations: string[]
  cqc_regulation?: string
  created_at: string
  updated_at: string
}

export interface Incident {
  id: string
  reference: string
  client_id?: string
  staff_id?: string
  incident_type: 'fall' | 'medication_error' | 'safeguarding' | 'complaint' | 'accident' | 'near_miss' | 'infection' | 'pressure_ulcer' | 'behaviour' | 'equipment' | 'fire' | 'security' | 'other'
  severity: 'low' | 'medium' | 'high' | 'critical'
  status: 'reported' | 'under_investigation' | 'resolved' | 'closed' | 'escalated'
  occurred_at: string
  reported_at: string
  reported_by: string
  location: string
  description: string
  immediate_action_taken: string
  root_cause?: string
  corrective_action?: string
  preventive_action?: string
  cqc_notifiable: boolean
  cqc_notified_at?: string
  local_authority_notified: boolean
  assigned_to?: string
  closed_at?: string
  closed_by?: string
  created_at: string
  updated_at: string
}

export interface AuditChecklist {
  id: string
  category: 'staff_files' | 'client_files' | 'care_plans' | 'medication' | 'infection_control' | 'health_safety' | 'safeguarding' | 'training' | 'policies' | 'governance' | 'premises' | 'equipment'
  item: string
  cqc_regulation: string
  kloe: 'safe' | 'effective' | 'caring' | 'responsive' | 'well_led'
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually' | 'ad_hoc'
  responsible_role: string
  evidence_required: string
  is_mandatory: boolean
  created_at: string
  updated_at: string
}

export interface AuditRecord {
  id: string
  checklist_id: string
  entity_type: 'staff' | 'client' | 'organization' | 'premises'
  entity_id: string
  status: 'compliant' | 'non_compliant' | 'partial' | 'not_applicable' | 'not_checked'
  checked_by: string
  checked_at: string
  evidence_urls: string[]
  notes?: string
  corrective_action?: string
  due_date?: string
  created_at: string
  updated_at: string
}

export interface TrainingMatrix {
  id: string
  staff_id: string
  training_name: string
  training_category: string
  provider?: string
  completed_at?: string
  expiry_date?: string
  status: 'completed' | 'in_progress' | 'overdue' | 'not_started' | 'expired'
  certificate_url?: string
  cpd_hours?: number
  created_at: string
  updated_at: string
}

export interface KpiMetric {
  id: string
  date: string
  metric_name: string
  metric_category: 'staffing' | 'quality' | 'compliance' | 'financial' | 'operational'
  value: number
  target?: number
  unit: 'count' | 'percentage' | 'hours' | 'days' | 'currency' | 'rating'
  created_at: string
}