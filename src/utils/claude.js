import { db } from "./storage.js";

const SOLUTION_BANK = {
  "Two Sum": {
    hint: "Instead of checking every pair in O(n²), store each visited number's index in a Hash Map and check whether (target - num) is already present.",
    solution: `1) Plain English Approach
Iterate once through the array while keeping a hash map of {value: index}. For each element x, compute complement = target - x. If complement is in the map, return [map[complement], i].

2) Python Code
\`\`\`python
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        comp = target - x
        if comp in seen:
            return [seen[comp], i]
        seen[x] = i
    return []
\`\`\`

3) Complexity
Time: O(n) single pass · Space: O(n) for the hash map.

4) 30-Second Interview Pitch
"A brute-force nested loop costs O(n²). By trading O(n) space for a hash map of seen values, we look up each element's complement in O(1) average time and solve it in one O(n) pass."`,
  },
  "Valid Anagram": {
    hint: "Two strings are anagrams if and only if they have the exact same character frequency counts (and identical length).",
    solution: `1) Plain English Approach
First check if lengths differ. Then count character frequencies with a fixed 26-slot array or hash map, incrementing for string s and decrementing for string t.

2) Python Code
\`\`\`python
from collections import Counter

def is_anagram(s: str, t: str) -> bool:
    return len(s) == len(t) and Counter(s) == Counter(t)
\`\`\`

3) Complexity
Time: O(n) · Space: O(1) bounded by alphabet size (26 lowercase letters).

4) 30-Second Interview Pitch
"Sorting takes O(n log n), so instead we compare character frequency tables in O(n) time and O(1) alphabet-bounded space after a quick length guard."`,
  },
};

