/**
 * Comparison Runner: Evaluate multiple LLMs side-by-side
 *
 * This script allows you to compare the Lua code generation capabilities
 * of different LLMs using the same test cases.
 */

import { LuaCodeEvaluator } from './evaluator.js';
import { LuaTestCase } from './test-cases.js';
import { EvaluationMetrics } from './types.js';

interface ModelConfig {
  name: string;
  provider: 'openai' | 'anthropic' | 'gemini' | 'mock';
  model: string;
  apiKey?: string;
}

interface ComparisonResult {
  modelName: string;
  metrics: EvaluationMetrics;
}

/**
 * Compare multiple models on the same test cases
 */
export class ModelComparison {
  private models: ModelConfig[];

  constructor(models: ModelConfig[]) {
    this.models = models;
  }

  /**
   * Run evaluation for all models
   */
  async runComparison(): Promise<ComparisonResult[]> {
    console.log('Starting Model Comparison');
    console.log('='.repeat(70));
    console.log(`Comparing ${this.models.length} models\n`);

    const results: ComparisonResult[] = [];

    for (const model of this.models) {
      console.log(`\n${'='.repeat(70)}`);
      console.log(`Evaluating: ${model.name} (${model.model})`);
      console.log('='.repeat(70));

      const evaluator = new LuaCodeEvaluator({
        useCodeQualityJudge: true,
        executionTimeout: 5000,
      });

      try {
        const codeGenerator = this.createGeneratorForModel(model);
        const metrics = await evaluator.evaluateAll(codeGenerator);

        results.push({
          modelName: model.name,
          metrics
        });
      } catch (error) {
        console.error(`Error evaluating ${model.name}:`, error);
      } finally {
        await evaluator.cleanup();
      }
    }

    this.printComparison(results);
    return results;
  }

  /**
   * Create a code generator function for a specific model
   */
  private createGeneratorForModel(model: ModelConfig): (testCase: LuaTestCase) => Promise<string> {
    return async (testCase: LuaTestCase): Promise<string> => {
      if (model.provider === 'mock') {
        // Use mock/sample solutions
        const { generateCode } = await import('./runner.js');
        return generateCode(testCase);
      }

      // For real LLM integrations, implement API calls here
      // Example:
      // const { generateCodeWithOpenAI } = await import('./llm-integration-example.js');
      // return generateCodeWithOpenAI(testCase, model.apiKey || '');

      throw new Error(`Provider ${model.provider} integration not implemented`);
    };
  }

  /**
   * Print comparison table
   */
  private printComparison(results: ComparisonResult[]): void {
    console.log('\n\n');
    console.log('='.repeat(70));
    console.log('COMPARISON RESULTS');
    console.log('='.repeat(70));

    // Summary table
    console.log('\n' + 'Model Comparison Summary'.padEnd(70));
    console.log('-'.repeat(70));
    console.log(
      'Model'.padEnd(25) +
      'Success Rate'.padEnd(15) +
      'Avg Time (ms)'.padEnd(15) +
      'Code Quality'
    );
    console.log('-'.repeat(70));

    for (const result of results) {
      const { modelName, metrics } = result;
      console.log(
        modelName.padEnd(25) +
        `${(metrics.successRate * 100).toFixed(1)}%`.padEnd(15) +
        metrics.averageExecutionTime.toFixed(2).padEnd(15) +
        (metrics.averageCodeQualityScore
          ? `${(metrics.averageCodeQualityScore * 100).toFixed(1)}%`
          : 'N/A')
      );
    }

    // Detailed breakdown by difficulty
    console.log('\n\nResults by Difficulty:');
    console.log('-'.repeat(70));

    const difficulties = ['easy', 'medium', 'hard'];
    for (const difficulty of difficulties) {
      console.log(`\n${difficulty.toUpperCase()}:`);
      for (const result of results) {
        const diffResults = this.getResultsByDifficulty(result.metrics, difficulty);
        console.log(
          `  ${result.modelName.padEnd(23)}: ${diffResults.passed}/${diffResults.total} (${diffResults.rate}%)`
        );
      }
    }

    // Winner announcement
    console.log('\n' + '='.repeat(70));
    const winner = this.determineWinner(results);
    console.log(`OVERALL WINNER: ${winner.modelName}`);
    console.log(`  Success Rate: ${(winner.metrics.successRate * 100).toFixed(1)}%`);
    if (winner.metrics.averageCodeQualityScore) {
      console.log(`  Code Quality: ${(winner.metrics.averageCodeQualityScore * 100).toFixed(1)}%`);
    }
    console.log('='.repeat(70));
  }

  /**
   * Get results for a specific difficulty level
   */
  private getResultsByDifficulty(metrics: EvaluationMetrics, difficulty: string): {
    passed: number;
    total: number;
    rate: string;
  } {
    const { testCases } = await import('./test-cases.js');
    const relevantCases = testCases.filter(tc => tc.difficulty === difficulty);
    const relevantResults = metrics.testResults.filter(r =>
      relevantCases.some(tc => tc.id === r.testCaseId)
    );

    const passed = relevantResults.filter(r => r.success).length;
    const total = relevantResults.length;
    const rate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';

    return { passed, total, rate };
  }

  /**
   * Determine the winning model based on success rate and code quality
   */
  private determineWinner(results: ComparisonResult[]): ComparisonResult {
    return results.reduce((best, current) => {
      // Primary: success rate
      if (current.metrics.successRate > best.metrics.successRate) {
        return current;
      }

      // Tiebreaker: code quality
      if (
        current.metrics.successRate === best.metrics.successRate &&
        (current.metrics.averageCodeQualityScore ?? 0) >
          (best.metrics.averageCodeQualityScore ?? 0)
      ) {
        return current;
      }

      return best;
    });
  }

  /**
   * Save comparison results to JSON
   */
  async saveResults(results: ComparisonResult[], filename: string = 'comparison-results.json'): Promise<void> {
    const fs = await import('fs/promises');
    await fs.writeFile(filename, JSON.stringify(results, null, 2));
    console.log(`\n✓ Comparison results saved to ${filename}`);
  }
}

/**
 * Example usage
 */
async function main() {
  const models: ModelConfig[] = [
    {
      name: 'Sample Solutions',
      provider: 'mock',
      model: 'mock-v1',
    },
    // Uncomment and configure to compare real models:
    // {
    //   name: 'GPT-4',
    //   provider: 'openai',
    //   model: 'gpt-4',
    //   apiKey: process.env.OPENAI_API_KEY
    // },
    // {
    //   name: 'Claude 3.5 Sonnet',
    //   provider: 'anthropic',
    //   model: 'claude-3-5-sonnet-20241022',
    //   apiKey: process.env.ANTHROPIC_API_KEY
    // },
    // {
    //   name: 'Gemini Pro',
    //   provider: 'gemini',
    //   model: 'gemini-pro',
    //   apiKey: process.env.GEMINI_API_KEY
    // },
  ];

  const comparison = new ModelComparison(models);
  const results = await comparison.runComparison();
  await comparison.saveResults(results);
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { ModelComparison, ModelConfig, ComparisonResult };
