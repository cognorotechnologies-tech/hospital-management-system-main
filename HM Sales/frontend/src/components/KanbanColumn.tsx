import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import LeadCard from './LeadCard';
import { Lead } from '../types/lead';
import { DollarSign, TrendingUp } from 'lucide-react';

interface KanbanColumnProps {
    stage: string;
    leads: Lead[];
}

export default function KanbanColumn({ stage, leads }: KanbanColumnProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: stage,
    });

    // Calculate total value
    const totalValue = leads.reduce((sum, lead) => sum + (lead.estimated_value || 0), 0);

    // Get stage color
    const getStageColor = (stageName: string) => {
        const colors: Record<string, { bg: string; text: string; border: string }> = {
            'New Lead': { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-300' },
            'Qualified': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-300' },
            'Demo Scheduled': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-300' },
            'Proposal Sent': { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-300' },
            'Negotiation': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-300' },
            'Closed Won': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-300' },
        };
        return colors[stageName] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-300' };
    };

    const colors = getStageColor(stage);

    return (
        <div className="flex flex-col h-full">
            {/* Column Header */}
            <div className={`${colors.bg} rounded-t-lg border ${colors.border} border-b-0 px-4 py-3`}>
                <div className="flex items-center justify-between mb-2">
                    <h3 className={`text-sm font-semibold ${colors.text}`}>
                        {stage}
                    </h3>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
                        {leads.length}
                    </span>
                </div>

                {/* Total Value */}
                {totalValue > 0 && (
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                        <DollarSign className="h-3 w-3" />
                        <span className="font-medium">${totalValue.toLocaleString()}</span>
                    </div>
                )}
            </div>

            {/* Droppable Area */}
            <div
                ref={setNodeRef}
                className={`flex-1 bg-gray-50 rounded-b-lg border border-gray-200 border-t-0 p-3 overflow-y-auto min-h-[200px] ${isOver ? 'bg-primary-50 border-primary-300' : ''
                    }`}
                style={{ maxHeight: 'calc(100vh - 280px)' }}
            >
                <SortableContext
                    items={leads.map(lead => lead.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {leads.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-32 text-gray-400">
                            <TrendingUp className="h-8 w-8 mb-2 opacity-50" />
                            <p className="text-sm">No leads in this stage</p>
                        </div>
                    ) : (
                        leads.map(lead => <LeadCard key={lead.id} lead={lead} />)
                    )}
                </SortableContext>
            </div>
        </div>
    );
}
