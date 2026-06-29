import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { leadsApi } from '../api/leads.api';
import { X, Building2, User, Mail, Phone, MapPin, DollarSign, Calendar, Check } from 'lucide-react';
import { CreateLeadDto, PracticeType, BudgetStatus } from '../types/lead';
import toast from 'react-hot-toast';

interface CreateLeadModalProps {
    onClose: () => void;
}

export default function CreateLeadModal({ onClose }: CreateLeadModalProps) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState<CreateLeadDto>({
        practice_name: '',
        contact_person: '',
        email: '',
        phone: '',
        practice_type: 'individual' as PracticeType,
        address: '',
        city: '',
        state: '',
        specialty: '',
        staff_size: undefined,
        current_software: '',
        budget_status: 'unknown' as BudgetStatus,
        timeline: '',
        notes: '',
    });

    const createMutation = useMutation({
        mutationFn: leadsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
            toast.success('Lead created successfully');
            onClose();
        },
        onError: () => {
            toast.error('Failed to create lead');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Validation
        if (!formData.practice_name || !formData.practice_type) {
            toast.error('Please fill in required practice information');
            return;
        }
        if (!formData.contact_person || !formData.email || !formData.phone) {
            toast.error('Please fill in required contact details');
            return;
        }
        createMutation.mutate(formData);
    };

    return (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col transform transition-all animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex-none px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-xl z-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <Building2 className="h-5 w-5 text-primary-600" />
                            Create New Lead
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">Add a new potential client to the pipeline</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Scrollable Form Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <form id="create-lead-form" onSubmit={handleSubmit} className="space-y-8">

                        {/* Section 1: Practice Information */}
                        <section className="space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                    <Building2 className="h-4 w-4" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Practice Information</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Practice Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        value={formData.practice_name}
                                        onChange={(e) => setFormData({ ...formData, practice_name: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all hover:border-gray-300"
                                        placeholder="e.g. City Medical Center"
                                        autoFocus
                                    />
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-3">Practice Type <span className="text-red-500">*</span></label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        {[
                                            { id: 'individual', label: 'Individual', desc: 'Single Provider' },
                                            { id: 'group_practice', label: 'Group', desc: 'Multiple Providers' },
                                            { id: 'small_clinic', label: 'Clinic', desc: '< 10 Staff' },
                                            { id: 'hospital', label: 'Hospital', desc: 'Large Facility' },
                                        ].map((type) => (
                                            <button
                                                key={type.id}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, practice_type: type.id as PracticeType })}
                                                className={`p-3 rounded-lg border text-left transition-all relative overflow-hidden group ${formData.practice_type === type.id
                                                    ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                    }`}
                                            >
                                                <div className={`font-medium ${formData.practice_type === type.id ? 'text-primary-700' : 'text-gray-900'}`}>
                                                    {type.label}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1">{type.desc}</div>
                                                {formData.practice_type === type.id && (
                                                    <div className="absolute top-2 right-2 text-primary-600">
                                                        <Check className="h-4 w-4" />
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Specialty</label>
                                    <input
                                        type="text"
                                        value={formData.specialty}
                                        onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                        placeholder="e.g. Cardiology"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Staff Size</label>
                                    <input
                                        type="number"
                                        value={formData.staff_size || ''}
                                        onChange={(e) => setFormData({ ...formData, staff_size: e.target.value ? parseInt(e.target.value) : undefined })}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                        placeholder="e.g. 25"
                                        min="1"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Section 2: Contact Details */}
                        <section className="space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                <div className="h-8 w-8 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                                    <User className="h-4 w-4" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Contact Person</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                        <input
                                            type="text"
                                            value={formData.contact_person}
                                            onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                            placeholder="Dr. Sarah Johnson"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Email <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                            placeholder="email@example.com"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                            placeholder="(555) 123-4567"
                                        />
                                    </div>
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                        <input
                                            type="text"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                            placeholder="123 Medical Plaza"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <input
                                        type="text"
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                        placeholder="City"
                                    />
                                </div>
                                <div>
                                    <input
                                        type="text"
                                        value={formData.state}
                                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                        placeholder="State"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Section 3: Qualification */}
                        <section className="space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                <div className="h-8 w-8 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                                    <DollarSign className="h-4 w-4" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Qualification & Timeline</h3>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        Budget Status <span className="text-gray-400 font-normal ml-1">(Optional)</span>
                                    </label>
                                    <div className="flex flex-wrap gap-3">
                                        {[
                                            { id: 'unknown', label: 'Unknown', color: 'bg-gray-100 text-gray-700 border-gray-200' },
                                            { id: 'pending', label: 'Pending', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
                                            { id: 'approved', label: 'Approved', color: 'bg-green-50 text-green-700 border-green-200' },
                                            { id: 'no_budget', label: 'No Budget', color: 'bg-red-50 text-red-700 border-red-200' },
                                        ].map((status) => (
                                            <button
                                                key={status.id}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, budget_status: status.id as BudgetStatus })}
                                                className={`px-4 py-2 text-sm font-medium rounded-full border transition-all ${formData.budget_status === status.id
                                                    ? `ring-2 ring-offset-1 ring-primary-500 ${status.color.replace('opacity-50', 'opacity-100')} shadow-sm`
                                                    : status.color + ' opacity-70 hover:opacity-100 hover:shadow-sm'
                                                    }`}
                                            >
                                                {status.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Current Software <span className="text-gray-400 font-normal ml-1">(Optional)</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.current_software}
                                            onChange={(e) => setFormData({ ...formData, current_software: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                            placeholder="e.g. Epic"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Timeline <span className="text-gray-400 font-normal ml-1">(Optional)</span>
                                        </label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                            <input
                                                type="text"
                                                value={formData.timeline}
                                                onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                                                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                                placeholder="e.g. Q4 2026"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Notes <span className="text-gray-400 font-normal ml-1">(Optional)</span>
                                    </label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none min-h-[100px] resize-none transition-all"
                                        placeholder="Add specific requirements or details..."
                                    />
                                </div>
                            </div>
                        </section>
                    </form>
                </div>

                {/* FooterActions */}
                <div className="flex-none px-6 py-4 bg-gray-50 border-t border-gray-100 rounded-b-xl flex items-center justify-end gap-3 z-10">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all shadow-sm"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="create-lead-form"
                        disabled={createMutation.isPending}
                        className="px-6 py-2.5 bg-primary-600 border border-transparent rounded-lg text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                    >
                        {createMutation.isPending ? (
                            <>
                                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Creating...
                            </>
                        ) : (
                            <>
                                <Check className="h-4 w-4" />
                                Create Lead
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
