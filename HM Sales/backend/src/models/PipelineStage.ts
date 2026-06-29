export interface PipelineStage {
    id: string;
    name: string;
    order: number;
    probability: number;
    is_active: boolean;
}

export interface CreateStageDto {
    name: string;
    order: number;
    probability: number;
}

export interface UpdateStageDto {
    name?: string;
    order?: number;
    probability?: number;
    is_active?: boolean;
}
