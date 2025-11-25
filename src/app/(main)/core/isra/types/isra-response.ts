export interface AskIsraResponse {
  status: boolean;
  data: Array<{
    answer: string;
    from_vector_db: boolean;
    docs: string[];
    time: number;
  }>;
  error?: Record<string, unknown>;
}