function generateStructuredResponse(prompt, system = "") {
  const p = prompt.toLowerCase();

  // 1. Daily study plan (TodayPage)
  if (p.includes("morning:") && p.includes("today's goal:")) {
    const roleMatch = system.match(/Role:\s*([^.]+)/i);
    const weakMatch = system.match(/Weakest:\s*([^.]+)/i);
    const targetMatch = system.match(/Target:\s*([^.]+)/i);
    const role = (roleMatch?.[1] || "SDE").trim();
    const weak = (weakMatch?.[1] || "Arrays & Hashing").trim();
    const co = (targetMatch?.[1] || "Product & Service Tech").split(",")[0].trim() || "Top Tech";

    return `⏰ MORNING: 45 min focused study on ${weak} — work through 2 pattern problems without looking at editorial solutions.
🌞 AFTERNOON: 35 min timed implementation + complexity dry-run tailored for ${co} (${role} round).
🌙 EVENING: 20 min core CS revision (SQL joins, indexing & OS concurrency) + log streak notes.
🎯 TODAY'S GOAL: Complete 2 ${weak} problems cleanly with written O(t)/O(s) trade-offs.
⚠️ PRIORITY: Do not skip writing out edge cases (empty input, duplicates, single-element) before running code.`;
  }

  // 2. Company News & Opportunities (News.jsx)
  if (p.includes("vacancies & hiring") || p.includes("search the web right now")) {
    const coMatch = prompt.match(/about\s+([A-Za-z0-9 &._-]+?)\s+\(past/i);
    const co = (coMatch?.[1] || "Tech Companies").trim();
    return `🔥 VACANCIES & HIRING — ${co}
• Entry-Level / University Graduate Software Engineering & Analyst Tracks: Monitor the official ${co} Careers portal for off-campus and early-career batches (B.Tech CS / AIML / IT, CGPA ≥ 7.0 recommended).
• Preparation Focus: Online coding assessment (Arrays, Strings, Trees, SQL) followed by 2 technical + 1 behavioral STAR round.

🏆 HACKATHONS & COMPETITIONS
• Check Unstop, HackerEarth, and official ${co} engineering challenges for student innovation tracks and hiring hackathons.
• Action item: Keep 1 deployed full-stack or ML project ready with reproducible README metrics.

📜 FREE CERTIFICATIONS & COURSES
• Official developer learning paths (Cloud foundations, Python for Data Science, SQL, and Generative AI fundamentals).

📢 KEY HIRING & PREPARATION SIGNALS
• Interviewers increasingly test practical debugging, system trade-offs, and verified project ownership over memorized boilerplate.
• Tip: Add an optional Anthropic API key in Settings anytime to switch from curated offline briefings to live web-search queries.`;
  }

  // 3. Interview approach evaluation (DSA.jsx -> Explain tab)
  if (p.includes("student explained approach to")) {
    const probMatch = prompt.match(/approach to "([^"]+)":\s*"([\s\S]*)"/i);
    const title = probMatch?.[1] || "this problem";
    const ans = (probMatch?.[2] || "").trim();
    const hasComplexity = /o\s*\(/i.test(ans);
    const hasEdge = /edge|empty|null|duplicate|bound|single/i.test(ans);
    const words = ans.split(/\s+/).filter(Boolean).length;
    const score = Math.min(9, Math.max(4, 4 + (words > 20 ? 2 : 0) + (hasComplexity ? 2 : 0) + (hasEdge ? 1 : 0)));

    return `Score: ${score}/10 for "${title}"

• What's strong: ${words > 20 ? "Clear step-by-step walkthrough of your data flow." : "Concise starting intuition."} ${hasComplexity ? "Good job explicitly stating Big-O complexity." : ""}
• What to tighten: ${!hasComplexity ? "Explicitly state both Time O(?) and Space O(?) complexity before coding. " : ""}${!hasEdge ? "Call out edge cases (empty input, duplicates, boundary constraints) upfront." : "Walk through a 3-element dry run out loud to prove correctness."}
• Crisp Interview Opening: "I'll first validate boundary inputs, use an auxiliary structure to avoid redundant scans, and achieve optimal time-space balance."`;
  }

  // 4. Full solution request (DSA.jsx -> Solution tab)
  if (p.includes("full solution for")) {
    const m = prompt.match(/full solution for "([^"]+)"/i);
    const title = m?.[1] || "Algorithmic Problem";
    if (SOLUTION_BANK[title]) return SOLUTION_BANK[title].solution;
    return `1) Plain English Approach for "${title}"
Identify the core invariant (sliding window, hash lookup, two-pointer, recursion/DP, or BFS/DFS). Maintain state incrementally so you don't recompute overlapping subproblems.

2) Python Template
\`\`\`python
def solve(data):
    if not data:
        return None
    # Track invariant / state across linear or structured traversal
    state = {}
    for idx, item in enumerate(data):
        state[item] = idx
    return state
\`\`\`

3) Complexity
Target optimal Time O(n) or O(n log n) depending on sorting/heap needs; document auxiliary Space O(n) vs O(1).

4) 30-Second Interview Pitch
"Start by stating brute-force complexity, pinpoint the repeated work, introduce the hash/window/tree invariant that eliminates it, and verify on a boundary test case."`;
  }

  // 5. Socratic hint (DSA.jsx -> Attempt tab)
  const m = prompt.match(/problem:\s*"([^"]+)"\s*\(([^)]+)\)/i);
  const title = m?.[1] || "this problem";
  const concept = m?.[2] || "the core data structure";
  if (SOLUTION_BANK[title]) return SOLUTION_BANK[title].hint;
  return `Think about how ${concept} lets you avoid re-scanning elements you've already processed in "${title}". What minimum state do you need to remember at index i to make an O(1) or O(log n) decision?`;
}

export async function claude(prompt, system, web = false) {
  const apiKey = db.get("anthropic_api_key", "") || import.meta.env?.VITE_ANTHROPIC_API_KEY || "";

  if (apiKey) {
    try {
      const body = {
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      };
      if (system) body.system = system;
      if (web) body.tools = [{ type: "web_search_20250305", name: "web_search" }];
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (!d.error && Array.isArray(d.content)) {
        return d.content.filter((c) => c.type === "text").map((c) => c.text).join("");
      }
    } catch {
      // Fall back cleanly to built-in coaching engine
    }
  }

  await new Promise((res) => setTimeout(res, 260));
  return generateStructuredResponse(prompt, system);
}
