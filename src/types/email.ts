export interface EmailSummaryRequest {
    emailContent: string;
    language: string;
}

export interface EmailSummaryResponse {
    summary: string;
}
