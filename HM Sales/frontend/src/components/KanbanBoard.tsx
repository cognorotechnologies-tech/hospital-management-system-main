import {
    DndContext,
    DragEndEvent,
    DragOverEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useState } from 'react';
import KanbanColumn from './KanbanColumn';
import LeadCard from './LeadCard';
import { Lead } from '../types/lead';
import apiClient from '../api/client';
import toast from 'react-hot-toast';

interface KanbanBoardProps {
    groupedLeads: Record<string, Lead[]>;
    onLeadsChange: () => void;
}

export default function KanbanBoard({ groupedLeads, onLeadsChange }: KanbanBoardProps) {
    const [activeId, setActiveId] = useState<string | null>(null);
    const [leads, setLeads] = useState(groupedLeads);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    const stages = [
        'New Lead',
        'Qualified',
        'Demo Scheduled',
        'Proposal Sent',
        'Negotiation',
        'Closed Won',
    ];

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;

        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        // Find source and destination stages
        let sourceStage = '';
        let destStage = '';

        // Check if over is a stage column
        if (stages.includes(overId)) {
            destStage = overId;
        }

        // Find source stage
        for (const stage of stages) {
            if (leads[stage]?.some(lead => lead.id === activeId)) {
                sourceStage = stage;
                break;
            }
        }

        if (!sourceStage || !destStage || sourceStage === destStage) return;

        // Move lead between columns
        setLeads(prev => {
            const sourceLead = prev[sourceStage].find(lead => lead.id === activeId);
            if (!sourceLead) return prev;

            return {
                ...prev,
                [sourceStage]: prev[sourceStage].filter(lead => lead.id !== activeId),
                [destStage]: [...prev[destStage], sourceLead],
            };
        });
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over) {
            setActiveId(null);
            return;
        }

        const activeId = active.id as string;
        let destStage = over.id as string;

        // If dropped on a lead, get that lead's stage
        if (!stages.includes(destStage)) {
            for (const stage of stages) {
                if (leads[stage]?.some(lead => lead.id === destStage)) {
                    destStage = stage;
                    break;
                }
            }
        }

        // Find the lead being moved
        let sourceLead: Lead | undefined;
        for (const stage of stages) {
            sourceLead = leads[stage]?.find(lead => lead.id === activeId);
            if (sourceLead) break;
        }

        if (!sourceLead || sourceLead.stage === destStage) {
            setActiveId(null);
            return;
        }

        // Update on backend
        try {
            await apiClient.patch(`/leads/${activeId}/stage`, { stage: destStage });
            toast.success(`Lead moved to ${destStage}`);
            // Refresh data
            onLeadsChange();
        } catch (error) {
            console.error('Failed to update stage:', error);
            toast.error('Failed to update lead stage');
            // Revert optimistic update
            setLeads(groupedLeads);
        }

        setActiveId(null);
    };

    const activeLead = activeId
        ? Object.values(leads)
            .flat()
            .find(lead => lead.id === activeId)
        : null;

    return (
        <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {stages.map(stage => (
                    <KanbanColumn key={stage} stage={stage} leads={leads[stage] || []} />
                ))}
            </div>

            <DragOverlay>
                {activeLead ? (
                    <div className="rotate-3 scale-105">
                        <LeadCard lead={activeLead} />
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
