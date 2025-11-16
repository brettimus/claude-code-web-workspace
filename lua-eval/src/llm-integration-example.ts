/**
 * Example: How to integrate with real LLM APIs
 *
 * This file demonstrates how to replace the mock code generator
 * with actual LLM API calls for OpenAI, Anthropic, or other providers.
 */

import { LuaTestCase } from './test-cases.js';

// ============================================================================
// OpenAI Integration Example
// ============================================================================

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function generateCodeWithOpenAI(
  testCase: LuaTestCase,
  apiKey: string,
  model: string = 'gpt-4'
): Promise<string> {
  const messages: OpenAIMessage[] = [
    {
      role: 'system',
      content: 'You are an expert Lua programmer. Generate clean, efficient Lua code based on the user\'s requirements. Return ONLY the code without any explanations or markdown formatting.'
    },
    {
      role: 'user',
      content: testCase.prompt
    }
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 1000
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI API error: ${error}`);
  }

  const data: OpenAIResponse = await response.json();
  const code = data.choices[0].message.content;

  return extractLuaCode(code);
}

// ============================================================================
// Anthropic Claude Integration Example
// ============================================================================

interface AnthropicResponse {
  content: Array<{
    text: string;
  }>;
}

export async function generateCodeWithAnthropic(
  testCase: LuaTestCase,
  apiKey: string,
  model: string = 'claude-3-5-sonnet-20241022'
): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are an expert Lua programmer. Generate clean, efficient Lua code for the following requirement. Return ONLY the code without any explanations.\n\n${testCase.prompt}`
        }
      ]
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Anthropic API error: ${error}`);
  }

  const data: AnthropicResponse = await response.json();
  const code = data.content[0].text;

  return extractLuaCode(code);
}

// ============================================================================
// Google Gemini Integration Example
// ============================================================================

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

export async function generateCodeWithGemini(
  testCase: LuaTestCase,
  apiKey: string,
  model: string = 'gemini-pro'
): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are an expert Lua programmer. Generate clean, efficient Lua code for the following requirement. Return ONLY the code without any explanations.\n\n${testCase.prompt}`
              }
            ]
          }
        ]
      })
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${error}`);
  }

  const data: GeminiResponse = await response.json();
  const code = data.candidates[0].content.parts[0].text;

  return extractLuaCode(code);
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Extract Lua code from LLM response
 * Handles markdown code blocks and other formatting
 */
function extractLuaCode(response: string): string {
  // Remove markdown code blocks
  let code = response.trim();

  // Check for lua code block
  const luaBlockMatch = code.match(/```lua\n([\s\S]*?)\n```/);
  if (luaBlockMatch) {
    return luaBlockMatch[1].trim();
  }

  // Check for generic code block
  const codeBlockMatch = code.match(/```\n([\s\S]*?)\n```/);
  if (codeBlockMatch) {
    return codeBlockMatch[1].trim();
  }

  // Return as-is if no code blocks found
  return code;
}

// ============================================================================
// Usage Example
// ============================================================================

/**
 * Example usage in runner.ts:
 *
 * import { generateCodeWithOpenAI } from './llm-integration-example.js';
 *
 * const apiKey = process.env.OPENAI_API_KEY || '';
 *
 * async function generateCode(testCase: LuaTestCase): Promise<string> {
 *   return generateCodeWithOpenAI(testCase, apiKey);
 * }
 *
 * // Then use with evaluator
 * const metrics = await evaluator.evaluateAll(generateCode);
 */

// ============================================================================
// Batch Evaluation with Rate Limiting
// ============================================================================

export class RateLimitedGenerator {
  private requestsPerMinute: number;
  private lastRequestTime: number = 0;

  constructor(requestsPerMinute: number = 60) {
    this.requestsPerMinute = requestsPerMinute;
  }

  private async waitForRateLimit(): Promise<void> {
    const minInterval = (60 * 1000) / this.requestsPerMinute;
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;

    if (timeSinceLastRequest < minInterval) {
      const waitTime = minInterval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    this.lastRequestTime = Date.now();
  }

  async generate(
    testCase: LuaTestCase,
    apiKey: string,
    provider: 'openai' | 'anthropic' | 'gemini' = 'openai'
  ): Promise<string> {
    await this.waitForRateLimit();

    switch (provider) {
      case 'openai':
        return generateCodeWithOpenAI(testCase, apiKey);
      case 'anthropic':
        return generateCodeWithAnthropic(testCase, apiKey);
      case 'gemini':
        return generateCodeWithGemini(testCase, apiKey);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }
}
