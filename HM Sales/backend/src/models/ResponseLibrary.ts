export type ResponseCategory = 'objection' | 'product_question' | 'next_steps' | 'feature_question' | 'pricing';

export interface ResponseLibraryItem {
    id: string;
    category: ResponseCategory;
    scenario: string;
    response_text: string;
    created_by: string;
    usage_count: number;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface CreateResponseDto {
    category: ResponseCategory;
    scenario: string;
    response_text: string;
}

export interface UpdateResponseDto {
    category?: ResponseCategory;
    scenario?: string;
    response_text?: string;
    is_active?: boolean;
}
