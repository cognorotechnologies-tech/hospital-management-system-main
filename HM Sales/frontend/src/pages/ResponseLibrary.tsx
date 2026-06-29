import { useState } from 'react';
import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { responseLibraryApi } from '../api/responseLibrary.api';
import { ResponseCategory } from '../types/response';
import { Plus, Search, Copy, Trash2, CheckCircle, MessageSquare, TrendingUp, Sparkles, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import CreateResponseModal from '../components/CreateResponseModal';
import ReactMarkdown from 'react-markdown';

export default function ResponseLibrary() {
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<ResponseCategory | 'all'>('all');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [searchResults, setSearchResults] = useState<number>(0);

    const { data: responses = [], isLoading } = useQuery({
        queryKey: ['response-library'],
        queryFn: responseLibraryApi.getAll,
    });

    const incrementMutation = useMutation({
        mutationFn: responseLibraryApi.incrementUsage,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['response-library'] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: responseLibraryApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['response-library'] });
            toast.success('Response deleted successfully');
        },
        onError: () => {
            toast.error('Failed to delete response');
        },
    });

    const handleCopy = async (id: string, text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            incrementMutation.mutate(id);
            setCopiedId(id);
            toast.success('✨ Copied to clipboard!');
            setTimeout(() => setCopiedId(null), 2000);
        } catch (error) {
            toast.error('Failed to copy');
        }
    };

    // Enhanced filtering with real-time search
    const filteredResponses = responses.filter((item) => {
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;

        // Real-time search across scenario (title) and response_text (content)
        const searchLower = searchQuery.toLowerCase().trim();
        const matchesSearch = searchQuery === '' ||
            item.scenario.toLowerCase().includes(searchLower) ||
            item.response_text.toLowerCase().includes(searchLower);

        return matchesCategory && matchesSearch;
    });

    // Update search results count whenever filtered responses change
    React.useEffect(() => {
        setSearchResults(filteredResponses.length);
    }, [filteredResponses.length]);

    // Category stats for better organization
    const categoryStats = {
        all: responses.length,
        objection: responses.filter(r => r.category === 'objection').length,
        product_question: responses.filter(r => r.category === 'product_question').length,
        feature_question: responses.filter(r => r.category === 'feature_question').length,
        pricing: responses.filter(r => r.category === 'pricing').length,
        next_steps: responses.filter(r => r.category === 'next_steps').length,
    };

    const categories: Array<{ value: ResponseCategory | 'all'; label: string; icon: string; color: string; count: number }> = [
        { value: 'all', label: 'All Responses', icon: '📚', color: 'from-slate-500 to-slate-600', count: categoryStats.all },
        { value: 'objection', label: 'Objection Handling', icon: '🛡️', color: 'from-red-500 to-red-600', count: categoryStats.objection },
        { value: 'product_question', label: 'Product Info', icon: '💼', color: 'from-blue-500 to-blue-600', count: categoryStats.product_question },
        { value: 'feature_question', label: 'Feature Details', icon: '⚡', color: 'from-purple-500 to-purple-600', count: categoryStats.feature_question },
        { value: 'pricing', label: 'Pricing', icon: '💰', color: 'from-green-500 to-green-600', count: categoryStats.pricing },
        { value: 'next_steps', label: 'Next Steps', icon: '🎯', color: 'from-yellow-500 to-yellow-600', count: categoryStats.next_steps },
    ];

    const totalUsage = responses.reduce((sum, r) => sum + (r.usage_count || 0), 0);
    const mostUsed = responses.length > 0 ? Math.max(...responses.map(r => r.usage_count || 0)) : 0;

    const getCategoryStyle = (category: string) => {
        const styles: Record<string, string> = {
            objection: 'bg-gradient-to-r from-red-500/10 to-red-600/10 text-red-700 border border-red-200',
            product_question: 'bg-gradient-to-r from-blue-500/10 to-blue-600/10 text-blue-700 border border-blue-200',
            feature_question: 'bg-gradient-to-r from-purple-500/10 to-purple-600/10 text-purple-700 border border-purple-200',
            pricing: 'bg-gradient-to-r from-green-500/10 to-green-600/10 text-green-700 border border-green-200',
            next_steps: 'bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 text-yellow-700 border border-yellow-200'
        };
        return styles[category] || 'bg-gray-100 text-gray-700';
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200"></div>
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary-600 absolute top-0"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Premium Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl shadow-xl p-8">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <MessageSquare className="h-8 w-8 text-white" />
                                <h1 className="text-3xl font-bold text-white">Response Library</h1>
                            </div>
                            <p className="text-indigo-100 text-lg">Pre-crafted responses for every sales scenario</p>
                        </div>
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="bg-white text-indigo-600 hover:bg-indigo-50 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center gap-2"
                        >
                            <Plus className="h-5 w-5" />
                            New Response
                        </button>
                    </div>

                    {/* Stats Bar */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/30 rounded-lg">
                                    <Sparkles className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-indigo-100">Total Responses</p>
                                    <p className="text-2xl font-bold text-white">{responses.length}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/30 rounded-lg">
                                    <Copy className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-indigo-100">Total Usage</p>
                                    <p className="text-2xl font-bold text-white">{totalUsage}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/30 rounded-lg">
                                    <TrendingUp className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-indigo-100">Most Used</p>
                                    <p className="text-2xl font-bold text-white">{mostUsed}x</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enhanced Search & Filters */}
            <div className="card bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200">
                <div className="space-y-4">
                    {/* Real-Time Search Bar */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            🔍 Search Responses
                        </label>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-indigo-400" />
                            <input
                                type="text"
                                placeholder="Search by title or content... (real-time)"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="input pl-12 pr-32 text-base bg-white border-2 border-indigo-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                            />
                            {/* Real-time result count */}
                            {searchQuery && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 text-indigo-700 text-sm font-semibold rounded-full">
                                        <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                                        {searchResults} {searchResults === 1 ? 'result' : 'results'}
                                    </span>
                                </div>
                            )}
                        </div>
                        <p className="mt-2 text-xs text-slate-500">
                            💡 Tip: Search works across both titles and full content for instant results
                        </p>
                    </div>

                    {/* Category Pills with Counts */}
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Filter className="h-4 w-4 text-slate-600" />
                            <span className="text-sm font-semibold text-slate-700">Filter by Category</span>
                            <span className="text-xs text-slate-500">({filteredResponses.length} shown)</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat.value}
                                    onClick={() => setSelectedCategory(cat.value)}
                                    className={`px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${selectedCategory === cat.value
                                        ? `bg-gradient-to-r ${cat.color} text-white shadow-lg scale-105`
                                        : 'bg-white text-slate-700 hover:bg-slate-50 border-2 border-slate-200 hover:border-slate-300'
                                        }`}
                                >
                                    <span className="mr-2">{cat.icon}</span>
                                    {cat.label}
                                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${selectedCategory === cat.value
                                        ? 'bg-white/30 text-white'
                                        : 'bg-slate-100 text-slate-600'
                                        }`}>
                                        {cat.count}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Quick Search Tips */}
                    {!searchQuery && (
                        <div className="bg-indigo-50 border-l-4 border-indigo-400 p-3 rounded-r-lg">
                            <p className="text-sm text-indigo-800 font-medium">
                                ⚡ Quick Tip: Try searching for "budget", "objection", "demo", or "pricing" to see instant results!
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Response Cards Grid */}
            <div className="grid grid-cols-1 gap-4">{
                filteredResponses.map((item, index) => (
                    <div
                        key={item.id}
                        className="group card hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-slate-50 border-2 border-slate-200 hover:border-indigo-300"
                        style={{ animationDelay: `${index * 50}ms` }}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide ${getCategoryStyle(item.category)}`}>
                                        {item.category.replace('_', ' ')}
                                    </span>
                                    <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-lg">
                                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                                        <span className="text-xs font-semibold text-slate-600">{item.usage_count || 0} uses</span>
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                    {item.scenario}
                                </h3>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleCopy(item.id, item.response_text)}
                                    className={`p-3 rounded-xl transition-all duration-200 ${copiedId === item.id
                                        ? 'bg-success-100 text-success-600 scale-110'
                                        : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:scale-110'
                                        }`}
                                    title="Copy to clipboard"
                                >
                                    {copiedId === item.id ? (
                                        <CheckCircle className="h-5 w-5" />
                                    ) : (
                                        <Copy className="h-5 w-5" />
                                    )}
                                </button>
                                <button
                                    onClick={() => {
                                        if (confirm('Are you sure you want to delete this response?')) {
                                            deleteMutation.mutate(item.id);
                                        }
                                    }}
                                    className="p-3 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 hover:scale-110 transition-all duration-200"
                                    title="Delete"
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl p-6 border-2 border-slate-200 shadow-sm">
                            <div className="prose prose-slate prose-sm max-w-none
                                prose-headings:font-bold prose-headings:text-slate-900
                                prose-p:text-slate-800 prose-p:leading-relaxed
                                prose-strong:text-slate-900 prose-strong:font-semibold
                                prose-ul:list-disc prose-ul:ml-4
                                prose-ol:list-decimal prose-ol:ml-4
                                prose-li:text-slate-700 prose-li:my-1
                                prose-a:text-indigo-600 prose-a:font-medium hover:prose-a:text-indigo-700
                                prose-code:text-indigo-600 prose-code:bg-indigo-50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded
                                prose-blockquote:border-l-4 prose-blockquote:border-indigo-500 prose-blockquote:pl-4 prose-blockquote:italic">
                                <ReactMarkdown>{item.response_text}</ReactMarkdown>
                            </div>
                        </div>
                    </div>
                ))
            }

                {
                    filteredResponses.length === 0 && (
                        <div className="text-center py-16 card bg-gradient-to-br from-slate-50 to-slate-100">
                            <MessageSquare className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-xl font-semibold text-slate-600 mb-2">No responses found</h3>
                            <p className="text-slate-500 mb-6">Try adjusting your search or filter criteria</p>
                            {responses.length === 0 && (
                                <button
                                    onClick={() => setIsCreateModalOpen(true)}
                                    className="btn btn-primary inline-flex items-center gap-2"
                                >
                                    <Plus className="h-5 w-5" />
                                    Create Your First Response
                                </button>
                            )}
                        </div>
                    )
                }
            </div >

            {/* Create Response Modal */}
            {
                isCreateModalOpen && (
                    <CreateResponseModal onClose={() => setIsCreateModalOpen(false)} />
                )
            }
        </div >
    );
}
