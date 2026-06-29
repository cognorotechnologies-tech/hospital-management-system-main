import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { leadsApi } from '../api/leads.api';
import { X } from 'lucide-react';
import { Lead, PracticeType, BudgetStatus } from '../types/lead';
import toast from 'react-hot-toast';

interface EditLeadModalProps {
    lead: Lead;
    onClose: () => void;
}

export default function EditLeadModal({ lead, onClose }: EditLeadModalProps) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        practice_name: lead.practice_name,
        contact_person: lead.contact_person,
        email: lead.email,
        phone: lead.phone,
        practice_type: lead.practice_type,
        stage: lead.stage,
        address: lead.address || '',
        city: lead.city || '',
        state: lead.state || '',
        specialty: lead.specialty || '',
        staff_size: lead.staff_size,
        current_software: lead.current_software || '',
        budget_status: lead.budget_status,
        timeline: lead.timeline || '',
        notes: lead.notes || '',
    });

    const updateMutation = useMutation({
        mutationFn: () => leadsApi.update(lead.id, formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
            queryClient.invalidateQueries({ queryKey: ['lead', lead.id] });
            toast.success('Lead updated successfully');
            onClose();
        },
        onError: () => {
            toast.error('Failed to update lead');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateMutation.mutate();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">Edit Lead</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Practice Information */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Practice Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="label">Practice Name *</label>
                                <input
                                    type="text"
                                    value={formData.practice_name}
                                    onChange={(e) => setFormData({ ...formData, practice_name: e.target.value })}
                                    className="input"
                                    required
                                />
                            </div>

                            <div>
                                <label className="label">Contact Person *</label>
                                <input
                                    type="text"
                                    value={formData.contact_person}
                                    onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                                    className="input"
                                    required
                                />
                            </div>

                            <div>
                                <label className="label">Practice Type *</label>
                                <select
                                    value={formData.practice_type}
                                    onChange={(e) => setFormData({ ...formData, practice_type: e.target.value as PracticeType })}
                                    className="input"
                                    required
                                >
                                    <option value="individual">Individual Practice</option>
                                    <option value="group_practice">Group Practice</option>
                                    <option value="small_clinic">Small Clinic</option>
                                    <option value="hospital">Hospital</option>
                                    <option value="network">Healthcare Network</option>
                                </select>
                            </div>

                            <div>
                                <label className="label">Stage</label>
                                <select
                                    value={formData.stage}
                                    onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                                    className="input"
                                >
                                    <option value="New Lead">New Lead</option>
                                    <option value="Qualified">Qualified</option>
                                    <option value="Demo Scheduled">Demo Scheduled</option>
                                    <option value="Proposal Sent">Proposal Sent</option>
                                    <option value="Negotiation">Negotiation</option>
                                    <option value="Closed Won">Closed Won</option>
                                </select>
                            </div>

                            <div>
                                <label className="label">Specialty</label>
                                <input
                                    type="text"
                                    value={formData.specialty}
                                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                                    className="input"
                                />
                            </div>

                            <div>
                                <label className="label">Staff Size</label>
                                <input
                                    type="number"
                                    value={formData.staff_size || ''}
                                    onChange={(e) => setFormData({ ...formData, staff_size: e.target.value ? parseInt(e.target.value) : undefined })}
                                    className="input"
                                    min="1"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="label">Email *</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="input"
                                    required
                                />
                            </div>

                            <div>
                                <label className="label">Phone *</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="input"
                                    required
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="label">Address</label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="input"
                                />
                            </div>

                            <div>
                                <label className="label">City</label>
                                <input
                                    type="text"
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    className="input"
                                />
                            </div>

                            <div>
                                <label className="label">State</label>
                                <input
                                    type="text"
                                    value={formData.state}
                                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                    className="input"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sales Information */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="label">Current Software</label>
                                <input
                                    type="text"
                                    value={formData.current_software}
                                    onChange={(e) => setFormData({ ...formData, current_software: e.target.value })}
                                    className="input"
                                />
                            </div>

                            <div>
                                <label className="label">Budget Status</label>
                                <select
                                    value={formData.budget_status}
                                    onChange={(e) => setFormData({ ...formData, budget_status: e.target.value as BudgetStatus })}
                                    className="input"
                                >
                                    <option value="unknown">Unknown</option>
                                    <option value="approved">Approved</option>
                                    <option value="pending">Pending Approval</option>
                                    <option value="no_budget">No Budget</option>
                                </select>
                            </div>

                            <div className="col-span-2">
                                <label className="label">Timeline</label>
                                <input
                                    type="text"
                                    value={formData.timeline}
                                    onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                                    className="input"
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="label">Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    className="input"
                                    rows={3}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                        <button type="button" onClick={onClose} className="btn btn-secondary">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={updateMutation.isPending}
                            className="btn btn-primary disabled:opacity-50"
                        >
                            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
