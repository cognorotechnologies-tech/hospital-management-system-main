import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { leadsApi } from '../api/leads.api';
import { Plus, Phone, Mail, Clock, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import CreateLeadModal from '../components/CreateLeadModal';
import ImportLeadsModal from '../components/ImportLeadsModal';
import LeadFilters, { FilterState } from '../components/LeadFilters';
import { formatRelativeTime } from '../utils/dateUtils';

export default function Leads() {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [filters, setFilters] = useState<FilterState>({
        search: '',
        stage: '',
        practiceType: '',
        assignedTo: '',
        dateFrom: '',
        dateTo: ''
    });
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

    // Fetch leads with current filters
    const { data: leads, isLoading, refetch } = useQuery({
        queryKey: ['leads', filters],
        queryFn: () => leadsApi.getAll(filters),
    });

    const getStageColor = (stage: string) => {
        const colors: Record<string, string> = {
            'New Lead': 'from-gray-400 to-gray-500',
            'Qualified': 'from-blue-500 to-blue-600',
            'Demo Scheduled': 'from-purple-500 to-purple-600',
            'Proposal Sent': 'from-yellow-500 to-orange-500',
            'Negotiation': 'from-orange-500 to-orange-600',
            'Closed Won': 'from-green-500 to-green-600',
        };
        return colors[stage] || 'from-gray-400 to-gray-500';
    };

    const getPracticeTypeLabel = (type: string) => {
        const labels: Record<string, string> = {
            individual: 'Individual',
            group_practice: 'Group Practice',
            small_clinic: 'Small Clinic',
            hospital: 'Hospital',
            network: 'Healthcare Network',
        };
        return labels[type] || type;
    };

    // Calculate stats
    const stats = useMemo(() => {
        if (!leads) return { total: 0, qualified: 0, won: 0, avgScore: 0 };

        const qualified = leads.filter(l => l.stage === 'Qualified' || l.stage === 'Demo Scheduled' || l.stage === 'Proposal Sent').length;
        const won = leads.filter(l => l.stage === 'Closed Won').length;
        const avgScore = leads.length > 0 ? Math.round(leads.reduce((sum, l) => sum + l.lead_score, 0) / leads.length) : 0;

        return {
            total: leads.length,
            qualified,
            won,
            avgScore
        };
    }, [leads]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Premium Header with Gradient */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-8 shadow-2xl">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-2">Leads Pipeline</h1>
                            <p className="text-indigo-100 text-lg">Manage and track your sales prospects</p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setIsImportModalOpen(true)}
                                className="bg-white/10 hover:bg-white/20 text-white px-4 py-3 rounded-xl font-semibold backdrop-blur-sm transition-all duration-200 inline-flex items-center gap-2"
                            >
                                <Upload className="h-5 w-5" />
                                Import CSV
                            </button>
                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="bg-white text-indigo-600 hover:bg-indigo-50 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center gap-2 hover:scale-105"
                            >
                                <Plus className="h-5 w-5" />
                                New Lead
                            </button>
                        </div>
                    </div>

                    {/* Stats Dashboard */}
                    <div className="grid grid-cols-4 gap-4 mt-6">
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <p className="text-indigo-100 text-sm font-medium mb-1">Total Leads</p>
                            <p className="text-3xl font-bold text-white">{stats.total}</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <p className="text-indigo-100 text-sm font-medium mb-1">Qualified</p>
                            <p className="text-3xl font-bold text-white">{stats.qualified}</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <p className="text-indigo-100 text-sm font-medium mb-1">Closed Won</p>
                            <p className="text-3xl font-bold text-white">{stats.won}</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <p className="text-indigo-100 text-sm font-medium mb-1">Avg Score</p>
                            <p className="text-3xl font-bold text-white">{stats.avgScore}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <LeadFilters currentFilters={filters} onFilterChange={setFilters} />

            {/* Result count and view toggle */}
            {leads && (
                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Showing <span className="font-semibold text-indigo-600">{leads.length}</span> lead{leads.length !== 1 ? 's' : ''}
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === 'grid'
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            Grid View
                        </button>
                        <button
                            onClick={() => setViewMode('table')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === 'table'
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            Table View
                        </button>
                    </div>
                </div>
            )}

            {/* Grid View */}
            {viewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {leads?.map((lead) => (
                        <Link
                            key={lead.id}
                            to={`/leads/${lead.id}`}
                            className="group"
                        >
                            <div className="card hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] border-2 border-slate-200 hover:border-indigo-300 bg-white">
                                {/* Card Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors mb-1">
                                            {lead.practice_name}
                                        </h3>
                                        <p className="text-sm text-gray-500">{getPracticeTypeLabel(lead.practice_type)}</p>
                                    </div>
                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full bg-gradient-to-r ${getStageColor(lead.stage)} text-white shadow-md`}>
                                        {lead.stage}
                                    </span>
                                </div>

                                {/* Contact Info */}
                                <div className="space-y-2 mb-4 pb-4 border-b border-gray-100">
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <Mail className="h-4 w-4 text-indigo-400" />
                                        {lead.contact_person}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <Phone className="h-4 w-4 text-indigo-400" />
                                        {lead.email}
                                    </div>
                                </div>

                                {/* Lead Score */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium text-gray-700">Lead Score</span>
                                        <span className="font-bold text-indigo-600">{lead.lead_score}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                                        <div
                                            className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2.5 rounded-full transition-all duration-500"
                                            style={{ width: `${Math.min(lead.lead_score, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                        <Clock className="h-3 w-3" />
                                        {formatRelativeTime(lead.created_at)}
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={(e) => { e.preventDefault(); /* Add call logic */ }}
                                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                            title="Call"
                                        >
                                            <Phone className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.preventDefault(); /* Add email logic */ }}
                                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                            title="Email"
                                        >
                                            <Mail className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Table View */}
            {viewMode === 'table' && (
                <div className="card p-0 overflow-hidden border-2 border-slate-200">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Practice
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Contact
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Stage
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Score
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Created
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {leads?.map((lead) => (
                                    <tr key={lead.id} className="hover:bg-indigo-50/50 transition-colors group">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Link to={`/leads/${lead.id}`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-900 group-hover:underline">
                                                {lead.practice_name}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{lead.contact_person}</div>
                                            <div className="text-sm text-gray-500">{lead.email}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm text-gray-700">{getPracticeTypeLabel(lead.practice_type)}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gradient-to-r ${getStageColor(lead.stage)} text-white shadow-sm`}>
                                                {lead.stage}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="text-sm font-bold text-indigo-600">{lead.lead_score}</div>
                                                <div className="w-20 bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full"
                                                        style={{ width: `${Math.min(lead.lead_score, 100)}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-1 text-sm text-gray-500">
                                                <Clock className="h-3 w-3" />
                                                {formatRelativeTime(lead.created_at)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <div className="flex items-center gap-2">
                                                <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Call">
                                                    <Phone className="h-4 w-4" />
                                                </button>
                                                <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Email">
                                                    <Mail className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {leads?.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-gray-500 text-lg">No leads found</p>
                                <p className="text-gray-400 text-sm mt-2">Try adjusting your filters or create a new lead</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {isImportModalOpen && (
                <ImportLeadsModal
                    onClose={() => setIsImportModalOpen(false)}
                    onSuccess={() => refetch()}
                />
            )}

            {isCreateModalOpen && (
                <CreateLeadModal onClose={() => setIsCreateModalOpen(false)} />
            )}
        </div>
    );
}
