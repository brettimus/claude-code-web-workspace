import { z } from 'zod';

/**
 * Schema for evaluation results
 */
export const EvaluationResultSchema = z.object({
  testCaseId: z.string(),
  success: z.boolean(),
  executionTime: z.number(),
  error: z.string().optional(),
  output: z.string(),
  codeQualityScore: z.number().min(0).max(1).optional(),
  codeQualityReasoning: z.string().optional(),
  generatedCode: z.string(),
});

export type EvaluationResult = z.infer<typeof EvaluationResultSchema>;

/**
 * Metrics for the entire evaluation run
 */
export interface EvaluationMetrics {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  successRate: number;
  averageExecutionTime: number;
  averageCodeQualityScore?: number;
  testResults: EvaluationResult[];
}

/**
 * Configuration for the evaluator
 */
export interface EvaluatorConfig {
  useCodeQualityJudge: boolean;
  executionTimeout: number;
  modelName?: string;
  apiKey?: string;
}
