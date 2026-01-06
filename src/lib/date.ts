/**
 * Date Utilities
 * 
 * Standardized date handling for the Spoke.
 */

export function getCurrentISODate(): string {
    return new Date().toISOString().split('T')[0];
}

export function getFirstDayOfMonth(date: Date = new Date()): string {
    return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
}

export function getLastDayOfMonth(date: Date = new Date()): string {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split('T')[0];
}
