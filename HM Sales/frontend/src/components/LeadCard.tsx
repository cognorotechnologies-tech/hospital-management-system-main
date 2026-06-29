import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Phone, Mail, DollarSign } from 'lucide-react';
import { Lead } from '../types/lead';
import { formatRelativeTime } from '../utils/dateUtils';

interface LeadCardProps {
    lead: Lead;
}

export default function LeadCard({ lead }: LeadCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: lead.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    // Get score color
    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 50) return 'text-yellow-600';
        return 'text-gray-400';
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`bg-white rounded-lg border border-gray-200 p-4 mb-3 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing ${isDragging ? 'ring-2 ring-primary-500' : ''
                }`}
            {...attributes}
            {...listeners}
        >
            {/* Drag Handle */}
            <div className="flex items-start gap-2">
                <GripVertical className="h-4 w-4 text-gray-400 flex-shrink-0 mt-1" />

                <div className="flex-1 min-w-0">
                    {/* Practice Name */}
                    <h4 className="text-sm font-semibold text-gray-900 truncate">
                        {lead.practice_name}
                    </h4>

                    {/* Contact Info */}
                    <p className="text-xs text-gray-600 truncate mt-1">
                        {lead.contact_person}
                    </p>

                    {/* Lead Score */}
                    <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-1">
                            <span className="text-xs text-gray-500">Score:</span>
                            <span className={`text-sm font-bold ${getScoreColor(lead.lead_score)}`}>
                                {lead.lead_score}
                            </span>
                        </div>

                        {/* Deal Value (if available) */}
                        {lead.estimated_value && (
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                                <DollarSign className="h-3 w-3" />
                                <span>{lead.estimated_value.toLocaleString()}</span>
                            </div>
                        )}
                    </div>

                    {/* Last Activity */}
                    <div className="text-xs text-gray-500 mt-2">
                        Created {formatRelativeTime(lead.created_at)}
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                // Handle call action
                            }}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                            title="Call"
                        >
                            <Phone className="h-3.5 w-3.5" />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                // Handle email action
                            }}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                            title="Email"
                        >
                            <Mail className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
