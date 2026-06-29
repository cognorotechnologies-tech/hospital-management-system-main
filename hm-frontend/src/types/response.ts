export type ResponseCategory = 'objection' | 'product_question' | 'next_steps' | 'feature_question' | 'pricing';

export interface ResponseItem {
    id: string;
    category: ResponseCategory;
    scenario: string;
    response_text: string;
    usage_count: number;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface CreateResponseDto {
    category: ResponseCategory;
    scenario: string;
    response_text: string;
}
