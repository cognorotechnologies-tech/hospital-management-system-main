import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { leadFinderApi, PotentialLead } from '../api/leadFinder.api';
import { Loader2, Search, Plus, MapPin, Globe, Phone, Mail, UserPlus, CheckCircle, Database } from 'lucide-react';
import toast from 'react-hot-toast';
import { INDIAN_STATES, HEALTHCARE_PROFESSIONS, LOCATIONS_DATA } from '../data/leadFinderOptions';

export default function LeadFinder() {
    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useState({
        profession: '',
        state: '',
        city: '',
        division: '',
        searchMode: 'hybrid' as 'hybrid' | 'ai'
    });

    const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSearchParams({
            ...searchParams,
            state: e.target.value,
            city: '' // Reset city when state changes
        });
    };

    // Filter cities based on selected state
    const availableCities = searchParams.state ? LOCATIONS_DATA[searchParams.state] || [] : [];

    // Fetch stored leads
    const { data: storedLeads = [], isLoading: isLoadingStored } = useQuery({
        queryKey: ['potential-leads'],
        queryFn: () => leadFinderApi.getStored(),
    });

    // Search Mutation
    const searchMutation = useMutation({
        mutationFn: leadFinderApi.search,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['potential-leads'] });
            toast.success(`Found ${data.found} leads! (${data.saved} new saved)`);
        },
        onError: (error: any) => {
            if (error.response?.status === 429) {
                toast.error('⏳ AI Usage Limit Reached. Please wait a minute and try again.', { duration: 5000 });
            } else {
                toast.error(error.response?.data?.message || 'Failed to search for leads. Try again.');
            }
        }
    });

    // Convert Mutation
    const convertMutation = useMutation({
        mutationFn: leadFinderApi.convertToLead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['potential-leads'] });
            queryClient.invalidateQueries({ queryKey: ['leads'] });
            toast.success('Successfully converted to Lead!');
        },
        onError: () => {
            toast.error('Failed to convert lead');
        }
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchParams.profession || !searchParams.state) {
            toast.error('Please select Profession and State');
            return;
        }
        searchMutation.mutate(searchParams);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Real-Time Lead Finder</h1>
                <p className="mt-1 text-sm text-gray-500">Discover and capture new leads using AI-powered search.</p>
            </div>

            {/* Search Section */}
            <div className="card p-6 bg-gradient-to-r from-violet-50 to-indigo-50 border-violet-100">
                <form onSubmit={handleSearch} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                        <div className="md:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Profession</label>
                            <select
                                className="input w-full"
                                value={searchParams.profession}
                                onChange={(e) => setSearchParams({ ...searchParams, profession: e.target.value })}
                            >
                                <option value="">Select Type</option>
                                {HEALTHCARE_PROFESSIONS.map((p) => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                            <select
                                className="input w-full"
                                value={searchParams.state}
                                onChange={handleStateChange}
                            >
                                <option value="">Select State</option>
                                {INDIAN_STATES.map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">City / District</label>
                            <select
                                className="input w-full"
                                value={searchParams.city}
                                onChange={(e) => setSearchParams({ ...searchParams, city: e.target.value })}
                                disabled={!searchParams.state}
                            >
                                <option value="">{searchParams.state ? 'Select City' : 'Select State First'}</option>
                                {availableCities.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Division / Tehsil</label>
                            <input
                                type="text"
                                placeholder="e.g. Andheri, Haveli"
                                className="input w-full"
                                value={searchParams.division}
                                onChange={(e) => setSearchParams({ ...searchParams, division: e.target.value })}
                            />
                        </div>

                        <div className="md:col-span-1">
                            <button
                                type="submit"
                                disabled={searchMutation.isPending}
                                className="btn btn-primary bg-violet-600 hover:bg-violet-700 border-violet-600 flex items-center justify-center gap-2 w-full"
                            >
                                {searchMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                                Find Leads
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-6 pt-2 border-t border-violet-200/50">
                        <span className="text-sm font-medium text-gray-700">Search Mode:</span>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="searchMode"
                                    value="hybrid"
                                    checked={searchParams.searchMode !== 'ai'}
                                    onChange={() => setSearchParams({ ...searchParams, searchMode: 'hybrid' })}
                                    className="text-violet-600 focus:ring-violet-500"
                                />
                                <span className="text-sm text-gray-600 flex items-center gap-1">
                                    <Globe className="h-4 w-4 text-blue-500" />
                                    Web Search (Verified)
                                </span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="searchMode"
                                    value="ai"
                                    checked={searchParams.searchMode === 'ai'}
                                    onChange={() => setSearchParams({ ...searchParams, searchMode: 'ai' })}
                                    className="text-violet-600 focus:ring-violet-500"
                                />
                                <span className="text-sm text-gray-600 flex items-center gap-1">
                                    <Database className="h-4 w-4 text-purple-500" />
                                    AI Generation (Experimental)
                                </span>
                            </label>
                        </div>
                    </div>
                </form>
            </div>

            {/* Results Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Database className="h-5 w-5 text-gray-400" />
                        Discovered Leads
                        <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                            {storedLeads.length}
                        </span>
                    </h2>
                </div>

                {isLoadingStored ? (
                    <div className="text-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary-500" />
                        <p className="mt-2 text-gray-500">Loading stored leads...</p>
                    </div>
                ) : storedLeads.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                        <Search className="h-12 w-12 mx-auto text-gray-300" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No leads found</h3>
                        <p className="mt-1 text-sm text-gray-500">Use the search bar above to find new prospects.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {storedLeads.map((lead: PotentialLead) => (
                            <div key={lead.id} className="card group hover:shadow-md transition-all">
                                <div className="p-5 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold text-gray-900 line-clamp-1">{lead.name}</h3>
                                            <p className="text-sm text-primary-600 font-medium">{lead.specialty}</p>
                                        </div>
                                        <span className="text-xs bg-violet-50 text-violet-700 px-2 py-1 rounded-full border border-violet-100">
                                            AI Found
                                        </span>
                                    </div>

                                    <div className="space-y-2 text-sm text-gray-600">
                                        {lead.phone && (
                                            <div className="flex items-center gap-2">
                                                <Phone className="h-4 w-4 text-gray-400" />
                                                <span>{lead.phone}</span>
                                            </div>
                                        )}
                                        {lead.email && (
                                            <div className="flex items-center gap-2">
                                                <Mail className="h-4 w-4 text-gray-400" />
                                                <span className="truncate">{lead.email}</span>
                                            </div>
                                        )}
                                        {lead.address && (
                                            <div className="flex items-start gap-2">
                                                <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                                <span className="line-clamp-2">{lead.address}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
                                        <div className="text-xs text-gray-400">
                                            {lead.city}, {lead.state}
                                        </div>
                                        <button
                                            onClick={() => convertMutation.mutate(lead.id)}
                                            disabled={convertMutation.isPending || lead.is_converted}
                                            className="btn btn-sm btn-secondary hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition-colors flex items-center gap-1"
                                        >
                                            {lead.is_converted ? (
                                                <>
                                                    <CheckCircle className="h-4 w-4" />
                                                    Added
                                                </>
                                            ) : (
                                                <>
                                                    <UserPlus className="h-4 w-4" />
                                                    Add to CRM
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
