import { getDueBadgeColor, getDueStatus, formatRelativeTime } from '../utils/dateUtils';

interface DueBadgeProps {
    dueDate: string | Date;
    showRelative?: boolean;
}

export default function DueBadge({ dueDate, showRelative = false }: DueBadgeProps) {
    const colors = getDueBadgeColor(dueDate);
    const status = getDueStatus(dueDate);

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
            {status}
            {showRelative && (
                <span className="ml-1 opacity-75">
                    ({formatRelativeTime(dueDate)})
                </span>
            )}
        </span>
    );
}
