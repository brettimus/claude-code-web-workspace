/**
 * Test cases for evaluating LLM-generated Lua code
 * Each test case includes:
 * - id: unique identifier
 * - description: what the code should do
 * - prompt: the instruction given to the LLM
 * - testCode: Lua code to verify the implementation works
 * - expectedBehavior: description of expected behavior
 */

export interface LuaTestCase {
  id: string;
  description: string;
  prompt: string;
  testCode: string;
  expectedBehavior: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export const testCases: LuaTestCase[] = [
  {
    id: 'factorial',
    description: 'Compute factorial of a number',
    difficulty: 'easy',
    prompt: 'Write a Lua function called `factorial` that takes a non-negative integer n and returns n!. For example, factorial(5) should return 120.',
    testCode: `
-- Test the factorial function
assert(factorial(0) == 1, "factorial(0) should be 1")
assert(factorial(1) == 1, "factorial(1) should be 1")
assert(factorial(5) == 120, "factorial(5) should be 120")
assert(factorial(10) == 3628800, "factorial(10) should be 3628800")
print("All factorial tests passed!")
    `,
    expectedBehavior: 'Should correctly compute factorials for n >= 0'
  },

  {
    id: 'fibonacci',
    description: 'Generate Fibonacci sequence',
    difficulty: 'easy',
    prompt: 'Write a Lua function called `fibonacci` that takes a positive integer n and returns the nth Fibonacci number. The sequence starts with 1, 1, 2, 3, 5, 8, ...',
    testCode: `
-- Test the fibonacci function
assert(fibonacci(1) == 1, "fibonacci(1) should be 1")
assert(fibonacci(2) == 1, "fibonacci(2) should be 1")
assert(fibonacci(3) == 2, "fibonacci(3) should be 2")
assert(fibonacci(7) == 13, "fibonacci(7) should be 13")
assert(fibonacci(10) == 55, "fibonacci(10) should be 55")
print("All fibonacci tests passed!")
    `,
    expectedBehavior: 'Should return correct Fibonacci numbers'
  },

  {
    id: 'palindrome',
    description: 'Check if string is palindrome',
    difficulty: 'easy',
    prompt: 'Write a Lua function called `is_palindrome` that takes a string and returns true if it reads the same forwards and backwards (ignoring case), false otherwise.',
    testCode: `
-- Test the palindrome function
assert(is_palindrome("racecar") == true, "racecar should be palindrome")
assert(is_palindrome("Racecar") == true, "Racecar should be palindrome")
assert(is_palindrome("hello") == false, "hello should not be palindrome")
assert(is_palindrome("A") == true, "A should be palindrome")
assert(is_palindrome("ab") == false, "ab should not be palindrome")
print("All palindrome tests passed!")
    `,
    expectedBehavior: 'Should correctly identify palindromes (case-insensitive)'
  },

  {
    id: 'reverse-table',
    description: 'Reverse a Lua table',
    difficulty: 'easy',
    prompt: 'Write a Lua function called `reverse_table` that takes a table (array) and returns a new table with elements in reverse order.',
    testCode: `
-- Test the reverse_table function
local function tables_equal(t1, t2)
  if #t1 ~= #t2 then return false end
  for i = 1, #t1 do
    if t1[i] ~= t2[i] then return false end
  end
  return true
end

assert(tables_equal(reverse_table({1, 2, 3}), {3, 2, 1}), "Should reverse {1,2,3}")
assert(tables_equal(reverse_table({5}), {5}), "Should handle single element")
assert(tables_equal(reverse_table({"a", "b", "c"}), {"c", "b", "a"}), "Should work with strings")
print("All reverse_table tests passed!")
    `,
    expectedBehavior: 'Should return a new table with elements in reverse order'
  },

  {
    id: 'word-count',
    description: 'Count words in a string',
    difficulty: 'medium',
    prompt: 'Write a Lua function called `word_count` that takes a string and returns a table where keys are words and values are their frequencies.',
    testCode: `
-- Test the word_count function
local result = word_count("hello world hello")
assert(result["hello"] == 2, "hello should appear 2 times")
assert(result["world"] == 1, "world should appear 1 time")

local result2 = word_count("the quick brown fox jumps over the lazy dog")
assert(result2["the"] == 2, "the should appear 2 times")
assert(result2["fox"] == 1, "fox should appear 1 time")
print("All word_count tests passed!")
    `,
    expectedBehavior: 'Should count word frequencies correctly'
  },

  {
    id: 'bubble-sort',
    description: 'Implement bubble sort',
    difficulty: 'medium',
    prompt: 'Write a Lua function called `bubble_sort` that takes a table of numbers and returns a new table with elements sorted in ascending order using the bubble sort algorithm.',
    testCode: `
-- Test the bubble_sort function
local function tables_equal(t1, t2)
  if #t1 ~= #t2 then return false end
  for i = 1, #t1 do
    if t1[i] ~= t2[i] then return false end
  end
  return true
end

assert(tables_equal(bubble_sort({5, 2, 8, 1, 9}), {1, 2, 5, 8, 9}), "Should sort numbers")
assert(tables_equal(bubble_sort({3, 3, 1}), {1, 3, 3}), "Should handle duplicates")
assert(tables_equal(bubble_sort({1}), {1}), "Should handle single element")
print("All bubble_sort tests passed!")
    `,
    expectedBehavior: 'Should sort numbers in ascending order'
  },

  {
    id: 'prime-check',
    description: 'Check if number is prime',
    difficulty: 'medium',
    prompt: 'Write a Lua function called `is_prime` that takes a positive integer and returns true if it is prime, false otherwise.',
    testCode: `
-- Test the is_prime function
assert(is_prime(2) == true, "2 should be prime")
assert(is_prime(3) == true, "3 should be prime")
assert(is_prime(4) == false, "4 should not be prime")
assert(is_prime(17) == true, "17 should be prime")
assert(is_prime(20) == false, "20 should not be prime")
assert(is_prime(1) == false, "1 should not be prime")
print("All is_prime tests passed!")
    `,
    expectedBehavior: 'Should correctly identify prime numbers'
  },

  {
    id: 'binary-search',
    description: 'Implement binary search',
    difficulty: 'medium',
    prompt: 'Write a Lua function called `binary_search` that takes a sorted table of numbers and a target value, returning the index of the target (1-based) or -1 if not found.',
    testCode: `
-- Test the binary_search function
local sorted = {1, 3, 5, 7, 9, 11, 13}
assert(binary_search(sorted, 7) == 4, "Should find 7 at index 4")
assert(binary_search(sorted, 1) == 1, "Should find 1 at index 1")
assert(binary_search(sorted, 13) == 7, "Should find 13 at index 7")
assert(binary_search(sorted, 6) == -1, "Should return -1 for missing element")
print("All binary_search tests passed!")
    `,
    expectedBehavior: 'Should find elements in sorted array using binary search'
  },

  {
    id: 'deep-copy',
    description: 'Deep copy a table',
    difficulty: 'hard',
    prompt: 'Write a Lua function called `deep_copy` that creates a deep copy of a table, including nested tables.',
    testCode: `
-- Test the deep_copy function
local original = {a = 1, b = {c = 2, d = {e = 3}}}
local copy = deep_copy(original)

-- Modify copy
copy.b.d.e = 999

assert(original.b.d.e == 3, "Original should not be affected")
assert(copy.b.d.e == 999, "Copy should be modified")
assert(copy.a == 1, "Top level should be copied")
print("All deep_copy tests passed!")
    `,
    expectedBehavior: 'Should create independent deep copy of nested tables'
  },

  {
    id: 'merge-tables',
    description: 'Merge two sorted tables',
    difficulty: 'medium',
    prompt: 'Write a Lua function called `merge_sorted` that takes two sorted tables and returns a new sorted table containing all elements from both.',
    testCode: `
-- Test the merge_sorted function
local function tables_equal(t1, t2)
  if #t1 ~= #t2 then return false end
  for i = 1, #t1 do
    if t1[i] ~= t2[i] then return false end
  end
  return true
end

assert(tables_equal(merge_sorted({1, 3, 5}, {2, 4, 6}), {1, 2, 3, 4, 5, 6}), "Should merge evenly")
assert(tables_equal(merge_sorted({1, 2, 3}, {4, 5}), {1, 2, 3, 4, 5}), "Should handle different sizes")
assert(tables_equal(merge_sorted({}, {1, 2}), {1, 2}), "Should handle empty table")
print("All merge_sorted tests passed!")
    `,
    expectedBehavior: 'Should merge two sorted tables maintaining order'
  },

  {
    id: 'matrix-transpose',
    description: 'Transpose a matrix',
    difficulty: 'medium',
    prompt: 'Write a Lua function called `transpose` that takes a 2D table (matrix) and returns its transpose.',
    testCode: `
-- Test the transpose function
local matrix = {{1, 2, 3}, {4, 5, 6}}
local result = transpose(matrix)

assert(result[1][1] == 1 and result[1][2] == 4, "First row should be {1, 4}")
assert(result[2][1] == 2 and result[2][2] == 5, "Second row should be {2, 5}")
assert(result[3][1] == 3 and result[3][2] == 6, "Third row should be {3, 6}")
assert(#result == 3 and #result[1] == 2, "Dimensions should be 3x2")
print("All transpose tests passed!")
    `,
    expectedBehavior: 'Should correctly transpose a 2D matrix'
  },

  {
    id: 'class-person',
    description: 'Create a Person class',
    difficulty: 'hard',
    prompt: 'Create a Person class in Lua with properties name and age, and a method greet() that returns "Hello, my name is [name] and I am [age] years old."',
    testCode: `
-- Test the Person class
local person = Person:new("Alice", 30)
assert(person.name == "Alice", "Name should be Alice")
assert(person.age == 30, "Age should be 30")
assert(person:greet() == "Hello, my name is Alice and I am 30 years old.", "Greet should work correctly")

local person2 = Person:new("Bob", 25)
assert(person2:greet() == "Hello, my name is Bob and I am 25 years old.", "Second instance should work")
print("All Person class tests passed!")
    `,
    expectedBehavior: 'Should create working class with properties and methods'
  },

  {
    id: 'unique-elements',
    description: 'Get unique elements from table',
    difficulty: 'easy',
    prompt: 'Write a Lua function called `unique` that takes a table and returns a new table with only unique elements (no duplicates).',
    testCode: `
-- Test the unique function
local function has_element(tbl, elem)
  for _, v in ipairs(tbl) do
    if v == elem then return true end
  end
  return false
end

local result = unique({1, 2, 2, 3, 1, 4})
assert(#result == 4, "Should have 4 unique elements")
assert(has_element(result, 1) and has_element(result, 2) and has_element(result, 3) and has_element(result, 4), "Should contain 1,2,3,4")

local result2 = unique({"a", "b", "a", "c"})
assert(#result2 == 3, "Should have 3 unique elements")
print("All unique tests passed!")
    `,
    expectedBehavior: 'Should return table with only unique elements'
  },

  {
    id: 'gcd',
    description: 'Calculate greatest common divisor',
    difficulty: 'medium',
    prompt: 'Write a Lua function called `gcd` that calculates the greatest common divisor of two positive integers using the Euclidean algorithm.',
    testCode: `
-- Test the gcd function
assert(gcd(48, 18) == 6, "gcd(48, 18) should be 6")
assert(gcd(100, 50) == 50, "gcd(100, 50) should be 50")
assert(gcd(17, 19) == 1, "gcd(17, 19) should be 1")
assert(gcd(270, 192) == 6, "gcd(270, 192) should be 6")
print("All gcd tests passed!")
    `,
    expectedBehavior: 'Should calculate GCD correctly using Euclidean algorithm'
  },

  {
    id: 'map-filter',
    description: 'Implement map and filter functions',
    difficulty: 'hard',
    prompt: 'Write two Lua functions: `map` that applies a function to each element of a table, and `filter` that keeps only elements where a predicate function returns true.',
    testCode: `
-- Test map and filter functions
local numbers = {1, 2, 3, 4, 5}

local doubled = map(numbers, function(x) return x * 2 end)
assert(#doubled == 5 and doubled[1] == 2 and doubled[5] == 10, "map should double numbers")

local evens = filter(numbers, function(x) return x % 2 == 0 end)
assert(#evens == 2 and evens[1] == 2 and evens[2] == 4, "filter should keep even numbers")

print("All map and filter tests passed!")
    `,
    expectedBehavior: 'Should implement functional map and filter operations'
  }
];
