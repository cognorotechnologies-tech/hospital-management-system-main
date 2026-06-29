import { useQuery } from '@tanstack/react-query';
import { aiApi } from '../../api/ai.api';
import { Sparkles, Loader2, Lightbulb } from 'lucide-react';

export default function AiInsightsWidget() {
    const { data, isLoading } = useQuery({
        queryKey: ['ai-insights'],
        queryFn: aiApi.getDashboardInsights,
        staleTime: 1000 * 60 * 60, // Cache for 1 hour to avoid spamming the AI
    });

    if (isLoading) {
        return (
            <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 rounded-xl p-6 border border-violet-100 shadow-sm min-h-[160px] flex items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-violet-600">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span className="text-sm font-medium">Generating AI Insights...</span>
                </div>
            </div>
        );
    }

    // Parse the insights text into a list if it comes as a string, or expect pre-formatted text
    // The GeminiPrompt asks for a bulleted list. We can render it directly or try to clean it up.
    // For now, let's assuming it returns a raw string and we just display it nicely.

    return (
        <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 rounded-xl p-6 border border-violet-100 shadow-sm relative overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-gradient-to-br from-violet-200 to-fuchsia-200 rounded-full opacity-20 blur-xl"></div>

            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-white rounded-lg shadow-sm text-violet-600">
                    <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">AI Sales Companion</h3>
            </div>

            <div className="prose prose-sm prose-violet max-w-none">
                <div className="text-gray-700 whitespace-pre-line leading-relaxed">
                    {data?.insights ? (
                        // Simple formatting to add icons to bullets if present
                        data.insights.split('\n').map((line: string, i: number) => {
                            if (line.trim().startsWith('*') || line.trim().startsWith('-')) {
                                return (
                                    <div key={i} className="flex items-start gap-2 mb-2">
                                        <Lightbulb className="h-4 w-4 text-amber-500 mt-1 flex-shrink-0" />
                                        <span>{line.replace(/^[\*\-]\s*/, '')}</span>
                                    </div>
                                )
                            }
                            if (!line.trim()) return null;
                            return <p key={i} className="mb-2">{line}</p>
                        })
                    ) : (
                        <p className="text-gray-500 italic">No insights available at this time.</p>
                    )}
                </div>
            </div>

            <div className="mt-4 flex justify-end">
                <span className="text-[10px] uppercase tracking-wider text-violet-400 font-semibold">Powered by Gemini</span>
            </div>
        </div>
    );
}
