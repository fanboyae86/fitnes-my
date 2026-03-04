import { format } from 'date-fns'
import { uk } from 'date-fns/locale'
import clsx, { type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes))
}

export function formatDate(date: string | Date): string {
  const value = typeof date === 'string' ? new Date(date) : date

  if (Number.isNaN(value.getTime())) {
    return ''
  }

  return format(value, 'd MMMM yyyy', { locale: uk })
}

export function formatPrice(price: number): string {
  const formatter = new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })

  return `${formatter.format(price)} грн`
}

export function daysLeft(endDate: string): number {
  const end = new Date(endDate)
  const now = new Date()

  if (Number.isNaN(end.getTime())) {
    return 0
  }

  const diffMs = end.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  return diffDays
}

export function getInitials(fullName: string): string {
  if (!fullName) return ''

  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return ''

  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase()
  }

  const first = parts[0].charAt(0)
  const last = parts[parts.length - 1].charAt(0)

  return `${first}${last}`.toUpperCase()
}

