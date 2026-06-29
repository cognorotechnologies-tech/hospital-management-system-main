import { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { followUpsApi } from '../api/followUps.api';
import { leadsApi } from '../api/leads.api';
import { X, Phone, Mail, Users, ClipboardList, Zap, Calendar, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface CreateFollowUpModalProps {
    onClose: () => void;
    preselectedLeadId?: string;
}

import { FollowUpTaskType, FollowUpPriority } from '../types/followUp';

export default function CreateFollowUpModal({ onClose, preselectedLeadId }: CreateFollowUpModalProps) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        lead_id: preselectedLeadId || '',
        title: '',
        description: '',
        due_date: new Date().toISOString().slice(0, 16), // Default to now
        priority: 'medium' as FollowUpPriority,
        task_type: 'todo' as FollowUpTaskType,
    });

    const { data: leads = [] } = useQuery({
        queryKey: ['leads'],
        queryFn: () => leadsApi.getAll(),
    });

    const createMutation = useMutation({
        mutationFn: followUpsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
            toast.success('Follow-up created successfully');
            onClose();
        },
        onError: () => {
            toast.error('Failed to create follow-up');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.lead_id) {
            toast.error('Please select a lead');
            return;
        }
        createMutation.mutate(formData);
    };

    const applyTemplate = (template: { title: string; type: FollowUpTaskType; priority: FollowUpPriority; desc?: string }) => {
        setFormData(prev => ({
            ...prev,
            title: template.title,
            task_type: template.type,
            priority: template.priority,
            description: template.desc || prev.description
        }));
        toast.success(`Applied template: ${template.title}`);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">Create Follow-up</h2>
                        <p className="text-sm text-gray-500">Schedule a new task or activity</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8">

                    {/* Quick Templates */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                            <Zap className="h-4 w-4 text-amber-500" />
                            <span>Quick Templates</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <button
                                type="button"
                                onClick={() => applyTemplate({ title: 'Intro Call', type: 'call', priority: 'high', desc: 'Initial discovery call to understand requirements.' })}
                                className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all text-center group"
                            >
                                <div className="p-2 bg-blue-100 text-blue-600 rounded-full group-hover:bg-blue-200 transition-colors">
                                    <Phone className="h-4 w-4" />
                                </div>
                                <span className="text-xs font-medium text-gray-700">Intro Call</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => applyTemplate({ title: 'Send Proposal', type: 'email', priority: 'medium', desc: 'Prepare and send the standard proposal package.' })}
                                className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all text-center group"
                            >
                                <div className="p-2 bg-green-100 text-green-600 rounded-full group-hover:bg-green-200 transition-colors">
                                    <Mail className="h-4 w-4" />
                                </div>
                                <span className="text-xs font-medium text-gray-700">Send Proposal</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => applyTemplate({ title: 'Product Demo', type: 'meeting', priority: 'high', desc: 'Walkthrough of the platform features.' })}
                                className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all text-center group"
                            >
                                <div className="p-2 bg-purple-100 text-purple-600 rounded-full group-hover:bg-purple-200 transition-colors">
                                    <Users className="h-4 w-4" />
                                </div>
                                <span className="text-xs font-medium text-gray-700">Product Demo</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => applyTemplate({ title: 'Follow Up', type: 'todo', priority: 'medium', desc: 'General check-in.' })}
                                className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all text-center group"
                            >
                                <div className="p-2 bg-gray-100 text-gray-600 rounded-full group-hover:bg-gray-200 transition-colors">
                                    <ClipboardList className="h-4 w-4" />
                                </div>
                                <span className="text-xs font-medium text-gray-700">General Task</span>
                            </button>
                        </div>
                    </div>

                    <form id="create-followup-form" onSubmit={handleSubmit} className="space-y-6">
                        {/* Task Type Selector */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Task Type</label>
                            <div className="flex p-1 bg-gray-100 rounded-lg">
                                {[
                                    { id: 'todo', label: 'To-Do', icon: ClipboardList },
                                    { id: 'call', label: 'Call', icon: Phone },
                                    { id: 'email', label: 'Email', icon: Mail },
                                    { id: 'meeting', label: 'Meeting', icon: Users },
                                ].map((type) => (
                                    <button
                                        key={type.id}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, task_type: type.id as FollowUpTaskType })}
                                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${formData.task_type === type.id
                                            ? 'bg-white text-gray-900 shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        <type.icon className="h-4 w-4" />
                                        {type.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Validated Inputs Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Assign to Lead <span className="text-red-500">*</span></label>
                                <select
                                    value={formData.lead_id}
                                    onChange={(e) => setFormData({ ...formData, lead_id: e.target.value })}
                                    className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all bg-white"
                                    required
                                >
                                    <option value="">Select a lead...</option>
                                    {leads.map((lead) => (
                                        <option key={lead.id} value={lead.id}>
                                            {lead.practice_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                                <div className="flex gap-3">
                                    {[
                                        { id: 'low', label: 'Low', color: 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200' },
                                        { id: 'medium', label: 'Medium', color: 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100' },
                                        { id: 'high', label: 'High', color: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' },
                                    ].map((p) => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, priority: p.id as FollowUpPriority })}
                                            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium border transition-all ${formData.priority === p.id
                                                ? 'ring-2 ring-primary-500 border-transparent shadow-sm'
                                                : 'border-transparent ' + p.color.replace('bg-', 'bg-opacity-50 ')
                                                } ${p.color}`}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Task Title <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                                placeholder="What needs to be done?"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date & Time <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <input
                                        type="datetime-local"
                                        value={formData.due_date}
                                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                        className="w-full px-4 py-2.5 pl-10 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                                        required
                                    />
                                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all min-h-[100px] resize-none"
                                placeholder="Add any extra details, notes, or agenda items here..."
                            />
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Fields marked with * are required
                    </span>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            form="create-followup-form"
                            disabled={createMutation.isPending}
                            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {createMutation.isPending ? 'Creating...' : 'Create Follow-up'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
