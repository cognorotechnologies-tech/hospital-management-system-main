
import React from 'react';
import { X, TrendingUp, AlertCircle, CheckCircle, BarChart3 } from 'lucide-react';
import { LeadScoreBreakdown } from '../types/lead';

interface LeadScoreBreakdownModalProps {
    breakdown: LeadScoreBreakdown;
    onClose: () => void;
}

export default function LeadScoreBreakdownModal({ breakdown, onClose }: LeadScoreBreakdownModalProps) {
    const { total_score, breakdown: scores, classification, recommendation } = breakdown;

    const getScoreColor = (score: number, max: number) => {
        const percentage = (score / max) * 100;
        if (percentage >= 80) return 'text-green-600 bg-green-100';
        if (percentage >= 50) return 'text-yellow-600 bg-yellow-100';
        return 'text-gray-600 bg-gray-100';
    };

    const getBarColor = (score: number, max: number) => {
        const percentage = (score / max) * 100;
        if (percentage >= 80) return 'bg-green-500';
        if (percentage >= 50) return 'bg-yellow-500';
        return 'bg-gray-400';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white flex justify-between items-start">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <BarChart3 className="h-6 w-6" />
                            Lead Score Analysis
                        </h2>
                        <p className="text-indigo-100 mt-1">Detailed breakdown of scoring factors</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/70 hover:text-white transition-colors bg-white/10 hover:bg-white/20 rounded-full p-2"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Overall Score */}
                    <div className="text-center bg-slate-50 rounded-xl p-4 border border-slate-100">
                        <div className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-2">Current Score</div>
                        <div className="flex items-center justify-center gap-4">
                            <div className="relative">
                                <svg className="w-24 h-24 transform -rotate-90">
                                    <circle
                                        className="text-gray-200"
                                        strokeWidth="8"
                                        stroke="currentColor"
                                        fill="transparent"
                                        r="40"
                                        cx="48"
                                        cy="48"
                                    />
                                    <circle
                                        className="text-indigo-600 transition-all duration-1000 ease-out"
                                        strokeWidth="8"
                                        strokeDasharray={251.2}
                                        strokeDashoffset={251.2 - (251.2 * total_score) / 100}
                                        strokeLinecap="round"
                                        stroke="currentColor"
                                        fill="transparent"
                                        r="40"
                                        cx="48"
                                        cy="48"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-gray-900">
                                    {total_score}
                                </div>
                            </div>
                            <div className="text-left">
                                <div className="text-lg font-bold text-gray-900">{classification}</div>
                                <div className="text-sm text-gray-600 max-w-[200px]">{recommendation}</div>
                            </div>
                        </div>
                    </div>

                    {/* Score Factors */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Scoring Factors</h3>

                        <div className="grid gap-3">
                            <ScoreRow label="Practice Type" value={scores.practice_type} max={40} />
                            <ScoreRow label="Sales Stage" value={scores.stage} max={40} />
                            <ScoreRow label="Budget Status" value={scores.budget_status} max={25} />
                            <ScoreRow label="Engagement (Activities)" value={scores.engagement} max={30} />
                            <ScoreRow label="Staff Size" value={scores.staff_size} max={20} />
                            <ScoreRow label="Survey Completion" value={scores.survey_completion} max={10} />
                            <ScoreRow label="Recency" value={scores.recency} max={10} isNegative={scores.recency < 0} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    function ScoreRow({ label, value, max, isNegative = false }: { label: string, value: number, max: number, isNegative?: boolean }) {
        return (
            <div className="flex items-center gap-4">
                <div className="w-40 text-sm font-medium text-gray-600">{label}</div>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${isNegative ? 'bg-red-500' : 'bg-indigo-500'}`}
                        style={{ width: `${Math.min(Math.abs(value) / max * 100, 100)}%` }}
                    />
                </div>
                <div className={`w-12 text-right text-sm font-bold ${value > 0 ? 'text-green-600' : value < 0 ? 'text-red-600' : 'text-gray-400'}`}>
                    {value > 0 ? '+' : ''}{value}
                </div>
            </div>
        );
    }
}
