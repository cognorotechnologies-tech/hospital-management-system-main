import { Opportunity } from '../api/surveyAnalytics.api';
import { Lightbulb, ArrowRight, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';

interface OpportunityListProps {
    opportunities: Opportunity[];
}

export default function OpportunityList({ opportunities }: OpportunityListProps) {
    if (opportunities.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
                <Lightbulb className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No specific opportunities identified yet.</p>
            </div>
        );
    }

    const totalValue = opportunities.reduce((sum, opp) => sum + opp.value, 0);

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white shadow-lg">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-indigo-100 font-medium">Potential Revenue Identified</p>
                        <h3 className="text-3xl font-bold mt-1">${totalValue.toLocaleString()}</h3>
                    </div>
                    <div className="h-12 w-12 bg-white/20 rounded-full flex items-center justify-center">
                        <DollarSign className="h-6 w-6 text-white" />
                    </div>
                </div>
                <p className="mt-4 text-sm text-indigo-100">
                    Based on {opportunities.length} identified service gaps.
                </p>
            </div>

            <div className="grid gap-4">
                {opportunities.map((opp, idx) => (
                    <div key={idx} className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                        {/* Lead Header */}
                        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                                    <span className="text-primary-700 font-semibold text-sm">
                                        {opp.lead.practice_name?.charAt(0) || 'L'}
                                    </span>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-900">{opp.lead.practice_name}</h4>
                                    <p className="text-xs text-gray-500">{opp.lead.contact_person}</p>
                                </div>
                            </div>
                            <Link
                                to={`/leads/${opp.lead.id}`}
                                className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
                            >
                                View Lead <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {/* Opportunity Details */}
                        <div className="space-y-3">
                            <div className="flex items-start justify-between">
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className="px-2 py-1 rounded text-xs font-semibold bg-yellow-100 text-yellow-800">
                                            {opp.insight}
                                        </span>
                                        <span className="text-xs text-gray-400">•</span>
                                        <span className="text-xs text-gray-500">Estimated Value:</span>
                                        <span className="text-lg font-bold text-success-600">
                                            ${opp.value.toLocaleString()}
                                        </span>
                                    </div>

                                    <div className="bg-gray-50 rounded-md p-3 space-y-2">
                                        <div>
                                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Survey Question</p>
                                            <p className="text-sm text-gray-700 italic">"{opp.trigger_question}"</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Answer</p>
                                            <p className="text-sm font-semibold text-gray-900">{opp.trigger_answer}</p>
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Recommendation</p>
                                        <p className="text-base font-semibold text-gray-900">{opp.recommendation}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
