export const roles = {
  "Java Developer": [
    "java",
    "spring",
    "sql",
    "jpa",
    "junit",
    "rest",
    "git",
    "maven",
  ],
  "Frontend Developer": [
    "react",
    "javascript",
    "typescript",
    "html",
    "css",
    "accessibility",
    "git",
    "testing",
  ],
  "Backend Developer": [
    "sql",
    "rest",
    "api",
    "docker",
    "git",
    "redis",
    "testing",
    "linux",
  ],
  "AI Engineer": [
    "python",
    "numpy",
    "pandas",
    "pytorch",
    "tensorflow",
    "machine learning",
    "sql",
    "scikit-learn",
  ],
};
export const questions = {
  "Java Developer": [
    [
      "Two objects represent the same student ID. How would you make a HashSet treat them as one student?",
      "Override equals and hashCode using the same stable ID. Show how changing the ID after insertion can break lookup.",
    ],
    [
      "An expense tracker stores money as double. What can go wrong, and how would you fix it?",
      "Demonstrate a rounding issue. Use BigDecimal from strings or integer minor units and specify a rounding rule.",
    ],
    [
      "A Spring controller saves a record before checking the input. How would you redesign it?",
      "Validate the request DTO with @Valid, put business rules in a service and test a 400 response with no database write.",
    ],
    [
      "A Spring service calls its own @Transactional method. Why might rollback fail?",
      "Self-invocation can bypass the proxy. Move the boundary to a public service method called through the proxy.",
    ],
    [
      "Two threads update the same stock count. How do you prevent a lost update?",
      "Explain the read-modify-write race. For multiple servers use an atomic conditional update or versioned optimistic locking.",
    ],
    [
      "Fetching 50 orders issues 51 SQL queries. What would you investigate?",
      "Inspect SQL for lazy associations. Compare a fetch join with batch fetching and check the query count again.",
    ],
  ],
  "Frontend Developer": [
    [
      "Why does a React list sometimes show the wrong item after deletion?",
      "Explain reconciliation and stable keys. Show what happens to input state when an array index becomes the key.",
    ],
    [
      "How would you make a form usable with only a keyboard?",
      "Discuss labels, native controls, tab order, focus visibility and announcing validation errors.",
    ],
    [
      "A page looks fine on desktop but scrolls sideways on mobile. How do you debug it?",
      "Use responsive dev tools, inspect fixed widths and flex minimums, and retest long text.",
    ],
    [
      "Search results sometimes show an older query. How would you fix it?",
      "Explain request races. Abort the previous request or ignore stale responses and test reversed completion order.",
    ],
    [
      "Typing in a large table feels slow. How do you isolate the cause?",
      "Profile a keystroke. Check render counts, localize input state and consider windowing before measuring again.",
    ],
    [
      "How would you deliver a large dashboard on a slow network?",
      "Measure the waterfall, split route code, defer secondary requests and track user-visible loading time.",
    ],
  ],
  "Backend Developer": [
    [
      "What should a REST API return when a requested expense does not exist?",
      "Explain 404, a stable error body, access checks and how a client can respond.",
    ],
    [
      "How would you find duplicate email addresses in SQL?",
      "Use GROUP BY and HAVING COUNT(*) > 1. Agree on normalization before adding a unique constraint.",
    ],
    [
      "Why use a database transaction for a bank transfer?",
      "Describe debit and credit as one atomic operation. Discuss rollback and concurrent balance changes.",
    ],
    [
      "A client retries a payment after a timeout. How would you prevent duplicate charges?",
      "Use a client idempotency key with a unique constraint, store the result and handle concurrent retries.",
    ],
    [
      "How would you paginate a fast-changing feed without repeating items?",
      "Use a stable ordered cursor with a unique tie-breaker and a matching index. Explain what happens on inserts.",
    ],
    [
      "Your API slows down after caching is enabled. What would you measure?",
      "Measure cache hit rate, network overhead and tail latency. Consider expiry spikes and request coalescing.",
    ],
  ],
  "AI Engineer": [
    [
      "When could a model with 99% accuracy be useless?",
      "Give an imbalanced data example, compare a majority baseline and discuss precision and recall.",
    ],
    [
      "Why should you split data before fitting a scaler?",
      "Explain leakage. Fit preprocessing on training data and transform validation and test with those parameters.",
    ],
    [
      "How would you recognise overfitting during training?",
      "Compare training and validation loss over time. Discuss early stopping and a held-out test set.",
    ],
    [
      "How would you validate a sensor model that predicts future failures?",
      "Use a time-based split, prevent leakage from future readings and measure warning lead time.",
    ],
    [
      "A deployed classifier starts missing rare faults. How would you investigate?",
      "Check pipeline changes and drift, compare recent labeled recall and revisit thresholds against failure costs.",
    ],
    [
      "How would you choose between two retrieval systems?",
      "Build a representative query set, label relevance and compare recall at k and latency by query type.",
    ],
  ],
};
export const behavioral = [
  [
    "Tell me about a bug you initially misunderstood. What changed your mind?",
    "Walk through the symptom, your first hypothesis, the evidence and the regression test.",
  ],
  [
    "Describe a time you had to cut scope to meet a deadline.",
    "Name the constraint, the feature you deferred, who agreed and the result.",
  ],
  [
    "How did you handle a disagreement about a technical choice?",
    "Explain both options, the evidence you collected and how the team reached a decision.",
  ],
  [
    "Tell me about a project you would design differently today.",
    "Identify one trade-off and its impact. Explain how you would measure improvement.",
  ],
];
export const quiz = [
  [
    "Which Java collection enforces unique elements?",
    ["HashSet", "ArrayList", "LinkedList", "ArrayDeque"],
    0,
    "A Set rejects duplicates according to its equality rules.",
  ],
  [
    "Which SQL clause filters groups after aggregation?",
    ["WHERE", "HAVING", "ORDER BY", "JOIN"],
    1,
    "HAVING can test aggregate values such as COUNT(*).",
  ],
  [
    "Which response indicates a successful creation?",
    ["401", "204", "201", "409"],
    2,
    "201 Created indicates a new resource.",
  ],
  [
    "What is the worst-case time for binary search on a sorted array?",
    ["O(n)", "O(log n)", "O(1)", "O(n²)"],
    1,
    "Each comparison cuts the search interval roughly in half.",
  ],
  [
    "Which structure suits a queue of tasks processed in arrival order?",
    ["Stack", "Heap", "FIFO queue", "Hash table"],
    2,
    "First in, first out preserves arrival order.",
  ],
  [
    "Which Java keyword prevents reassignment of a local variable?",
    ["static", "private", "volatile", "final"],
    3,
    "A final reference may still point to a mutable object.",
  ],
  [
    "Which join keeps every row of the left table?",
    ["LEFT JOIN", "INNER JOIN", "CROSS JOIN with an empty table", "RIGHT JOIN"],
    0,
    "Missing right-hand matches become NULL.",
  ],
  [
    "Which metric measures the fraction of actual positives found?",
    ["Precision", "Specificity", "Recall", "Accuracy"],
    2,
    "Recall equals true positives divided by all actual positives.",
  ],
  [
    "Which HTTP method is defined as idempotent?",
    ["POST", "PUT", "CONNECT", "PATCH"],
    1,
    "Repeating the same PUT has the same intended effect on the resource.",
  ],
  [
    "What makes a React list key useful?",
    [
      "Random on each render",
      "Equal to list length",
      "A CSS class",
      "Stable across renders",
    ],
    3,
    "A stable identity lets React match items after reordering.",
  ],
];
export const problems = [
  [
    "First unique letter",
    "Return the index of the first non-repeating lowercase English letter, or -1.",
    '"level" → 2     "abba" → -1     "" → -1',
    "int firstUnique(String s)",
    `int[] counts = new int[26];
for (char c : s.toCharArray()) counts[c - 'a']++;
for (int i = 0; i < s.length(); i++) {
    if (counts[s.charAt(i) - 'a'] == 1) return i;
}
return -1;`,
    "Count first, then scan in original order. O(n) time and a fixed counter array. The character array copy uses O(n) space.",
  ],
  [
    "Move zeroes",
    "Move all zeroes to the end in place. Preserve the order of all other numbers.",
    "[0,3,0,1] → [3,1,0,0]     [] → []",
    "void moveZeroes(int[] nums)",
    `int write = 0;
for (int n : nums) {
    if (n != 0) nums[write++] = n;
}
while (write < nums.length) nums[write++] = 0;`,
    "The write index never overtakes the read position. O(n) time, O(1) extra space.",
  ],
  [
    "Pair sum",
    "Return true if two different positions in an integer array sum to the target.",
    "[3,3], 6 → true     [3], 6 → false",
    "boolean pair(int[] nums, int target)",
    `var seen = new java.util.HashSet<Long>();
for (int n : nums) {
    if (seen.contains((long) target - n)) return true;
    seen.add((long) n);
}
return false;`,
    "Check before inserting so an element cannot pair with itself. Expected O(n) time and O(n) space.",
  ],
];
