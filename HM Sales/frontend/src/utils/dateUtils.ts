import { formatDistanceToNow, format, isPast, isToday, isTomorrow, parseISO } from 'date-fns';

/**
 * Format a date/time as relative time (e.g., "2 hours ago", "3 days ago")
 */
export const formatRelativeTime = (date: string | Date): string => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return formatDistanceToNow(dateObj, { addSuffix: true });
    } catch {
        return 'Invalid date';
    }
};

/**
 * Format a date as "MMM dd, yyyy" (e.g., "Jan 18, 2026")
 */
export const formatDate = (date: string | Date): string => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return format(dateObj, 'MMM dd, yyyy');
    } catch {
        return 'Invalid date';
    }
};

/**
 * Format a date/time as "MMM dd, yyyy h:mm a" (e.g., "Jan 18, 2026 3:30 PM")
 */
export const formatDateTime = (date: string | Date): string => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return format(dateObj, 'MMM dd, yyyy h:mm a');
    } catch {
        return 'Invalid date';
    }
};

/**
 * Format a date/time for display in tables (shorter format)
 */
export const formatShortDate = (date: string | Date): string => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return format(dateObj, 'MMM dd');
    } catch {
        return 'Invalid';
    }
};

/**
 * Check if a date is overdue (in the past and not today)
 */
export const isOverdue = (date: string | Date): boolean => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return isPast(dateObj) && !isToday(dateObj);
    } catch {
        return false;
    }
};

/**
 * Check if a date is due today
 */
export const isDueToday = (date: string | Date): boolean => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return isToday(dateObj);
    } catch {
        return false;
    }
};

/**
 * Check if a date is due tomorrow
 */
export const isDueTomorrow = (date: string | Date): boolean => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return isTomorrow(dateObj);
    } catch {
        return false;
    }
};

/**
 * Get the appropriate badge color for a due date
 * Returns Tailwind CSS color classes
 */
export const getDueBadgeColor = (date: string | Date): {
    bg: string;
    text: string;
    border: string;
} => {
    if (isOverdue(date)) {
        return {
            bg: 'bg-red-100',
            text: 'text-red-800',
            border: 'border-red-200'
        };
    }
    if (isDueToday(date)) {
        return {
            bg: 'bg-yellow-100',
            text: 'text-yellow-800',
            border: 'border-yellow-200'
        };
    }
    if (isDueTomorrow(date)) {
        return {
            bg: 'bg-orange-100',
            text: 'text-orange-800',
            border: 'border-orange-200'
        };
    }
    return {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200'
    };
};

/**
 * Get status text for a due date
 */
export const getDueStatus = (date: string | Date): string => {
    if (isOverdue(date)) return 'Overdue';
    if (isDueToday(date)) return 'Due Today';
    if (isDueTomorrow(date)) return 'Due Tomorrow';
    return 'Upcoming';
};

/**
 * Format time only (e.g., "3:30 PM")
 */
export const formatTime = (date: string | Date): string => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return format(dateObj, 'h:mm a');
    } catch {
        return 'Invalid time';
    }
};
