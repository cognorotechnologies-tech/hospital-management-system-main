import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { leadsApi } from '../api/leads.api';
import { activitiesApi } from '../api/activities.api';
import { ArrowLeft, Phone, Mail, Calendar, Edit, Trash2, Plus, CheckCircle2, Clock, FileText, Link2, Copy, TrendingUp } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import ActivityLogModal from '../components/ActivityLogModal';
import EditLeadModal from '../components/EditLeadModal';
import SelectSurveyModal from '../components/SelectSurveyModal';
import ShareableSurveyLinkDropdown from '../components/ShareableSurveyLinkDropdown';
import LeadScoreBreakdownModal from '../components/LeadScoreBreakdownModal';

import SurveyResponseList from '../components/SurveyResponseList';
import SurveyResponseDetailModal from '../components/SurveyResponseDetailModal';

export default function LeadDetail() {
    const { id } = useParams<{ id: string }>();
    const queryClient = useQueryClient();
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isSurveyModalOpen, setIsSurveyModalOpen] = useState(false);
    const [showSurveyLinkDropdown, setShowSurveyLinkDropdown] = useState(false);
    const [selectedResponseId, setSelectedResponseId] = useState<string | null>(null);
    const [showScoreModal, setShowScoreModal] = useState(false);

    const { data: scoreBreakdown } = useQuery({
        queryKey: ['lead-score-breakdown', id],
        queryFn: () => leadsApi.getScoreBreakdown(id!),
        enabled: !!id && showScoreModal,
    });

    const { data: lead, isLoading } = useQuery({
        queryKey: ['lead', id],
        queryFn: () => leadsApi.getById(id!),
        enabled: !!id,
    });

    const { data: activities = [], isLoading: activitiesLoading } = useQuery({
        queryKey: ['activities', id],
        queryFn: () => activitiesApi.getByLead(id!),
        enabled: !!id,
    });

    const deleteMutation = useMutation({
        mutationFn: leadsApi.delete,
        onSuccess: () => {
            toast.success('Lead deleted successfully');
            window.location.href = '/leads';
        },
        onError: () => {
            toast.error('Failed to delete lead');
        },
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!lead) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500">Lead not found</p>
                <Link to="/leads" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
                    ← Back to Leads
                </Link>
            </div>
        );
    }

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

    const getActivityIcon = (type: string) => {
        const icons: Record<string, any> = {
            call: Phone,
            email: Mail,
            meeting: Calendar,
            demo: Calendar,
            proposal: Mail,
            note: Edit,
        };
        const Icon = icons[type] || Edit;
        return <Icon className="h-4 w-4" />;
    };

    return (
        <div className="space-y-6">
            {/* Lead Score Breakdown Modal */}
            {showScoreModal && scoreBreakdown && (
                <LeadScoreBreakdownModal
                    breakdown={scoreBreakdown}
                    onClose={() => setShowScoreModal(false)}
                />
            )}

            {/* Premium Gradient Hero Header */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 shadow-2xl">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative z-10">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                            <Link to="/leads" className="text-white/80 hover:text-white transition-colors mt-1">
                                <ArrowLeft className="h-7 w-7" />
                            </Link>
                            <div className="flex-1">
                                <h1 className="text-3xl font-bold text-white mb-2">{lead.practice_name}</h1>
                                <div className="flex flex-wrap items-center gap-4 text-indigo-100">
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4" />
                                        {lead.contact_person}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Phone className="h-4 w-4" />
                                        {lead.email}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={() => setIsEditModalOpen(true)}
                                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white border border-white/30 px-4 py-2 rounded-lg inline-flex items-center gap-2 transition-all hover:scale-105"
                            >
                                <Edit className="h-4 w-4" />
                                Edit
                            </button>
                            <div className="relative">
                                <button
                                    onClick={() => setShowSurveyLinkDropdown(!showSurveyLinkDropdown)}
                                    className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white border border-white/30 px-4 py-2 rounded-lg inline-flex items-center gap-2 transition-all"
                                >
                                    <Link2 className="h-4 w-4" />
                                    Survey
                                </button>
                                {showSurveyLinkDropdown && (
                                    <ShareableSurveyLinkDropdown
                                        leadId={id!}
                                        onClose={() => setShowSurveyLinkDropdown(false)}
                                    />
                                )}
                            </div>
                            <button
                                onClick={() => setIsSurveyModalOpen(true)}
                                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white border border-white/30 px-4 py-2 rounded-lg inline-flex items-center gap-2 transition-all"
                            >
                                <FileText className="h-4 w-4" />
                                Conduct
                            </button>
                            <button
                                onClick={() => setIsActivityModalOpen(true)}
                                className="bg-white text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg font-semibold shadow-lg inline-flex items-center gap-2 transition-all hover:scale-105"
                            >
                                <Plus className="h-4 w-4" />
                                Activity
                            </button>
                            <button
                                onClick={() => {
                                    if (confirm('Are you sure you want to delete this lead?')) {
                                        deleteMutation.mutate(id!);
                                    }
                                }}
                                className="bg-red-500/20 hover:bg-red-500/30 backdrop-blur-sm text-white border border-red-300/30 p-2 rounded-lg transition-all"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Quick Stats Cards */}
                    <div className="grid grid-cols-4 gap-4 mt-6">
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <p className="text-indigo-100 text-sm font-medium mb-1">Stage</p>
                            <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full bg-gradient-to-r ${getStageColor(lead.stage)} text-white shadow-md`}>
                                {lead.stage}
                            </span>
                        </div>
                        <div
                            onClick={() => setShowScoreModal(true)}
                            className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30 cursor-pointer hover:bg-white/30 transition-all group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <TrendingUp className="h-4 w-4 text-white" />
                            </div>
                            <p className="text-indigo-100 text-sm font-medium mb-1">Lead Score</p>
                            <div className="flex items-baseline gap-2">
                                <p className="text-2xl font-bold text-white">{lead.lead_score}</p>
                                <span className="text-xs text-white/70 font-normal">Click for analysis</span>
                            </div>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <p className="text-indigo-100 text-sm font-medium mb-1">Practice Type</p>
                            <p className="text-lg font-semibold text-white capitalize">{lead.practice_type.replace('_', ' ')}</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <p className="text-indigo-100 text-sm font-medium mb-1">Activities</p>
                            <p className="text-2xl font-bold text-white">{activities.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Lead Details */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Lead Info Card */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Lead Information</h3>

                        <div className="space-y-3">
                            <div>
                                <span className="text-sm text-gray-500">Stage</span>
                                <div className="mt-1">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStageColor(lead.stage)}`}>
                                        {lead.stage}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <span className="text-sm text-gray-500">Lead Score</span>
                                <div className="mt-1 flex items-center gap-2">
                                    <span className="text-lg font-semibold text-gray-900">{lead.lead_score}</span>
                                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-primary-600 h-2 rounded-full"
                                            style={{ width: `${Math.min(lead.lead_score, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <span className="text-sm text-gray-500">Practice Type</span>
                                <p className="mt-1 text-sm text-gray-900 capitalize">{lead.practice_type.replace('_', ' ')}</p>
                            </div>

                            {lead.specialty && (
                                <div>
                                    <span className="text-sm text-gray-500">Specialty</span>
                                    <p className="mt-1 text-sm text-gray-900">{lead.specialty}</p>
                                </div>
                            )}

                            {lead.staff_size && (
                                <div>
                                    <span className="text-sm text-gray-500">Staff Size</span>
                                    <p className="mt-1 text-sm text-gray-900">{lead.staff_size} employees</p>
                                </div>
                            )}

                            {lead.current_software && (
                                <div>
                                    <span className="text-sm text-gray-500">Current Software</span>
                                    <p className="mt-1 text-sm text-gray-900">{lead.current_software}</p>
                                </div>
                            )}

                            <div>
                                <span className="text-sm text-gray-500">Budget Status</span>
                                <p className="mt-1 text-sm text-gray-900 capitalize">{lead.budget_status.replace('_', ' ')}</p>
                            </div>

                            {lead.timeline && (
                                <div>
                                    <span className="text-sm text-gray-500">Timeline</span>
                                    <p className="mt-1 text-sm text-gray-900">{lead.timeline}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contact Info Card */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Details</h3>

                        <div className="space-y-3">
                            <div>
                                <span className="text-sm text-gray-500">Phone</span>
                                <p className="mt-1 text-sm text-gray-900">{lead.phone}</p>
                            </div>

                            <div>
                                <span className="text-sm text-gray-500">Website</span>
                                <p className="mt-1 text-sm text-gray-900">
                                    {lead.website ? (
                                        <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                                            {lead.website}
                                        </a>
                                    ) : (
                                        <span className="text-gray-400">Not available</span>
                                    )}
                                </p>
                            </div>

                            <div>
                                <span className="text-sm text-gray-500">Email</span>
                                <p className="mt-1 text-sm text-gray-900">{lead.email}</p>
                            </div>

                            {lead.address && (
                                <div>
                                    <span className="text-sm text-gray-500">Address</span>
                                    <p className="mt-1 text-sm text-gray-900">
                                        {lead.address}
                                        {lead.city && `, ${lead.city}`}
                                        {lead.state && `, ${lead.state}`}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Notes Card */}
                    {lead.notes && (
                        <div className="card">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{lead.notes}</p>
                        </div>
                    )}
                </div>

                {/* Right Column - Activity Timeline */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Survey History Card */}
                    <div className="card">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Survey Response History</h3>
                            <button
                                onClick={() => setIsSurveyModalOpen(true)}
                                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                            >
                                + Conduct New Survey
                            </button>
                        </div>
                        <SurveyResponseList
                            leadId={id!}
                            onViewResponse={(responseId) => setSelectedResponseId(responseId)}
                        />
                    </div>

                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h3>

                        {activitiesLoading && (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                            </div>
                        )}

                        {!activitiesLoading && activities.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-gray-500 mb-4">No activities yet</p>
                                <button
                                    onClick={() => setIsActivityModalOpen(true)}
                                    className="btn btn-primary inline-flex items-center gap-2"
                                >
                                    <Plus className="h-5 w-5" />
                                    Log First Activity
                                </button>
                            </div>
                        )}

                        {!activitiesLoading && activities.length > 0 && (
                            <div className="flow-root">
                                <ul className="-mb-8">
                                    {activities.map((activity, idx) => (
                                        <li key={activity.id}>
                                            <div className="relative pb-8">
                                                {idx !== activities.length - 1 && (
                                                    <span
                                                        className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <div className="relative flex items-start space-x-3">
                                                    <div>
                                                        <div className="relative px-1">
                                                            <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600">
                                                                {getActivityIcon(activity.type)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div>
                                                            <div className="text-sm">
                                                                <span className="font-medium text-gray-900 capitalize">{activity.type}</span>
                                                                {' · '}
                                                                <span className="text-gray-500">
                                                                    {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                                                                </span>
                                                            </div>
                                                            <p className="mt-0.5 text-sm text-gray-500">{activity.user_name || 'You'}</p>
                                                        </div>
                                                        <div className="mt-2 text-sm text-gray-700">
                                                            <p className="font-medium">{activity.subject}</p>
                                                            {activity.description && (
                                                                <p className="mt-1 text-gray-600">{activity.description}</p>
                                                            )}
                                                            {activity.outcome && (
                                                                <div className="mt-2 flex items-center gap-2 text-xs">
                                                                    <CheckCircle2 className="h-4 w-4 text-success-600" />
                                                                    <span className="text-gray-600">Outcome: {activity.outcome}</span>
                                                                </div>
                                                            )}
                                                            {activity.duration_minutes && (
                                                                <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                                                                    <Clock className="h-4 w-4" />
                                                                    <span>{activity.duration_minutes} minutes</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Activity Log Modal */}
            {isActivityModalOpen && (
                <ActivityLogModal
                    leadId={id!}
                    leadName={lead.practice_name}
                    onClose={() => setIsActivityModalOpen(false)}
                    onSuccess={() => {
                        queryClient.invalidateQueries({ queryKey: ['activities', id] });
                        toast.success('Activity logged successfully');
                    }}
                />
            )}

            {/* Edit Lead Modal */}
            {isEditModalOpen && (
                <EditLeadModal
                    lead={lead}
                    onClose={() => setIsEditModalOpen(false)}
                />
            )}

            {/* Select Survey Modal */}
            {isSurveyModalOpen && (
                <SelectSurveyModal
                    leadId={id!}
                    onClose={() => setIsSurveyModalOpen(false)}
                />
            )}

            {/* Survey Detail Modal */}
            {selectedResponseId && (
                <SurveyResponseDetailModal
                    responseId={selectedResponseId}
                    onClose={() => setSelectedResponseId(null)}
                />
            )}
        </div>
    );
}
