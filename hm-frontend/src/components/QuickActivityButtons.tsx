import { useState } from 'react';
import { Phone, Mail, Plus } from 'lucide-react';
import ActivityLogModal from './ActivityLogModal';

interface QuickActivityButtonsProps {
    leadId: string;
    leadName: string;
    onActivityLogged?: () => void;
}

export default function QuickActivityButtons({ leadId, leadName, onActivityLogged }: QuickActivityButtonsProps) {
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
    const [defaultType, setDefaultType] = useState<'call' | 'email'>('call');

    const handleQuickLog = (type: 'call' | 'email') => {
        setDefaultType(type);
        setIsActivityModalOpen(true);
    };

    return (
        <>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => handleQuickLog('call')}
                    className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                    title="Log Call"
                >
                    <Phone className="h-4 w-4" />
                </button>
                <button
                    onClick={() => handleQuickLog('email')}
                    className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                    title="Log Email"
                >
                    <Mail className="h-4 w-4" />
                </button>
                <button
                    onClick={() => {
                        setDefaultType('call');
                        setIsActivityModalOpen(true);
                    }}
                    className="p-2 text-gray-400 hover:text-success-600 hover:bg-success-50 rounded transition-colors"
                    title="Log Activity"
                >
                    <Plus className="h-4 w-4" />
                </button>
            </div>

            {isActivityModalOpen && (
                <ActivityLogModal
                    leadId={leadId}
                    leadName={leadName}
                    defaultType={defaultType}
                    onClose={() => setIsActivityModalOpen(false)}
                    onSuccess={() => {
                        setIsActivityModalOpen(false);
                        onActivityLogged?.();
                    }}
                />
            )}
        </>
    );
}
