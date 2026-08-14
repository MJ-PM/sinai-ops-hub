import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  })
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getExpiryStatus(expiryDate: string): 'valid' | 'expiring_soon' | 'expired' {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate)
  expiry.setHours(0, 0, 0, 0)
  
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) return 'expired'
  if (diffDays <= 30) return 'expiring_soon'
  return 'valid'
}

export function getDaysUntilExpiry(expiryDate: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate)
  expiry.setHours(0, 0, 0, 0)
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export function calculateAge(dateOfBirth: string): number {
  const today = new Date()
  const birth = new Date(dateOfBirth)
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age
}

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  dbs: 'DBS Check',
  right_to_work: 'Right to Work',
  care_certificate: 'Care Certificate',
  medication_training: 'Medication Administration',
  moving_handling: 'Moving & Handling',
  safeguarding_adults: 'Safeguarding Adults',
  safeguarding_children: 'Safeguarding Children',
  infection_control: 'Infection Control',
  fire_safety: 'Fire Safety',
  first_aid: 'First Aid',
  food_hygiene: 'Food Hygiene',
  equality_diversity: 'Equality & Diversity',
  mental_capacity: 'Mental Capacity Act',
  dols: 'DoLS',
  epilepsy_awareness: 'Epilepsy Awareness',
  dementia_awareness: 'Dementia Awareness',
  end_of_life: 'End of Life Care',
  other: 'Other',
}

export const INCIDENT_TYPE_LABELS: Record<string, string> = {
  fall: 'Fall',
  medication_error: 'Medication Error',
  safeguarding: 'Safeguarding Concern',
  complaint: 'Complaint',
  accident: 'Accident',
  near_miss: 'Near Miss',
  infection: 'Infection Outbreak',
  pressure_ulcer: 'Pressure Ulcer',
  behaviour: 'Challenging Behaviour',
  equipment: 'Equipment Failure',
  fire: 'Fire Incident',
  security: 'Security Breach',
  other: 'Other',
}

export const VISIT_TYPE_LABELS: Record<string, string> = {
  personal_care: 'Personal Care',
  medication: 'Medication Support',
  companionship: 'Companionship',
  domestic: 'Domestic Support',
  shopping: 'Shopping Assistance',
  appointment_escort: 'Appointment Escort',
  wound_care: 'Wound Care',
  catheter_care: 'Catheter Care',
  peg_feed: 'PEG Feed',
  other: 'Other',
}

export const RISK_LEVEL_COLORS: Record<string, string> = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
}

export const STATUS_COLORS: Record<string, string> = {
  valid: 'bg-green-100 text-green-800',
  expiring_soon: 'bg-yellow-100 text-yellow-800',
  expired: 'bg-red-100 text-red-800',
  missing: 'bg-gray-100 text-gray-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  on_leave: 'bg-blue-100 text-blue-800',
  suspended: 'bg-red-100 text-red-800',
  scheduled: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  missed: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-800',
  late: 'bg-orange-100 text-orange-800',
  draft: 'bg-gray-100 text-gray-800',
  under_review: 'bg-yellow-100 text-yellow-800',
  archived: 'bg-gray-100 text-gray-800',
  reported: 'bg-blue-100 text-blue-800',
  under_investigation: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-100 text-gray-800',
  escalated: 'bg-red-100 text-red-800',
  compliant: 'bg-green-100 text-green-800',
  non_compliant: 'bg-red-100 text-red-800',
  partial: 'bg-yellow-100 text-yellow-800',
  not_applicable: 'bg-gray-100 text-gray-800',
  not_checked: 'bg-gray-100 text-gray-800',
}