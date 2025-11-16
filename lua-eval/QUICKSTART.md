# Quick Start Guide

Get started with the Lua Code Evaluation Framework in minutes!

## Installation

```bash
cd lua-eval
npm install
```

## Basic Usage

### 1. Run the Evaluation

```bash
npm run eval
```

This runs all 15 test cases with sample solutions and displays results.

### 2. View Results

Results are saved to `evaluation-results.json`:

```json
{
  "totalTests": 15,
  "passedTests": 15,
  "successRate": 1.0,
  "averageExecutionTime": 3.0,
  "testResults": [...]
}
```

## Adding Your First Custom Test Case

### Step 1: Create a Test Case

Edit `src/test-cases.ts` and add to the `testCases` array:

```typescript
{
  id: 'sum-array',
  description: 'Sum all numbers in an array',
  difficulty: 'easy',
  prompt: 'Write a Lua function called `sum_array` that takes a table of numbers and returns their sum.',
  testCode: `
    -- Test the sum_array function
    assert(sum_array({1, 2, 3}) == 6, "Should sum to 6")
    assert(sum_array({10, 20}) == 30, "Should sum to 30")
    assert(sum_array({}) == 0, "Empty array should sum to 0")
    print("All sum_array tests passed!")
  `,
  expectedBehavior: 'Should correctly sum all numbers in the array'
}
```

### Step 2: Add Sample Solution

Edit `src/runner.ts` and add to the `sampleSolutions` object:

```typescript
const sampleSolutions: Record<string, string> = {
  // ... existing solutions ...
  'sum-array': `
function sum_array(tbl)
  local total = 0
  for _, num in ipairs(tbl) do
    total = total + num
  end
  return total
end
  `,
};
```

### Step 3: Run the Evaluation

```bash
npm run eval
```

You'll see your new test case included in the results!

## Integrating with Real LLMs

### Option 1: OpenAI

```typescript
// src/runner.ts
import { generateCodeWithOpenAI } from './llm-integration-example.js';

const apiKey = process.env.OPENAI_API_KEY || '';

async function generateCode(testCase: LuaTestCase): Promise<string> {
  return generateCodeWithOpenAI(testCase, apiKey, 'gpt-4');
}
```

### Option 2: Anthropic Claude

```typescript
import { generateCodeWithAnthropic } from './llm-integration-example.js';

const apiKey = process.env.ANTHROPIC_API_KEY || '';

async function generateCode(testCase: LuaTestCase): Promise<string> {
  return generateCodeWithAnthropic(testCase, apiKey, 'claude-3-5-sonnet-20241022');
}
```

### Step 1: Set Up Environment

```bash
cp .env.example .env
# Edit .env and add your API keys
```

### Step 2: Run Evaluation

```bash
npm run eval
```

## Comparing Multiple Models

### Create a Comparison

Edit `src/comparison-runner.ts`:

```typescript
const models: ModelConfig[] = [
  {
    name: 'GPT-4',
    provider: 'openai',
    model: 'gpt-4',
    apiKey: process.env.OPENAI_API_KEY
  },
  {
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    model: 'claude-3-5-sonnet-20241022',
    apiKey: process.env.ANTHROPIC_API_KEY
  },
];
```

### Run Comparison

```bash
npm run compare
```

Results will show side-by-side performance:

```
Model Comparison Summary
----------------------------------------------------------------------
Model                    Success Rate   Avg Time (ms)  Code Quality
----------------------------------------------------------------------
GPT-4                    93.3%          45.20          85.2%
Claude 3.5 Sonnet        100.0%         38.50          92.3%

OVERALL WINNER: Claude 3.5 Sonnet
```

## Understanding Test Cases

### Test Case Structure

```typescript
{
  id: 'unique-id',           // Unique identifier
  description: 'What it does', // Short description
  difficulty: 'easy',        // easy | medium | hard
  prompt: '...',            // Instructions for the LLM
  testCode: '...',          // Lua code to validate the solution
  expectedBehavior: '...'   // What should happen
}
```

### Writing Good Test Code

Test code should:
1. Use `assert()` to verify correctness
2. Test edge cases
3. Print success message at the end

```lua
-- Good test code example
assert(my_function(1) == 2, "Should double the number")
assert(my_function(0) == 0, "Should handle zero")
assert(my_function(-5) == -10, "Should handle negative numbers")
print("All tests passed!")
```

## Common Patterns

### Testing Tables

```lua
local function tables_equal(t1, t2)
  if #t1 ~= #t2 then return false end
  for i = 1, #t1 do
    if t1[i] ~= t2[i] then return false end
  end
  return true
end

assert(tables_equal(my_function(), {1, 2, 3}), "Should return {1, 2, 3}")
```

### Testing String Output

```lua
local result = my_function("input")
assert(result == "expected output", "String mismatch")
```

### Testing Object Properties

```lua
local obj = MyClass:new("param")
assert(obj.property == "value", "Property should be set")
assert(obj:method() == "result", "Method should work")
```

## Tips & Best Practices

1. **Start Simple**: Begin with easy test cases and gradually increase complexity
2. **Test Edge Cases**: Include empty inputs, boundary values, negative numbers
3. **Clear Prompts**: Make prompts specific and unambiguous
4. **Timeout Settings**: Increase timeout for complex algorithms
5. **Rate Limiting**: Use `RateLimitedGenerator` when calling LLM APIs

## Troubleshooting

### Test Fails with "nil value"

The LLM didn't define the required function. Check:
- Prompt clarity
- Function name matches test expectations

### Execution Timeout

Increase timeout in evaluator config:

```typescript
const evaluator = new LuaCodeEvaluator({
  executionTimeout: 10000, // 10 seconds
});
```

### API Rate Limits

Use the rate limiter:

```typescript
import { RateLimitedGenerator } from './llm-integration-example.js';

const generator = new RateLimitedGenerator(20); // 20 requests/minute
```

## Next Steps

- Add more test cases covering your specific use cases
- Integrate with your preferred LLM provider
- Customize the code quality judge
- Build automated evaluation pipelines
- Create visualizations of results

## Resources

- [Lua Reference Manual](https://www.lua.org/manual/5.4/)
- [Wasmoon Documentation](https://github.com/ceifa/wasmoon)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

Happy evaluating! 🚀
