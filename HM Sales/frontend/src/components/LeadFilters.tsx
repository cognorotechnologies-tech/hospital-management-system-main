import { useState } from 'react';
import { Filter, X, ChevronDown, ChevronUp } from 'lucide-react';

interface LeadFiltersProps {
    onFilterChange: (filters: FilterState) => void;
    currentFilters: FilterState;
}

export interface FilterState {
    search: string;
    stage: string;
    practiceType: string;
    assignedTo: string;
    dateFrom: string;
    dateTo: string;
}

export default function LeadFilters({ onFilterChange, currentFilters }: LeadFiltersProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const stages = [
        'New Lead',
        'Qualified',
        'Demo Scheduled',
        'Proposal Sent',
        'Negotiation',
        'Closed Won'
    ];

    const practiceTypes = [
        { value: 'individual', label: 'Individual' },
        { value: 'group_practice', label: 'Group Practice' },
        { value: 'small_clinic', label: 'Small Clinic' },
        { value: 'hospital', label: 'Hospital' },
        { value: 'network', label: 'Healthcare Network' }
    ];

    const handleFilterChange = (key: keyof FilterState, value: string) => {
        onFilterChange({
            ...currentFilters,
            [key]: value
        });
    };

    const clearFilters = () => {
        onFilterChange({
            search: '',
            stage: '',
            practiceType: '',
            assignedTo: '',
            dateFrom: '',
            dateTo: ''
        });
    };

    const activeFilterCount = Object.values(currentFilters).filter(v => v !== '').length;

    return (
        <div className="card">
            <div className="flex items-center justify-between">
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
                >
                    <Filter className="h-5 w-5" />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                        <span className="bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                            {activeFilterCount}
                        </span>
                    )}
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>

                {activeFilterCount > 0 && (
                    <button
                        onClick={clearFilters}
                        className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
                    >
                        <X className="h-4 w-4" />
                        Clear all
                    </button>
                )}
            </div>

            {isExpanded && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Search Input */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Search
                        </label>
                        <input
                            type="text"
                            placeholder="Practice name, contact..."
                            value={currentFilters.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                            className="input"
                        />
                    </div>

                    {/* Stage Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Stage
                        </label>
                        <select
                            value={currentFilters.stage}
                            onChange={(e) => handleFilterChange('stage', e.target.value)}
                            className="input"
                        >
                            <option value="">All Stages</option>
                            {stages.map(stage => (
                                <option key={stage} value={stage}>{stage}</option>
                            ))}
                        </select>
                    </div>

                    {/* Practice Type Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Practice Type
                        </label>
                        <select
                            value={currentFilters.practiceType}
                            onChange={(e) => handleFilterChange('practiceType', e.target.value)}
                            className="input"
                        >
                            <option value="">All Types</option>
                            {practiceTypes.map(type => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Date From */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Created From
                        </label>
                        <input
                            type="date"
                            value={currentFilters.dateFrom}
                            onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                            className="input"
                        />
                    </div>

                    {/* Date To */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Created To
                        </label>
                        <input
                            type="date"
                            value={currentFilters.dateTo}
                            onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                            className="input"
                        />
                    </div>
                </div>
            )}

            {/* Active Filter Tags */}
            {activeFilterCount > 0 && !isExpanded && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {currentFilters.search && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                            Search: {currentFilters.search}
                            <button onClick={() => handleFilterChange('search', '')} className="hover:text-primary-900">
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    )}
                    {currentFilters.stage && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                            Stage: {currentFilters.stage}
                            <button onClick={() => handleFilterChange('stage', '')} className="hover:text-primary-900">
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    )}
                    {currentFilters.practiceType && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                            Type: {practiceTypes.find(t => t.value === currentFilters.practiceType)?.label}
                            <button onClick={() => handleFilterChange('practiceType', '')} className="hover:text-primary-900">
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
