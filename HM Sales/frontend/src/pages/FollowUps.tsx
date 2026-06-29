import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { followUpsApi } from '../api/followUps.api';
import { Plus, CheckCircle2, Clock, AlertCircle, Trash2, Phone, Mail, Users, ClipboardList } from 'lucide-react';
import { formatDistanceToNow, format, isPast, isToday } from 'date-fns';
import toast from 'react-hot-toast';
import CreateFollowUpModal from '../components/CreateFollowUpModal';
import CompleteFollowUpModal from '../components/CompleteFollowUpModal';
import { FollowUp } from '../types/followUp';

export default function FollowUps() {
    const queryClient = useQueryClient();
    const [showCompleted, setShowCompleted] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedFollowUp, setSelectedFollowUp] = useState<FollowUp | null>(null);

    const { data: followUps = [], isLoading } = useQuery({
        queryKey: ['follow-ups', showCompleted],
        queryFn: () => followUpsApi.getAll(showCompleted),
    });

    const deleteMutation = useMutation({
        mutationFn: followUpsApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
            toast.success('Follow-up deleted');
        },
        onError: () => {
            toast.error('Failed to delete follow-up');
        },
    });

    const getPriorityColor = (priority: string) => {
        const colors = {
            low: 'bg-gray-100 text-gray-800 border-gray-200',
            medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            high: 'bg-red-100 text-red-800 border-red-200',
        };
        return colors[priority as keyof typeof colors] || colors.medium;
    };

    const getTaskTypeIcon = (type: string) => {
        switch (type) {
            case 'call': return <Phone className="h-4 w-4" />;
            case 'email': return <Mail className="h-4 w-4" />;
            case 'meeting': return <Users className="h-4 w-4" />;
            default: return <ClipboardList className="h-4 w-4" />;
        }
    };

    const getStatusIcon = (dueDate: string, isCompleted: boolean) => {
        if (isCompleted) {
            return <CheckCircle2 className="h-5 w-5 text-success-600" />;
        }
        if (isPast(new Date(dueDate))) {
            return <AlertCircle className="h-5 w-5 text-danger-600" />;
        }
        if (isToday(new Date(dueDate))) {
            return <Clock className="h-5 w-5 text-warning-600" />;
        }
        return <Clock className="h-5 w-5 text-gray-400" />;
    };

    const pendingFollowUps = followUps.filter(f => !f.is_completed);
    const todayFollowUps = pendingFollowUps.filter(f => isToday(new Date(f.due_date)));
    const overdueFollowUps = pendingFollowUps.filter(f => isPast(new Date(f.due_date)) && !isToday(new Date(f.due_date)));
    const upcomingCount = pendingFollowUps.length - overdueFollowUps.length - todayFollowUps.length;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Follow-ups & Tasks</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage your upcoming tasks and reminders</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="btn btn-primary inline-flex items-center gap-2"
                >
                    <Plus className="h-5 w-5" />
                    New Follow-up
                </button>
            </div>

            {/* Stats (Unchanged) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card bg-red-50 border-red-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-red-600 font-medium">Overdue</p>
                            <p className="text-2xl font-bold text-red-900 mt-1">{overdueFollowUps.length}</p>
                        </div>
                        <div className="p-3 bg-red-100 rounded-full">
                            <AlertCircle className="h-6 w-6 text-red-600" />
                        </div>
                    </div>
                </div>

                <div className="card bg-yellow-50 border-yellow-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-yellow-600 font-medium">Due Today</p>
                            <p className="text-2xl font-bold text-yellow-900 mt-1">{todayFollowUps.length}</p>
                        </div>
                        <div className="p-3 bg-yellow-100 rounded-full">
                            <Clock className="h-6 w-6 text-yellow-600" />
                        </div>
                    </div>
                </div>

                <div className="card bg-blue-50 border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-blue-600 font-medium">Upcoming</p>
                            {upcomingCount}
                        </div>
                        <div className="p-3 bg-blue-100 rounded-full">
                            <Clock className="h-6 w-6 text-blue-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                        type="checkbox"
                        checked={showCompleted}
                        onChange={(e) => setShowCompleted(e.target.checked)}
                        className="rounded border-gray-300"
                    />
                    <span>Show completed</span>
                </label>
            </div>

            {/* Follow-ups List */}
            <div className="space-y-4">
                {followUps.map((followUp) => (
                    <div
                        key={followUp.id}
                        className={`group relative bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all duration-200 ${followUp.is_completed ? 'opacity-75 bg-gray-50' : 'hover:border-primary-200'
                            }`}
                    >
                        <div className="flex items-start gap-4">
                            {/* Status Icon Column */}
                            <div className="pt-1 flex-shrink-0">
                                {getStatusIcon(followUp.due_date, followUp.is_completed)}
                            </div>

                            {/* Main Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="space-y-1.5">
                                        {/* Badges Row */}
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${followUp.task_type === 'call' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                                    followUp.task_type === 'meeting' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                                                        followUp.task_type === 'email' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                                                            'bg-gray-100 text-gray-700 border border-gray-200'
                                                }`}>
                                                {getTaskTypeIcon(followUp.task_type)}
                                                {followUp.task_type}
                                            </span>

                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase border ${getPriorityColor(followUp.priority)}`}>
                                                {followUp.priority}
                                            </span>
                                        </div>

                                        {/* Title */}
                                        <h3 className={`text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors ${followUp.is_completed ? 'line-through text-gray-500' : ''
                                            }`}>
                                            {followUp.title}
                                        </h3>

                                        {/* Description */}
                                        {followUp.description && (
                                            <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
                                                {followUp.description}
                                            </p>
                                        )}

                                        {/* Meta Data Row */}
                                        <div className="flex items-center gap-6 pt-2 text-sm text-gray-500">
                                            <div className="flex items-center gap-2">
                                                <div className="p-1 rounded bg-gray-100 text-gray-600">
                                                    <Users className="h-3.5 w-3.5" />
                                                </div>
                                                <span className="font-medium text-gray-700">{followUp.lead_name || 'No lead assigned'}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className={`p-1 rounded ${isPast(new Date(followUp.due_date)) && !followUp.is_completed ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                                                    <Clock className="h-3.5 w-3.5" />
                                                </div>
                                                <span className={isPast(new Date(followUp.due_date)) && !followUp.is_completed ? 'text-red-600 font-medium' : ''}>
                                                    {format(new Date(followUp.due_date), 'MMM d, yyyy • h:mm a')}
                                                    <span className="text-gray-400 font-normal ml-1">({formatDistanceToNow(new Date(followUp.due_date), { addSuffix: true })})</span>
                                                </span>
                                            </div>
                                        </div>

                                        {/* Outcome Section */}
                                        {followUp.outcome && (
                                            <div className="mt-3 flex items-start gap-3 p-3 bg-green-50 border border-green-100 rounded-lg">
                                                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-semibold text-green-900">
                                                        Outcome: {followUp.outcome}
                                                    </p>
                                                    {followUp.outcome_notes && (
                                                        <p className="text-sm text-green-700 mt-1">
                                                            {followUp.outcome_notes}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col items-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {!followUp.is_completed && (
                                            <button
                                                onClick={() => setSelectedFollowUp(followUp)}
                                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg shadow-sm transition-colors whitespace-nowrap"
                                            >
                                                <CheckCircle2 className="h-4 w-4" />
                                                Mark Complete
                                            </button>
                                        )}
                                        <button
                                            onClick={() => {
                                                if (confirm('Are you sure you want to delete this follow-up?')) {
                                                    deleteMutation.mutate(followUp.id);
                                                }
                                            }}
                                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {followUps.length === 0 && (
                    <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <div className="bg-white p-4 rounded-full shadow-sm inline-block mb-4">
                            <ClipboardList className="h-8 w-8 text-primary-500" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">No tasks found</h3>
                        <p className="text-gray-500 mb-6 max-w-sm mx-auto">You're all caught up! Create a new follow-up task to stay on top of your leads.</p>
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="btn btn-primary inline-flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
                        >
                            <Plus className="h-5 w-5" />
                            Create Task
                        </button>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {isCreateModalOpen && (
                <CreateFollowUpModal onClose={() => setIsCreateModalOpen(false)} />
            )}

            {/* Complete Modal */}
            {selectedFollowUp && (
                <CompleteFollowUpModal
                    followUp={selectedFollowUp}
                    onClose={() => setSelectedFollowUp(null)}
                />
            )}
        </div>
    );
}
