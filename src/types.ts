export interface Participant {
    id: number;
    name: string;
    avatar?: string;
    department?: string;
    email?: string;
}

export interface ImportResult {
    success: boolean;
    count: number;
    message?: string;
}
