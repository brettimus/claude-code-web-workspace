import { LuaExecutor } from './lua-executor.js';
import { CodeQualityJudge } from './code-quality-judge.js';
import { testCases, LuaTestCase } from './test-cases.js';
import { EvaluationResult, EvaluationMetrics, EvaluatorConfig } from './types.js';

/**
 * Main evaluator for LLM-generated Lua code
 */
export class LuaCodeEvaluator {
  private executor: LuaExecutor;
  private judge?: CodeQualityJudge;
  private config: EvaluatorConfig;

  constructor(config: Partial<EvaluatorConfig> = {}) {
    this.config = {
      useCodeQualityJudge: config.useCodeQualityJudge ?? true,
      executionTimeout: config.executionTimeout ?? 5000,
      modelName: config.modelName,
      apiKey: config.apiKey,
    };

    this.executor = new LuaExecutor();

    if (this.config.useCodeQualityJudge) {
      this.judge = new CodeQualityJudge(this.config.modelName, this.config.apiKey);
    }
  }

  /**
   * Evaluate a single test case
   */
  async evaluateTestCase(
    testCase: LuaTestCase,
    generatedCode: string
  ): Promise<EvaluationResult> {
    console.log(`\nEvaluating: ${testCase.id} (${testCase.difficulty})`);
    console.log(`Description: ${testCase.description}`);

    // Execute the code with tests
    const executionResult = await this.executor.executeWithTests(
      generatedCode,
      testCase.testCode
    );

    // Assess code quality if enabled
    let codeQualityScore: number | undefined;
    let codeQualityReasoning: string | undefined;

    if (this.judge && executionResult.success) {
      const assessment = await this.judge.assessCode(
        testCase.prompt,
        generatedCode,
        executionResult.success
      );
      codeQualityScore = assessment.score;
      codeQualityReasoning = assessment.reasoning;
    }

    const result: EvaluationResult = {
      testCaseId: testCase.id,
      success: executionResult.success,
      executionTime: executionResult.executionTime,
      error: executionResult.error,
      output: executionResult.output,
      codeQualityScore,
      codeQualityReasoning,
      generatedCode,
    };

    // Log result
    if (result.success) {
      console.log(`✓ PASSED (${result.executionTime}ms)`);
      if (codeQualityScore !== undefined) {
        console.log(`  Code Quality: ${(codeQualityScore * 100).toFixed(0)}% - ${codeQualityReasoning}`);
      }
    } else {
      console.log(`✗ FAILED`);
      console.log(`  Error: ${result.error}`);
    }

    return result;
  }

  /**
   * Evaluate all test cases
   */
  async evaluateAll(
    codeGenerator: (testCase: LuaTestCase) => Promise<string>
  ): Promise<EvaluationMetrics> {
    console.log('Starting Lua Code Evaluation');
    console.log(`Total test cases: ${testCases.length}`);
    console.log(`Code quality assessment: ${this.config.useCodeQualityJudge ? 'enabled' : 'disabled'}`);
    console.log('='.repeat(60));

    const results: EvaluationResult[] = [];

    for (const testCase of testCases) {
      try {
        const generatedCode = await codeGenerator(testCase);
        const result = await this.evaluateTestCase(testCase, generatedCode);
        results.push(result);
      } catch (error) {
        console.error(`Error processing test case ${testCase.id}:`, error);
        results.push({
          testCaseId: testCase.id,
          success: false,
          executionTime: 0,
          error: error instanceof Error ? error.message : String(error),
          output: '',
          generatedCode: '',
        });
      }
    }

    return this.computeMetrics(results);
  }

  /**
   * Compute overall metrics from results
   */
  private computeMetrics(results: EvaluationResult[]): EvaluationMetrics {
    const passedTests = results.filter(r => r.success).length;
    const failedTests = results.length - passedTests;
    const totalExecutionTime = results.reduce((sum, r) => sum + r.executionTime, 0);
    const codeQualityScores = results
      .map(r => r.codeQualityScore)
      .filter((score): score is number => score !== undefined);

    const metrics: EvaluationMetrics = {
      totalTests: results.length,
      passedTests,
      failedTests,
      successRate: results.length > 0 ? passedTests / results.length : 0,
      averageExecutionTime: results.length > 0 ? totalExecutionTime / results.length : 0,
      averageCodeQualityScore:
        codeQualityScores.length > 0
          ? codeQualityScores.reduce((sum, score) => sum + score, 0) / codeQualityScores.length
          : undefined,
      testResults: results,
    };

    this.printMetrics(metrics);
    return metrics;
  }

  /**
   * Print evaluation metrics
   */
  private printMetrics(metrics: EvaluationMetrics): void {
    console.log('\n' + '='.repeat(60));
    console.log('EVALUATION RESULTS');
    console.log('='.repeat(60));
    console.log(`Total Tests: ${metrics.totalTests}`);
    console.log(`Passed: ${metrics.passedTests} ✓`);
    console.log(`Failed: ${metrics.failedTests} ✗`);
    console.log(`Success Rate: ${(metrics.successRate * 100).toFixed(1)}%`);
    console.log(`Average Execution Time: ${metrics.averageExecutionTime.toFixed(2)}ms`);

    if (metrics.averageCodeQualityScore !== undefined) {
      console.log(`Average Code Quality: ${(metrics.averageCodeQualityScore * 100).toFixed(1)}%`);
    }

    console.log('\nResults by Difficulty:');
    const byDifficulty = this.groupByDifficulty(metrics.testResults);
    for (const [difficulty, cases] of Object.entries(byDifficulty)) {
      const passed = cases.filter(c => c.success).length;
      const rate = (passed / cases.length * 100).toFixed(1);
      console.log(`  ${difficulty}: ${passed}/${cases.length} (${rate}%)`);
    }
  }

  /**
   * Group results by difficulty
   */
  private groupByDifficulty(results: EvaluationResult[]): Record<string, EvaluationResult[]> {
    const groups: Record<string, EvaluationResult[]> = {};

    for (const result of results) {
      const testCase = testCases.find(tc => tc.id === result.testCaseId);
      if (testCase) {
        const difficulty = testCase.difficulty;
        if (!groups[difficulty]) {
          groups[difficulty] = [];
        }
        groups[difficulty].push(result);
      }
    }

    return groups;
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    await this.executor.cleanup();
  }
}
