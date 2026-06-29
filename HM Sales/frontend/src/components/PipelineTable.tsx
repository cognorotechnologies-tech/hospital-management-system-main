import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lead } from '../types/lead';
import { formatRelativeTime } from '../utils/dateUtils';
import { Phone, Mail, Clock, ChevronDown } from 'lucide-react';
import apiClient from '../api/client';
import toast from 'react-hot-toast';

interface PipelineTableProps {
    groupedLeads: Record<string, Lead[]>;
    onLeadsChange: () => void;
}

export default function PipelineTable({ groupedLeads, onLeadsChange }: PipelineTableProps) {
    const [expandedStages, setExpandedStages] = useState<Set<string>>(new Set(['New Lead', 'Qualified']));

    // Flatten grouped leads for table display
    const allLeads = Object.entries(groupedLeads)
        .flatMap(([stage, leads]) => leads.map(lead => ({ ...lead, stage })))
        .sort((a, b) => {
            const stageOrder = ['New Lead', 'Qualified', 'Demo Scheduled', 'Proposal Sent', 'Negotiation', 'Closed Won'];
            const stageIndexA = stageOrder.indexOf(a.stage);
            const stageIndexB = stageOrder.indexOf(b.stage);
            if (stageIndexA !== stageIndexB) return stageIndexA - stageIndexB;
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });

    const stages = ['New Lead', 'Qualified', 'Demo Scheduled', 'Proposal Sent', 'Negotiation', 'Closed Won'];

    const toggleStage = (stage: string) => {
        setExpandedStages(prev => {
            const newSet = new Set(prev);
            if (newSet.has(stage)) {
                newSet.delete(stage);
            } else {
                newSet.add(stage);
            }
            return newSet;
        });
    };

    const expandAll = () => setExpandedStages(new Set(stages));
    const collapseAll = () => setExpandedStages(new Set());

    const handleStageChange = async (leadId: string, newStage: string) => {
        try {
            await apiClient.patch(`/leads/${leadId}/stage`, { stage: newStage });
            toast.success(`Lead moved to ${newStage}`);
            onLeadsChange();
        } catch (error) {
            console.error('Failed to update stage:', error);
            toast.error('Failed to update lead stage');
        }
    };

    const getStageColor = (stage: string) => {
        const colors: Record<string, string> = {
            'New Lead': 'bg-gray-100 text-gray-800',
            'Qualified': 'bg-blue-100 text-blue-800',
            'Demo Scheduled': 'bg-purple-100 text-purple-800',
            'Proposal Sent': 'bg-yellow-100 text-yellow-800',
            'Negotiation': 'bg-orange-100 text-orange-800',
            'Closed Won': 'bg-green-100 text-green-800',
        };
        return colors[stage] || 'bg-gray-100 text-gray-800';
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 50) return 'text-yellow-600';
        return 'text-gray-400';
    };

    return (
        <div className="space-y-4">
            {/* Controls */}
            <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                    Showing {allLeads.length} leads across {stages.length} stages
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={expandAll}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                        Expand All
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                        onClick={collapseAll}
                        className="text-sm text-gray-600 hover:text-gray-700 font-medium"
                    >
                        Collapse All
                    </button>
                </div>
            </div>

            {/* Grouped Table by Stage */}
            <div className="space-y-6">
                {stages.map(stage => {
                    const stageLeads = groupedLeads[stage] || [];
                    const isExpanded = expandedStages.has(stage);
                    const totalValue = stageLeads.reduce((sum, lead) => sum + (lead.estimated_value || 0), 0);

                    return (
                        <div key={stage} className="card p-0 overflow-hidden">
                            {/* Stage Header */}
                            <button
                                onClick={() => toggleStage(stage)}
                                className="w-full px-6 py-4 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <ChevronDown
                                        className={`h-5 w-5 text-gray-500 transition-transform ${isExpanded ? 'transform rotate-0' : 'transform -rotate-90'
                                            }`}
                                    />
                                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStageColor(stage)}`}>
                                        {stage}
                                    </span>
                                    <span className="text-sm text-gray-600">
                                        {stageLeads.length} lead{stageLeads.length !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                {totalValue > 0 && (
                                    <span className="text-sm font-medium text-gray-700">
                                        ${totalValue.toLocaleString()}
                                    </span>
                                )}
                            </button>

                            {/* Stage Leads Table */}
                            {isExpanded && stageLeads.length > 0 && (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Practice
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Contact
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Score
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Value
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Created
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Move To
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {stageLeads.map(lead => (
                                                <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <Link
                                                            to={`/leads/${lead.id}`}
                                                            className="text-sm font-medium text-primary-600 hover:text-primary-900"
                                                        >
                                                            {lead.practice_name}
                                                        </Link>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">{lead.contact_person}</div>
                                                        <div className="text-sm text-gray-500">{lead.email}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-lg font-bold ${getScoreColor(lead.lead_score)}`}>
                                                                {lead.lead_score}
                                                            </span>
                                                            <div className="w-16 bg-gray-200 rounded-full h-2">
                                                                <div
                                                                    className="bg-primary-600 h-2 rounded-full"
                                                                    style={{ width: `${Math.min(lead.lead_score, 100)}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {lead.estimated_value ? `$${lead.estimated_value.toLocaleString()}` : '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-1 text-sm text-gray-500">
                                                            <Clock className="h-3 w-3" />
                                                            {formatRelativeTime(lead.created_at)}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <select
                                                            value={lead.stage}
                                                            onChange={(e) => handleStageChange(lead.id, e.target.value)}
                                                            className="text-sm border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                                        >
                                                            {stages.map(s => (
                                                                <option key={s} value={s}>
                                                                    {s}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                                                                title="Call"
                                                            >
                                                                <Phone className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                                                                title="Email"
                                                            >
                                                                <Mail className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Empty State */}
                            {isExpanded && stageLeads.length === 0 && (
                                <div className="px-6 py-8 text-center text-sm text-gray-500">
                                    No leads in this stage
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
