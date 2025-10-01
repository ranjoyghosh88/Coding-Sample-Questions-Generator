import { z } from 'zod';

export const SupportedLanguage = z.enum(['javascript','python','java','typescript']);
export type SupportedLanguage = z.infer<typeof SupportedLanguage>;

export interface Solution {
  id: string;
  title: string;
  code: string;
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface QuestionPayload {
  id: string;
  language: SupportedLanguage;
  title: string;
  prompt: string;
  solutions: Solution[];
  tags: string[];
  createdAt: string;
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// A small curated library of questions and language-specific multi-solution templates.
export const Library = {
  "two-sum": {
    title: "Two Sum",
    prompt: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
    tags: ["array","hash-map"],
    solutions: {
      javascript: [
        {
          title: "Hash Map One Pass",
          code: `function twoSum(nums, target){
  const map = new Map();
  for (let i = 0; i < nums.length; i++){
    const need = target - nums[i];
    if (map.has(need)) return [map.get(need), i];
    map.set(nums[i], i);
  }
  return [-1, -1];
}`,
          approach: "Scan once, store value->index in a map and check complement.",
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)"
        },
        {
          title: "Brute Force",
          code: `function twoSum(nums, target){
  for (let i=0; i<nums.length; i++){
    for (let j=i+1; j<nums.length; j++){
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return [-1,-1];
}`,
          approach: "Check all pairs.",
          timeComplexity: "O(n^2)",
          spaceComplexity: "O(1)"
        }
      ],
      python: [
        {
          title: "Hash Map One Pass",
          code: `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return [-1, -1]`,
          approach: "Dictionary for complement lookup in one pass.",
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)"
        }
      ],
      java: [
        {
          title: "Hash Map One Pass",
          code: `import java.util.*;
class Solution {
  public int[] twoSum(int[] nums, int target) {
    Map<Integer,Integer> map = new HashMap<>();
    for (int i=0;i<nums.length;i++){
      int need = target - nums[i];
      if (map.containsKey(need)) return new int[]{ map.get(need), i };
      map.put(nums[i], i);
    }
    return new int[]{-1,-1};
  }
}`,
          approach: "HashMap for complement lookup.",
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)"
        }
      ],
      typescript: [
        {
          title: "Hash Map One Pass",
          code: `export function twoSum(nums: number[], target: number): [number, number]{
  const map = new Map<number, number>();
  for (let i=0;i<nums.length;i++){
    const need = target - nums[i];
    if (map.has(need)) return [map.get(need)!, i];
    map.set(nums[i], i);
  }
  return [-1,-1];
}`,
          approach: "Use Map with typed entries.",
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)"
        }
      ]
    }
  },
  "valid-parentheses": {
    title: "Valid Parentheses",
    prompt: "Given a string s containing brackets '()[]{}', determine if the input string is valid.",
    tags: ["stack","string"],
    solutions: {
      javascript: [
        {
          title: "Stack",
          code: `function isValid(s){
  const map = new Map([[')', '('], [']', '['], ['}', '{']]);
  const st = [];
  for (const ch of s){
    if (map.has(ch)){
      if (!st.length || st.pop() !== map.get(ch)) return false;
    } else {
      st.push(ch);
    }
  }
  return st.length === 0;
}`,
          approach: "Push opening, match on closing using stack.",
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)"
        }
      ],
      python: [
        {
          title: "Stack",
          code: `def is_valid(s: str) -> bool:
    pairs = {')':'(',']':'[','}':'{'}
    st = []
    for ch in s:
        if ch in pairs:
            if not st or st.pop() != pairs[ch]:
                return False
        else:
            st.append(ch)
    return len(st) == 0`,
          approach: "Use list as stack.",
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)"
        }
      ],
      java: [
        {
          title: "Stack",
          code: `import java.util.*;
class Solution {
  public boolean isValid(String s) {
    Map<Character,Character> m = Map.of(')', '(', ']', '[', '}', '{');
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()){
      if (m.containsKey(c)){
        if (st.isEmpty() || st.removeLast() != m.get(c)) return false;
      } else st.addLast(c);
    }
    return st.isEmpty();
  }
}`,
          approach: "Deque as stack.",
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)"
        }
      ],
      typescript: [
        {
          title: "Stack",
          code: `export function isValid(s: string): boolean{
  const map = new Map<string,string>([[")","("],["]","["],["}","{"]]);
  const st: string[] = [];
  for (const ch of s){
    if (map.has(ch)){
      if (!st.length || st.pop() !== map.get(ch)) return false;
    } else st.push(ch);
  }
  return st.length === 0;
}`,
          approach: "Typed stack approach.",
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)"
        }
      ]
    }
  }
} as const;

export function generateSample(language: SupportedLanguage): QuestionPayload {
  const keys = Object.keys(Library) as (keyof typeof Library)[];
  const pickKey = keys[Math.floor(Math.random()*keys.length)];
  const meta = Library[pickKey];
  const sols = (meta.solutions as any)[language] || [];
  return {
    id: uid(),
    language,
    title: meta.title,
    prompt: meta.prompt,
    solutions: sols.map((s: any) => ({
      id: uid(),
      title: s.title,
      code: s.code,
      approach: s.approach,
      timeComplexity: s.timeComplexity,
      spaceComplexity: s.spaceComplexity
    })),
    tags: meta.tags,
    createdAt: new Date().toISOString()
  };
}
