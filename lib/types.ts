export type Role = 'admin' | 'trainer' | 'client'

export type MembershipStatus = 'active' | 'expired' | 'frozen'

export type BookingStatus = 'confirmed' | 'cancelled'

export type ScheduleType = 'group' | 'personal'

export interface Profile {
  id: string
  role: Role
  full_name: string
  phone: string
  avatar_url: string
  created_at: string
}

export interface Trainer {
  id: string
  specialization: string
  bio: string
  experience_years: number
  profile?: Profile
}

export interface Plan {
  id: string
  name: string
  description: string
  duration_days: number
  price: number
  visits_limit: number
  is_active: boolean
}

export interface Membership {
  id: string
  client_id: string
  plan_id: string
  start_date: string
  end_date: string
  status: MembershipStatus
  visits_used: number
  plan?: Plan
}

export interface ScheduleEntry {
  id: string
  trainer_id: string
  title: string
  description: string
  starts_at: string
  ends_at: string
  capacity: number
  type: ScheduleType
  room: string
  trainer?: Trainer
}

export interface Booking {
  id: string
  client_id: string
  schedule_id: string
  status: BookingStatus
  created_at: string
  schedule?: ScheduleEntry
}

export interface Attendance {
  id: string
  client_id: string
  schedule_id: string
  attended: boolean
  date: string
}

export interface ProgressNote {
  id: string
  client_id: string
  trainer_id: string
  note: string
  created_at: string
  trainer?: Trainer
}

