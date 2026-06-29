import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, List } from 'lucide-react';
import apiClient from '../api/client';
import KanbanBoard from '../components/KanbanBoard';
import PipelineTable from '../components/PipelineTable';
import { Lead } from '../types/lead';

type ViewMode = 'kanban' | 'table';

export default function Pipeline() {
    const [viewMode, setViewMode] = useState<ViewMode>('kanban');

    const { data: groupedLeads, isLoading, refetch } = useQuery({
        queryKey: ['leads-grouped'],
        queryFn: async () => {
            const response = await apiClient.get<Record<string, Lead[]>>('/leads/grouped-by-stage');
            return response.data;
        },
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    // Calculate pipeline metrics
    const totalLeads = groupedLeads ? Object.values(groupedLeads).flat().length : 0;
    const totalValue = groupedLeads
        ? Object.values(groupedLeads)
            .flat()
            .reduce((sum, lead) => sum + (lead.estimated_value || 0), 0)
        : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Sales Pipeline</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {totalLeads} active leads · ${totalValue.toLocaleString()} pipeline value
                    </p>
                </div>

                {/* View Toggle */}
                <div className="inline-flex rounded-lg border border-gray-300 bg-white p-1">
                    <button
                        onClick={() => setViewMode('kanban')}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${viewMode === 'kanban'
                            ? 'bg-primary-600 text-white'
                            : 'text-gray-700 hover:text-gray-900'
                            }`}
                    >
                        <LayoutGrid className="h-4 w-4" />
                        Kanban
                    </button>
                    <button
                        onClick={() => setViewMode('table')}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${viewMode === 'table'
                            ? 'bg-primary-600 text-white'
                            : 'text-gray-700 hover:text-gray-900'
                            }`}
                    >
                        <List className="h-4 w-4" />
                        Table
                    </button>
                </div>
            </div>

            {/* View Content */}
            {viewMode === 'kanban' && groupedLeads ? (
                <KanbanBoard groupedLeads={groupedLeads} onLeadsChange={refetch} />
            ) : groupedLeads ? (
                <PipelineTable groupedLeads={groupedLeads} onLeadsChange={refetch} />
            ) : null}
        </div>
    );
}
