# Lua Code Evaluation Framework

A comprehensive TypeScript-based evaluation framework for testing LLM capabilities in generating Lua code. This framework uses Wasmoon (WebAssembly-based Lua interpreter) to safely execute and evaluate generated code.

## Features

- **Safe Execution Environment**: Uses Wasmoon to run Lua code in a sandboxed WebAssembly environment
- **Comprehensive Test Suite**: 15+ non-trivial test cases covering various Lua programming concepts
- **Automated Metrics**: Tracks success rate, execution time, and code quality
- **LLM-as-Judge**: Optional code quality assessment based on best practices
- **Type-Safe**: Built with TypeScript for robust type checking
- **Extensible**: Easy to add new test cases and evaluation criteria

## Project Structure

```
lua-eval/
├── src/
│   ├── evaluator.ts           # Main evaluation orchestrator
│   ├── lua-executor.ts         # Wasmoon-based Lua execution engine
│   ├── code-quality-judge.ts   # LLM-as-judge implementation
│   ├── test-cases.ts           # Test case definitions
│   ├── types.ts                # TypeScript type definitions
│   └── runner.ts               # Example runner with sample solutions
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

```bash
npm install
```

## Usage

### Running the Evaluation

```bash
npm run eval
```

This will:
1. Execute all test cases with the sample solutions
2. Run each Lua code snippet in the Wasmoon sandbox
3. Validate outputs against test assertions
4. Generate metrics and save results to `evaluation-results.json`

### Development Mode

```bash
npm run dev
```

Runs the evaluator in watch mode for development.

### Build

```bash
npm run build
```

Compiles TypeScript to JavaScript in the `dist/` directory.

## Test Cases

The framework includes 15 test cases covering:

### Easy Difficulty
- Factorial computation
- Fibonacci sequence
- Palindrome checking
- Table reversal
- Unique elements

### Medium Difficulty
- Word frequency counting
- Bubble sort implementation
- Prime number checking
- Binary search
- Table merging
- Matrix transpose
- GCD calculation

### Hard Difficulty
- Deep table copying
- Person class with OOP
- Map and filter functions

## Evaluation Metrics

The framework tracks:

- **Success Rate**: Percentage of tests that execute without errors
- **Execution Time**: Average time to execute code
- **Code Quality Score**: Optional LLM-based assessment (0-1 scale)
- **Results by Difficulty**: Performance breakdown by test difficulty

### Sample Output

```
EVALUATION RESULTS
============================================================
Total Tests: 15
Passed: 14 ✓
Failed: 1 ✗
Success Rate: 93.3%
Average Execution Time: 12.45ms
Average Code Quality: 78.5%

Results by Difficulty:
  easy: 5/5 (100.0%)
  medium: 7/8 (87.5%)
  hard: 2/2 (100.0%)
```

## Customization

### Adding New Test Cases

Edit `src/test-cases.ts` and add a new entry to the `testCases` array:

```typescript
{
  id: 'my-test',
  description: 'Description of what the code should do',
  difficulty: 'medium',
  prompt: 'Instruction for the LLM to generate code',
  testCode: `
    -- Lua code to test the implementation
    assert(my_function(input) == expected, "Error message")
    print("Test passed!")
  `,
  expectedBehavior: 'Expected behavior description'
}
```

### Integrating with LLM APIs

Replace the mock `generateCode` function in `src/runner.ts` with actual LLM API calls:

```typescript
async function generateCode(testCase: LuaTestCase): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a Lua programming expert.' },
        { role: 'user', content: testCase.prompt }
      ]
    })
  });

  const data = await response.json();
  return extractCode(data.choices[0].message.content);
}
```

### Configuring the Evaluator

```typescript
const evaluator = new LuaCodeEvaluator({
  useCodeQualityJudge: true,    // Enable/disable code quality assessment
  executionTimeout: 5000,        // Maximum execution time in ms
  modelName: 'gpt-4',           // LLM model for code quality judge
  apiKey: process.env.API_KEY   // API key for LLM calls
});
```

## Architecture

### Execution Flow

1. **Test Case Selection**: Load test cases from `test-cases.ts`
2. **Code Generation**: Generate Lua code (via LLM or samples)
3. **Execution**: Run code in Wasmoon sandbox with test assertions
4. **Quality Assessment**: Optionally evaluate code quality
5. **Metrics Calculation**: Aggregate results and compute statistics
6. **Reporting**: Display results and save to JSON

### Safety Features

- **Sandboxed Execution**: Code runs in WebAssembly, isolated from host system
- **Timeout Protection**: Prevents infinite loops with configurable timeout
- **Error Handling**: Gracefully captures and reports runtime errors
- **Output Capture**: Custom print function captures all output

## Performance Considerations

- Average execution time: ~10-50ms per test case
- Memory-safe: Wasmoon handles cleanup automatically
- Concurrent execution: Can be extended for parallel test execution
- Scalable: Handles hundreds of test cases efficiently

## Future Enhancements

- [ ] Parallel test execution
- [ ] Integration with multiple LLM providers (OpenAI, Anthropic, etc.)
- [ ] Advanced LLM-as-judge with actual API calls
- [ ] Performance profiling and memory usage tracking
- [ ] Web dashboard for visualizing results
- [ ] Continuous evaluation pipeline
- [ ] Test case difficulty calibration
- [ ] Code coverage analysis for generated solutions

## Dependencies

- **wasmoon**: WebAssembly Lua VM for safe code execution
- **typescript**: Type-safe development
- **tsx**: TypeScript execution engine
- **zod**: Runtime type validation
- **evalite**: Evaluation framework (deprecated, can be replaced)

## License

MIT

## Contributing

Contributions welcome! Please feel free to:
- Add new test cases
- Improve code quality assessment
- Enhance metrics and reporting
- Add LLM provider integrations
