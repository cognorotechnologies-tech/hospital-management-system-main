import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { leadsApi } from '../api/leads.api';
import { surveysApi } from '../api/surveys.api';
import { surveyAnalyticsApi } from '../api/surveyAnalytics.api';
import SurveyChart from '../components/SurveyChart';
import OpportunityList from '../components/OpportunityList';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    LineElement,
    PointElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, DollarSign, Target, Users, Activity, BarChart, Lightbulb } from 'lucide-react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    LineElement,
    PointElement
);

export default function Analytics() {
    const [activeTab, setActiveTab] = useState<'overview' | 'surveys'>('overview');
    const [selectedSurveyId, setSelectedSurveyId] = useState<string>('');

    // Fetch Leads
    const { data: leads = [], isLoading: leadsLoading } = useQuery({
        queryKey: ['leads'],
        queryFn: () => leadsApi.getAll(),
    });

    // Fetch Surveys
    const { data: surveys = [] } = useQuery({
        queryKey: ['surveys'],
        queryFn: surveysApi.getAll,
    });

    // Set default selected survey if available
    if (!selectedSurveyId && surveys.length > 0) {
        setSelectedSurveyId(surveys[0].id);
    }

    // Fetch Survey Stats
    const { data: questionStats = [], isLoading: statsLoading } = useQuery({
        queryKey: ['surveyStats', selectedSurveyId],
        queryFn: () => surveyAnalyticsApi.getStats(selectedSurveyId),
        enabled: !!selectedSurveyId && activeTab === 'surveys',
    });

    // Fetch Insights
    const { data: opportunities = [], isLoading: insightsLoading } = useQuery({
        queryKey: ['surveyInsights', selectedSurveyId],
        queryFn: () => surveyAnalyticsApi.getInsights(selectedSurveyId),
        enabled: !!selectedSurveyId && activeTab === 'surveys',
    });

    // CRM Metrics Calculations
    const totalLeads = leads.length;
    const wonLeads = leads.filter((l: any) => l.stage === 'Closed Won').length;
    const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : '0';
    const activeLeads = leads.filter((l: any) => l.status === 'active' && l.stage !== 'Closed Won');
    const avgLeadScore = activeLeads.length > 0
        ? (activeLeads.reduce((sum: number, l: any) => sum + l.lead_score, 0) / activeLeads.length).toFixed(0)
        : '0';

    const stageDistribution = {
        labels: ['New Lead', 'Qualified', 'Demo Scheduled', 'Proposal Sent', 'Negotiation', 'Closed Won'],
        datasets: [{
            label: 'Leads by Stage',
            data: [
                leads.filter((l: any) => l.stage === 'New Lead').length,
                leads.filter((l: any) => l.stage === 'Qualified').length,
                leads.filter((l: any) => l.stage === 'Demo Scheduled').length,
                leads.filter((l: any) => l.stage === 'Proposal Sent').length,
                leads.filter((l: any) => l.stage === 'Negotiation').length,
                leads.filter((l: any) => l.stage === 'Closed Won').length,
            ],
            backgroundColor: [
                'rgba(156, 163, 175, 0.7)',
                'rgba(59, 130, 246, 0.7)',
                'rgba(147, 51, 234, 0.7)',
                'rgba(234, 179, 8, 0.7)',
                'rgba(249, 115, 22, 0.7)',
                'rgba(34, 197, 94, 0.7)',
            ],
            borderWidth: 1,
        }],
    };

    const funnelData = {
        labels: ['Total Leads', 'Qualified', 'Demo Done', 'Proposal', 'Negotiation', 'Won'],
        datasets: [{
            label: 'Conversion Funnel',
            data: [
                totalLeads,
                leads.filter((l: any) => ['Qualified', 'Demo Scheduled', 'Proposal Sent', 'Negotiation', 'Closed Won'].includes(l.stage)).length,
                leads.filter((l: any) => ['Demo Scheduled', 'Proposal Sent', 'Negotiation', 'Closed Won'].includes(l.stage)).length,
                leads.filter((l: any) => ['Proposal Sent', 'Negotiation', 'Closed Won'].includes(l.stage)).length,
                leads.filter((l: any) => ['Negotiation', 'Closed Won'].includes(l.stage)).length,
                wonLeads,
            ],
            backgroundColor: 'rgba(59, 130, 246, 0.7)',
            borderColor: 'rgb(59, 130, 246)',
            borderWidth: 2,
        }],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: true, position: 'top' as const },
        },
    };

    if (leadsLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-500">Sales performance insights and metrics</p>
                </div>
                <div className="flex space-x-1 rounded-lg bg-gray-100 p-1">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'overview'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('surveys')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'surveys'
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Survey Insights
                    </button>
                </div>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="card">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Leads</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">{totalLeads}</p>
                                </div>
                                <div className="p-3 bg-blue-100 rounded-full">
                                    <Users className="h-6 w-6 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Conversion Rate</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">{conversionRate}%</p>
                                </div>
                                <div className="p-3 bg-green-100 rounded-full">
                                    <Target className="h-6 w-6 text-green-600" />
                                </div>
                            </div>
                            <div className="mt-2 text-sm">
                                {parseFloat(conversionRate) > 15 ? (
                                    <div className="flex items-center text-green-600"><TrendingUp className="h-4 w-4 mr-1" /> Above average</div>
                                ) : (
                                    <div className="flex items-center text-red-600"><TrendingDown className="h-4 w-4 mr-1" /> Below average</div>
                                )}
                            </div>
                        </div>

                        <div className="card">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Avg Lead Score</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">{avgLeadScore}</p>
                                </div>
                                <div className="p-3 bg-purple-100 rounded-full">
                                    <Activity className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Won Deals</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">{wonLeads}</p>
                                </div>
                                <div className="p-3 bg-yellow-100 rounded-full">
                                    <DollarSign className="h-6 w-6 text-yellow-600" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="card">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Distribution</h3>
                            <div className="h-80">
                                <Bar data={stageDistribution} options={chartOptions} />
                            </div>
                        </div>
                        <div className="card">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Funnel</h3>
                            <div className="h-80">
                                <Bar data={funnelData} options={chartOptions} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Survey Insights Tab */}
            {activeTab === 'surveys' && (
                <div className="space-y-6 animate-fadeIn">
                    {surveys.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No surveys available yet.</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
                                <span className="text-sm font-medium text-gray-700">Select Survey Analysis:</span>
                                <select
                                    value={selectedSurveyId}
                                    onChange={(e) => setSelectedSurveyId(e.target.value)}
                                    className="form-input max-w-xs"
                                >
                                    {surveys.map(s => (
                                        <option key={s.id} value={s.id}>{s.title}</option>
                                    ))}
                                </select>
                            </div>

                            {(statsLoading || insightsLoading) ? (
                                <div className="flex items-center justify-center h-64">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                                    {/* Left Column: Visuals */}
                                    <div className="xl:col-span-2 space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {questionStats.map((stat, idx) => (
                                                <div key={idx} className="card">
                                                    <SurveyChart questionStats={stat} />
                                                </div>
                                            ))}
                                            {questionStats.length === 0 && (
                                                <div className="col-span-2 text-center py-12 bg-gray-50 rounded-lg">
                                                    <p className="text-gray-500">No responses collected yet for this survey.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Column: Insights & Opportunities */}
                                    <div className="xl:col-span-1 space-y-6">
                                        <div className="card bg-gray-50 border-none">
                                            <div className="flex items-center gap-2 mb-4">
                                                <Lightbulb className="h-5 w-5 text-yellow-500" />
                                                <h3 className="text-lg font-semibold text-gray-900">Actionable Opportunities</h3>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-6">
                                                AI-driven recommendations based on survey answers.
                                            </p>
                                            <OpportunityList opportunities={opportunities} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
