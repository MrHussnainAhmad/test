import type {
  SectionId,
  SubjectDefinition,
  TopicGroup,
  TopicItem,
} from "@/types/syllabus";

type RawTopic = [topicId: string, title: string, mcqFocus: string];
type RawGroup = { title: string; topics: RawTopic[] };
type RawSubject = Omit<SubjectDefinition, "groups"> & { groups: RawGroup[] };

function buildSubject(raw: RawSubject): SubjectDefinition {
  let topicOrder = 1;
  const groups: TopicGroup[] = raw.groups.map((g, gIdx) => ({
    groupTitle: g.title,
    groupOrder: gIdx + 1,
    topics: g.topics.map(([topicId, title, mcqFocus]) => ({
      topicId,
      subjectSlug: raw.slug,
      section: raw.section,
      groupTitle: g.title,
      groupOrder: gIdx + 1,
      order: topicOrder++,
      title,
      mcqFocus,
    })),
  }));
  return {
    slug: raw.slug,
    order: raw.order,
    name: raw.name,
    shortName: raw.shortName,
    section: raw.section,
    creditHours: raw.creditHours,
    prerequisites: raw.prerequisites,
    sectionWeightPct: raw.sectionWeightPct,
    partAWeightPct: raw.partAWeightPct,
    weightLabel: raw.weightLabel,
    pdfPage: raw.pdfPage,
    sourceNote: raw.sourceNote,
    officialOutline: raw.officialOutline,
    clos: raw.clos,
    groups,
  };
}

export const RAW_SUBJECTS: RawSubject[] = [
  // ───────────────────────── SECTION I: COMPUTING CORE ─────────────────────────
  {
    slug: "programming-fundamentals",
    order: 1,
    name: "Programming Fundamentals",
    shortName: "PF",
    section: "section-1",
    creditHours: "4 (3-3)",
    prerequisites: "None",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 27,
    officialOutline:
      "Introduction to problem solving, a brief review of Von-Neumann architecture, Introduction to programming, role of compiler and linker, introduction to algorithms, basic data types and variables, input/output constructs, arithmetic, comparison and logical operators, conditional statements and execution flow for conditional statements, repetitive statements and execution flow for repetitive statements, lists and their memory organization, multi-dimensional lists, introduction to modular programming, function definition and calling, stack rolling and unrolling, string and string operations, pointers/references, static and dynamic memory allocation, File I/O operations.",
    clos: [
      "CLO-1: Understand basic problem solving steps and logic constructs (C2)",
      "CLO-2: Apply basic programming concepts (C3)",
      "CLO-3: Design and implement algorithms to solve real world problems (C3)",
    ],
    groups: [
      {
        title: "Foundations & Compilation",
        topics: [
          ["pf-problem-solving", "Introduction to problem solving", "Steps: problem definition, analysis, design, coding, testing, debugging."],
          ["pf-von-neumann", "Brief review of Von-Neumann architecture", "Stored-program concept, CPU, ALU, control unit, memory, I/O, fetch-decode-execute."],
          ["pf-intro-programming", "Introduction to programming", "High-level vs low-level languages, syntax vs semantic vs runtime errors."],
          ["pf-compiler-linker", "Role of compiler and linker", "Preprocessing, compilation to object code, linking libraries, compile-time vs link-time errors."],
          ["pf-intro-algorithms", "Introduction to algorithms", "Algorithm properties (finiteness, definiteness, input/output), pseudocode and flowcharts."],
        ],
      },
      {
        title: "Data Types, I/O & Operators",
        topics: [
          ["pf-data-types-vars", "Basic data types and variables", "64-bit assumptions: int=4B, double=8B, pointer=8B; overflow, casting, integer division bugs."],
          ["pf-io-constructs", "Input/output constructs", "Standard stdin/stdout, formatted I/O, buffering, newline handling."],
          ["pf-operators", "Arithmetic, comparison and logical operators", "Precedence, associativity, short-circuit evaluation (&&, ||), modulo with negatives."],
        ],
      },
      {
        title: "Control Flow",
        topics: [
          ["pf-conditionals", "Conditional statements and execution flow", "if/else-if/else, switch fall-through, dangling else, tracing branch outputs."],
          ["pf-loops", "Repetitive statements and execution flow", "for, while, do-while, break/continue, off-by-one errors, nested loop iteration counts."],
        ],
      },
      {
        title: "Lists, Functions & Strings",
        topics: [
          ["pf-lists-memory", "Lists and their memory organization", "Contiguous array layout, zero-based indexing, address formula base + i * sizeof(type)."],
          ["pf-multidim-lists", "Multi-dimensional lists", "Row-major vs column-major memory layout, 2D index arithmetic, nested traversal."],
          ["pf-modular-programming", "Introduction to modular programming", "Cohesion, separation of concerns, headers vs source files, scope and lifetime."],
          ["pf-functions", "Function definition and calling", "Pass-by-value vs pass-by-reference, default args, return types, variable shadowing."],
          ["pf-stack-rolling", "Stack rolling and unrolling", "Call stack frames, activation records, LIFO push/pop, stack overflow in recursion."],
          ["pf-strings", "String and string operations", "Null-terminated C strings vs immutable strings, length, slicing, comparison, concatenation."],
        ],
      },
      {
        title: "Memory & File I/O",
        topics: [
          ["pf-pointers-references", "Pointers and references", "Dereferencing, pointer arithmetic (scales by element size), dangling/null pointers, aliasing."],
          ["pf-memory-allocation", "Static and dynamic memory allocation", "Stack vs heap lifetime, malloc/new vs free/delete, memory leaks, double free."],
          ["pf-file-io", "File I/O operations", "Text vs binary modes (r/w/a), EOF checks, file pointers, closing streams to flush buffers."],
        ],
      },
    ],
  },

  {
    slug: "object-oriented-programming",
    order: 2,
    name: "Object Oriented Programming",
    shortName: "OOP",
    section: "section-1",
    creditHours: "4 (3-3)",
    prerequisites: "Programming Fundamentals",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 28,
    officialOutline:
      "Introduction to object oriented design, history and advantages of object oriented design, introduction to object oriented programming concepts, classes, objects, data encapsulation, constructors, destructors, access modifiers, const vs non-const functions, static data members & functions, function overloading, operator overloading, identification of classes and their relationships, composition, aggregation, inheritance, multiple inheritance, polymorphism, abstract classes and interfaces, generic programming concepts, function & class templates, standard template library, object streams, data and object serialization using object streams, exception handling.",
    clos: [
      "CLO-1: Understand principles of object oriented paradigm (C2)",
      "CLO-2: Identify the objects & their relationships to build object oriented solution (C3)",
      "CLO-3: Model a solution for a given problem using object oriented principles (C3)",
      "CLO-4: Examine an object oriented solution (C4)",
    ],
    groups: [
      {
        title: "OOP Foundations & Classes",
        topics: [
          ["oop-ood-intro", "Introduction, history and advantages of object-oriented design", "Procedural vs OOP paradigm, modularity, maintainability, reuse."],
          ["oop-concepts", "Introduction to OOP concepts", "Four pillars: encapsulation, abstraction, inheritance, polymorphism."],
          ["oop-classes-objects", "Classes and objects", "Blueprint vs instance, state/behavior, memory footprint per object, this/self pointer."],
          ["oop-encapsulation", "Data encapsulation", "Information hiding, invariants via private fields and validated getters/setters."],
          ["oop-constructors-destructors", "Constructors and destructors", "Default, parameterized, copy constructor, shallow vs deep copy, destruction order."],
          ["oop-access-modifiers", "Access modifiers", "public, protected, private visibility across class, derived class, and external code."],
        ],
      },
      {
        title: "Class Members & Overloading",
        topics: [
          ["oop-const-functions", "Const vs non-const functions", "const methods promise not to mutate object state; callable on const objects/refs."],
          ["oop-static-members", "Static data members and functions", "Shared per-class state, no this pointer in static methods, initialization rules."],
          ["oop-function-overloading", "Function overloading", "Compile-time polymorphism by parameter count/types; return type alone cannot overload."],
          ["oop-operator-overloading", "Operator overloading", "Custom operator semantics, member vs friend functions, which operators cannot be overloaded."],
        ],
      },
      {
        title: "Relationships & Inheritance",
        topics: [
          ["oop-class-relationships", "Identification of classes and their relationships", "Association, dependency, aggregation, composition, inheritance (is-a vs has-a)."],
          ["oop-composition-aggregation", "Composition and aggregation", "Strong ownership/shared lifetime (composition) vs weak reference (aggregation)."],
          ["oop-inheritance", "Inheritance", "Single, multilevel, hierarchical inheritance; base constructor call order; slicing."],
          ["oop-multiple-inheritance", "Multiple inheritance", "Diamond problem, virtual inheritance resolution, ambiguity in base members."],
        ],
      },
      {
        title: "Polymorphism & Abstraction",
        topics: [
          ["oop-polymorphism", "Polymorphism", "Static (overloading) vs dynamic (overriding/virtual/vtable) dispatch; virtual destructor."],
          ["oop-abstract-interfaces", "Abstract classes and interfaces", "Pure virtual functions, cannot instantiate directly, contract vs partial implementation."],
        ],
      },
      {
        title: "Generics, Serialization & Exceptions",
        topics: [
          ["oop-generic-programming", "Generic programming concepts", "Type-independent algorithms and containers, compile-time type safety."],
          ["oop-templates", "Function and class templates", "Template instantiation, type deduction, specialization, Java generics vs C++ templates."],
          ["oop-stl", "Standard Template Library", "Containers (vector, list, map, set), iterators, algorithms, complexity guarantees."],
          ["oop-object-streams", "Object streams", "Byte/character vs object streams, stream chaining, reading/writing structured objects."],
          ["oop-serialization", "Data and object serialization using object streams", "Marshaling/unmarshaling state, transient fields, version compatibility."],
          ["oop-exception-handling", "Exception handling", "try/catch/finally, stack unwinding, catch ordering (derived before base), checked vs unchecked."],
        ],
      },
    ],
  },

  {
    slug: "database-systems",
    order: 3,
    name: "Database Systems",
    shortName: "DBMS",
    section: "section-1",
    creditHours: "4 (3-3)",
    prerequisites: "None",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 29,
    officialOutline:
      "Basic database concepts, Database approach vs. file based system, database architecture, three level schema architecture, data independence, relational data model, attributes, schemas, tuples, domains, relation instances, keys of relations, integrity constraints, relational algebra, selection, projection, Cartesian product, types of joins, normalization, functional dependencies, normal forms, entity relationship model, entity sets, attributes, relationship, entity-relationship diagrams, Structured Query Language (SQL), Joins and sub-queries in SQL, Grouping and aggregation in SQL, concurrency control, database backup and recovery, indexes, NoSQL systems.",
    clos: [
      "CLO-1: Explain fundamental database concepts (C2)",
      "CLO-2: Design conceptual, logical and physical database schemas using different data models (C5)",
      "CLO-3: Identify functional dependencies and resolve database anomalies by normalizing database tables (C2)",
      "CLO-4: Use Structured Query Language (SQL) for database definition and manipulation in any DBMS (C4)",
    ],
    groups: [
      {
        title: "Database Foundations",
        topics: [
          ["db-basic-concepts", "Basic database concepts", "Data vs information, metadata/catalog, DBMS roles, OLTP vs OLAP basics."],
          ["db-vs-file-system", "Database approach vs. file-based system", "Redundancy, inconsistency, isolation, atomicity, concurrent access, security anomalies."],
        ],
      },
      {
        title: "Database Architecture",
        topics: [
          ["db-architecture", "Database architecture", "1-tier, 2-tier, and 3-tier client-server DBMS architecture and components."],
          ["db-three-level-schema", "Three-level schema architecture", "External (view), conceptual (logical), internal (physical) schemas and mappings."],
          ["db-data-independence", "Data independence", "Logical vs physical data independence and which schema change affects which level."],
        ],
      },
      {
        title: "Relational Data Model",
        topics: [
          ["db-relational-model", "Relational data model (attributes, schemas, tuples, domains, relation instances)", "Degree (columns) vs cardinality (rows), schema vs instance, atomic domain values."],
          ["db-keys-relations", "Keys of relations", "Superkey, candidate key, primary key, alternate key, foreign key, composite key."],
          ["db-integrity-constraints", "Integrity constraints", "Domain, entity integrity (PK not null), referential integrity (FK rules: CASCADE, SET NULL)."],
        ],
      },
      {
        title: "Relational Algebra",
        topics: [
          ["db-relational-algebra", "Relational algebra (selection, projection, Cartesian product)", "σ (rows), π (columns, drops duplicates), × (degree adds, cardinality multiplies), set ops."],
          ["db-types-of-joins", "Types of joins", "Theta join, equi-join, natural join, inner vs left/right/full outer joins, self-join."],
        ],
      },
      {
        title: "Normalization",
        topics: [
          ["db-normalization", "Normalization", "Insert, update, delete anomalies; lossless-join and dependency-preserving decomposition."],
          ["db-functional-dependencies", "Functional dependencies", "X -> Y, trivial vs non-trivial, Armstrong's axioms, attribute closure, minimal cover."],
          ["db-normal-forms", "Normal forms", "1NF (atomic), 2NF (no partial dep), 3NF (no transitive dep), BCNF (LHS is superkey)."],
        ],
      },
      {
        title: "Entity-Relationship Modeling",
        topics: [
          ["db-er-model", "Entity-relationship model (entity sets, attributes, relationships)", "Strong vs weak entities, simple/composite/multivalued/derived attributes, participation."],
          ["db-er-diagrams", "Entity-relationship diagrams", "Cardinality ratios (1:1, 1:N, M:N), mapping ER diagrams to relational tables."],
        ],
      },
      {
        title: "SQL, Transactions, Indexing & NoSQL",
        topics: [
          ["db-sql", "Structured Query Language (SQL)", "DDL, DML, DCL, TCL; NULL three-valued logic, DISTINCT, ORDER BY, WHERE filtering."],
          ["db-sql-joins-subqueries", "Joins and sub-queries in SQL", "INNER/LEFT/RIGHT/FULL joins, correlated vs uncorrelated subqueries, EXISTS vs IN."],
          ["db-sql-grouping-aggregation", "Grouping and aggregation in SQL", "COUNT(*) vs COUNT(col), SUM/AVG/MIN/MAX, GROUP BY rules, WHERE vs HAVING."],
          ["db-concurrency-control", "Concurrency control", "ACID properties, dirty/non-repeatable/phantom reads, 2PL, deadlocks, isolation levels."],
          ["db-backup-recovery", "Database backup and recovery", "Write-Ahead Logging (WAL), undo/redo, checkpoints, full/incremental/differential backups."],
          ["db-indexes", "Indexes", "Clustered vs unclustered, B/B+ tree vs hash index, write overhead vs read speedup."],
          ["db-nosql", "NoSQL systems", "Key-value, document, column-family, graph stores; CAP theorem, choosing SQL vs NoSQL."],
        ],
      },
    ],
  },

  {
    slug: "data-structures",
    order: 4,
    name: "Data Structures",
    shortName: "DS",
    section: "section-1",
    creditHours: "4 (3-3)",
    prerequisites: "Programming Fundamentals",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 30,
    officialOutline:
      "Abstract data types, complexity analysis, Big Oh notation, Stacks (linked lists and array implementations), Recursion and analyzing recursive algorithms, divide and conquer algorithms, Sorting algorithms (selection, insertion, merge, quick, bubble, heap, shell, radix, bucket), queue, dequeuer, priority queues (linked and array implementations of queues), linked list & its various types, sorted linked list, searching an unsorted array, binary search for sorted arrays, hashing and indexing, open addressing and chaining, trees and tree traversals, binary search trees, heaps, M-way tress, balanced trees, graphs, breadth-first and depth-first traversal, topological order, shortest path, adjacency matrix and adjacency list implementations, memory management and garbage collection.",
    clos: [
      "CLO-1: Implement various data structures and their algorithms and apply them in implementing simple applications (C3)",
      "CLO-2: Analyze simple algorithms and determine their complexities (C4)",
      "CLO-3: Apply the knowledge of data structure to other application domains (C3)",
      "CLO-4: Design new data structures and algorithms to solve problems (C6)",
    ],
    groups: [
      {
        title: "Foundations & Complexity",
        topics: [
          ["ds-adt", "Abstract data types", "Interface/operations vs underlying implementation; separating contract from storage."],
          ["ds-complexity-big-o", "Complexity analysis and Big-O notation", "Growth rates O(1), O(log n), O(n), O(n log n), O(n²); time vs space complexity."],
          ["ds-recursion", "Recursion and analyzing recursive algorithms", "Base case, recursive step, call stack depth, recurrence tree/time analysis."],
          ["ds-divide-conquer", "Divide and conquer algorithms", "Split, solve subproblems, combine; typical T(n) = aT(n/b) + f(n) behavior."],
        ],
      },
      {
        title: "Linear Structures",
        topics: [
          ["ds-stacks", "Stacks (linked list and array implementations)", "LIFO push/pop/peek O(1), postfix/prefix eval, balanced parentheses, undo."],
          ["ds-queues", "Queue (linked list and array implementations)", "FIFO enqueue/dequeue O(1), circular array modulo arithmetic, front/rear pointers."],
          ["ds-deque", "Deque — double-ended queue", "Insert/delete at both ends in O(1); monotonic deque sliding-window use cases."],
          ["ds-priority-queues", "Priority queues", "Sorted/unsorted array vs linked list vs binary heap operation costs."],
          ["ds-linked-lists", "Linked list and its various types", "Singly, doubly, circular linked lists; O(1) insert/delete at known node vs O(n) access."],
          ["ds-sorted-linked-list", "Sorted linked list", "Ordered insertion O(n), search still O(n) due to no random access."],
        ],
      },
      {
        title: "Searching & Sorting",
        topics: [
          ["ds-linear-search", "Searching an unsorted array", "Best O(1), average/worst O(n), sentinel optimization, works on any order."],
          ["ds-binary-search", "Binary search for sorted arrays", "Requires sorted random-access array; O(log n), mid overflow fix lo + (hi - lo)/2."],
          ["ds-elementary-sorts", "Sorting: bubble, selection and insertion sort", "O(n²) worst case; stability, adaptiveness (insertion O(n) on nearly sorted), swaps."],
          ["ds-merge-quick-sort", "Sorting: merge sort and quick sort", "Merge O(n log n) stable O(n) space; Quick avg O(n log n), worst O(n²), in-place."],
          ["ds-heap-shell-sort", "Sorting: heap sort and shell sort", "Heap O(n log n) in-place unstable; Shell gap sequence, sub-quadratic practical speed."],
          ["ds-radix-bucket-sort", "Sorting: radix sort and bucket sort", "Non-comparison sorts, O(d(n+k)) / O(n+k) average, stability and key range limits."],
        ],
      },
      {
        title: "Hashing",
        topics: [
          ["ds-hashing-indexing", "Hashing and indexing", "Hash function properties, load factor α = n/m, average O(1) lookup vs O(n) worst."],
          ["ds-collision-resolution", "Open addressing and chaining", "Separate chaining vs linear/quadratic probing & double hashing, clustering, tombstones."],
        ],
      },
      {
        title: "Trees & Heaps",
        topics: [
          ["ds-trees-traversals", "Trees and tree traversals", "Root, height, degree, leaves; preorder, inorder, postorder, level-order traversals."],
          ["ds-bst", "Binary search trees", "Inorder yields sorted order; search/insert/delete avg O(log n), skewed worst O(n)."],
          ["ds-heaps", "Heaps", "Complete binary tree array indices (2i+1, 2i+2); build-heap O(n), insert/extract O(log n)."],
          ["ds-mway-trees", "M-way trees", "Multi-way search trees, B-tree / B+ tree disk-block optimization and node branching."],
          ["ds-balanced-trees", "Balanced trees", "AVL balance factors (-1,0,+1) and LL/RR/LR/RL rotations; Red-Black properties."],
        ],
      },
      {
        title: "Graphs & Memory",
        topics: [
          ["ds-graphs-representations", "Graphs: adjacency matrix and adjacency list implementations", "Space O(V²) vs O(V+E), edge lookup O(1) vs O(deg), sparse vs dense graph choice."],
          ["ds-bfs-dfs", "Breadth-first and depth-first traversal", "BFS uses queue (unweighted shortest path); DFS uses stack/recursion (cycles, SCCs)."],
          ["ds-topological-order", "Topological order", "Only valid on DAGs; Kahn's in-degree BFS and DFS finish-time reverse ordering."],
          ["ds-shortest-path", "Shortest path", "BFS (unweighted), Dijkstra (non-negative weights), Bellman-Ford (negative weights)."],
          ["ds-memory-gc", "Memory management and garbage collection", "Reference counting (cycles leak), mark-and-sweep, generational GC, fragmentation."],
        ],
      },
    ],
  },

  {
    slug: "information-security",
    order: 5,
    name: "Information Security",
    shortName: "InfoSec",
    section: "section-1",
    creditHours: "3 (2-3)",
    prerequisites: "None",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 31,
    officialOutline:
      "Information security foundations, security design principles; security mechanisms, symmetric and asymmetric cryptography, encryption, hash functions, digital signatures, key management, authentication and access control; software security, vulnerabilities and protections, malware, database security; network security, firewalls, intrusion detection; security policies, policy formation and enforcement, risk assessment, cybercrime, law and ethics in information security, privacy and anonymity of data.",
    clos: [
      "CLO-1: Explain key concepts of information security such as design principles, cryptography, risk management, and ethics (C2)",
      "CLO-2: Discuss legal, ethical, and professional issues in information security (A2)",
      "CLO-3: Apply various security and risk management tools for achieving information security and privacy (C3)",
      "CLO-4: Identify appropriate techniques to tackle and solve problems in the discipline of information security (C4)",
    ],
    groups: [
      {
        title: "Foundations & Principles",
        topics: [
          ["is-foundations", "Information security foundations", "CIA triad (Confidentiality, Integrity, Availability), threats, vulnerabilities, exploits."],
          ["is-design-principles", "Security design principles", "Least privilege, defense in depth, fail-safe defaults, complete mediation, separation of duty."],
          ["is-mechanisms", "Security mechanisms", "Prevention, detection, deterrence, recovery, audit/logging, accountability."],
        ],
      },
      {
        title: "Cryptography & Access Control",
        topics: [
          ["is-crypto-encryption", "Symmetric and asymmetric cryptography & encryption", "AES (shared key, fast) vs RSA/ECC (key pair, slow); hybrid TLS encryption; key count n(n-1)/2."],
          ["is-hash-functions", "Hash functions", "One-way, preimage/collision resistance, integrity checks, salting & slow hashes for passwords."],
          ["is-digital-signatures", "Digital signatures", "Sign hash with sender private key, verify with public key: integrity + auth + non-repudiation."],
          ["is-key-management", "Key management", "Diffie-Hellman key exchange, PKI, Certificate Authorities (CA), X.509 certs, revocation (CRL/OCSP)."],
          ["is-auth-access-control", "Authentication and access control", "Auth factors (MFA), authN vs authZ, DAC, MAC, RBAC, ABAC models."],
        ],
      },
      {
        title: "Software & Database Security",
        topics: [
          ["is-software-security", "Software security, vulnerabilities and protections", "Buffer overflow, SQL injection (parameterized queries), XSS, CSRF, input validation."],
          ["is-malware", "Malware", "Virus, worm, Trojan, ransomware, spyware, rootkit behaviors and propagation differences."],
          ["is-database-security", "Database security", "SQLi defense, least-privilege DB roles, encryption at rest/in transit, auditing, inference."],
        ],
      },
      {
        title: "Network Security",
        topics: [
          ["is-network-security", "Network security", "MitM, sniffing, spoofing, DoS/DDoS, TLS/HTTPS, VPN/IPsec concepts."],
          ["is-firewalls", "Firewalls", "Packet filtering (stateless) vs stateful inspection vs proxy/application firewall & WAF."],
          ["is-intrusion-detection", "Intrusion detection", "IDS (alerts) vs IPS (blocks); signature-based vs anomaly-based; NIDS vs HIDS; false positives."],
        ],
      },
      {
        title: "Policies, Risk, Law & Privacy",
        topics: [
          ["is-policies", "Security policies, policy formation and enforcement", "Policy vs standard vs procedure vs guideline; acceptable use, incident response lifecycle."],
          ["is-risk-assessment", "Risk assessment", "Risk = Likelihood × Impact; SLE, ARO, ALE formulas; accept, mitigate, transfer, avoid."],
          ["is-cybercrime-law-ethics", "Cybercrime, law and ethics in information security", "Cybercrime categories, responsible disclosure, intellectual property, professional codes."],
          ["is-privacy-anonymity", "Privacy and anonymity of data", "PII protection, anonymization vs pseudonymization, k-anonymity, data minimization."],
        ],
      },
    ],
  },

  {
    slug: "artificial-intelligence",
    order: 6,
    name: "Artificial Intelligence",
    shortName: "AI",
    section: "section-1",
    creditHours: "3 (2-3)",
    prerequisites: "Object Oriented Programming",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 32,
    officialOutline:
      "An Introduction to Artificial Intelligence and its applications towards Knowledge Based Systems; Introduction to Reasoning and Knowledge Representation, Problem Solving by Searching (Informed searching, Uninformed searching, Heuristics, Local searching, Min-max algorithm, Alpha beta pruning, Game-playing); Case Studies: General Problem Solver, Eliza, Student, Macsyma; Learning from examples; ANN and Natural Language Processing; Recent trends in AI and applications of AI algorithms. Python programming language will be used to explore and illustrate various issues and techniques in Artificial Intelligence.",
    clos: [
      "CLO-1: Understand the fundamental constructs of Python programming language (C2)",
      "CLO-2: Understand key concepts in the field of artificial intelligence (C2)",
      "CLO-3: Implement artificial intelligence techniques and case studies (C3)",
    ],
    groups: [
      {
        title: "Foundations & Knowledge Representation",
        topics: [
          ["ai-intro-kbs", "Introduction to AI and Knowledge-Based Systems", "Intelligent agents, PEAS, environment types, knowledge base + inference engine."],
          ["ai-reasoning-kr", "Reasoning and Knowledge Representation", "Propositional vs first-order logic, forward vs backward chaining, semantic networks, frames."],
        ],
      },
      {
        title: "Problem Solving by Searching",
        topics: [
          ["ai-uninformed-search", "Uninformed searching", "BFS, DFS, UCS, DLS, IDS: completeness, optimality, time and space complexity."],
          ["ai-informed-heuristics", "Informed searching and heuristics", "Greedy best-first vs A* (f=g+h); admissible (tree) vs consistent (graph) heuristics."],
          ["ai-local-search", "Local searching", "Hill climbing, local maxima/plateaus/ridges, simulated annealing, genetic algorithms."],
          ["ai-minmax-game-playing", "Game-playing and Min-max algorithm", "Zero-sum adversarial trees, MAX/MIN nodes, terminal utility, complexity O(b^m)."],
          ["ai-alpha-beta-pruning", "Alpha-beta pruning", "Pruning condition α ≥ β, exact same result as Minimax, move ordering cuts to O(b^(m/2))."],
        ],
      },
      {
        title: "Classic AI Case Studies",
        topics: [
          ["ai-case-studies", "Case Studies: General Problem Solver, ELIZA, STUDENT, MACSYMA", "GPS means-ends analysis, ELIZA pattern matching, STUDENT word algebra, MACSYMA symbolic math."],
        ],
      },
      {
        title: "Learning, Neural Networks & NLP",
        topics: [
          ["ai-learning-examples", "Learning from examples", "Supervised/unsupervised/RL, decision trees (entropy/info gain), overfitting, precision/recall."],
          ["ai-ann", "Artificial Neural Networks (ANN)", "Perceptron, weights/bias, activation functions (ReLU, sigmoid), backpropagation, gradient descent."],
          ["ai-nlp", "Natural Language Processing (NLP)", "Tokenization, stemming/lemmatization, bag-of-words, TF-IDF, ambiguity, language models."],
        ],
      },
      {
        title: "Trends & Python",
        topics: [
          ["ai-recent-trends", "Recent trends in AI and applications of AI algorithms", "LLMs, generative AI, hallucinations, bias/fairness, explainability, human-in-the-loop limits."],
          ["ai-python-for-ai", "Python programming constructs for AI techniques", "Lists/dicts/sets, comprehensions, mutability bugs, default mutable args, recursion/iteration."],
        ],
      },
    ],
  },

  {
    slug: "computer-networks",
    order: 7,
    name: "Computer Networks",
    shortName: "CN",
    section: "section-1",
    creditHours: "3 (2-3)",
    prerequisites: "None",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 33,
    officialOutline:
      "Introduction and protocols architecture, basic concepts of networking, network topologies, layered architecture, physical layer functionality, data link layer functionality, multiple access techniques, circuit switching and packet switching, LAN technologies, wireless networks, MAC addressing, networking devices, network layer protocols, IPv4 and IPv6, IP addressing, sub netting, CIDR, routing protocols, transport layer protocols, ports and sockets, connection establishment, flow and congestion control, application layer protocols, latest trends in computer networks.",
    clos: [
      "CLO-1: Describe the key terminologies and technologies of computer networks (C2)",
      "CLO-2: Explain the services and functions provided by each layer in the Internet protocol stack (C2)",
      "CLO-3: Identify various internetworking devices and protocols and their functions in a networking (C4)",
      "CLO-4: Analyze working and performance of key technologies, algorithms and protocols (C4)",
      "CLO-5: Build Computer Network on various Topologies (P3)",
    ],
    groups: [
      {
        title: "Networking Foundations",
        topics: [
          ["cn-intro-protocols", "Introduction and protocols architecture", "Protocol syntax/semantics/timing, encapsulation/decapsulation, delay formulas (L/R, d/s)."],
          ["cn-basic-concepts", "Basic concepts of networking", "LAN/MAN/WAN, bandwidth vs throughput vs latency, simplex/half/full-duplex, RTT."],
          ["cn-topologies", "Network topologies", "Bus, star, ring, mesh (n(n-1)/2 links), hybrid; fault tolerance and cabling cost."],
          ["cn-layered-architecture", "Layered architecture", "OSI 7 layers vs TCP/IP 4/5 layers; PDU names (bits, frames, packets, segments)."],
        ],
      },
      {
        title: "Physical & Data Link Layers",
        topics: [
          ["cn-physical-layer", "Physical layer functionality", "Guided vs unguided media, signaling/encoding, Nyquist & Shannon capacity basics."],
          ["cn-data-link-layer", "Data link layer functionality", "Framing, error detection (parity, checksum, CRC), Hamming distance, ARQ (Stop-and-Wait, GBN, SR)."],
          ["cn-multiple-access", "Multiple access techniques", "TDMA/FDMA/CDMA, ALOHA, CSMA/CD (Ethernet), CSMA/CA (Wi-Fi hidden terminal)."],
          ["cn-switching", "Circuit switching and packet switching", "Dedicated path vs store-and-forward, statistical multiplexing, queuing delay."],
          ["cn-lan-wireless", "LAN technologies and wireless networks", "Ethernet 802.3, VLANs, Wi-Fi 802.11 modes, attenuation, interference, mobility."],
          ["cn-mac-devices", "MAC addressing and networking devices", "48-bit MAC, ARP, repeater/hub (L1), bridge/switch (L2), router (L3), collision vs broadcast domain."],
        ],
      },
      {
        title: "Network Layer",
        topics: [
          ["cn-network-layer-protocols", "Network layer protocols", "IP forwarding vs routing, ICMP, NAT/PAT, DHCP, fragmentation & MTU."],
          ["cn-ipv4-ipv6", "IPv4 and IPv6", "32-bit vs 128-bit addressing, header simplification, zero compression, dual-stack/tunneling."],
          ["cn-ip-addressing", "IP addressing", "Classful legacy vs private RFC1918 ranges, loopback, network vs broadcast address."],
          ["cn-subnetting-cidr", "Subnetting and CIDR", "Prefix /n masks, usable hosts 2^(32-n) - 2, VLSM, longest-prefix matching, route aggregation."],
          ["cn-routing-protocols", "Routing protocols", "Distance-vector (RIP, Bellman-Ford) vs link-state (OSPF, Dijkstra) vs path-vector (BGP)."],
        ],
      },
      {
        title: "Transport Layer",
        topics: [
          ["cn-transport-protocols", "Transport layer protocols", "TCP (reliable, ordered, byte stream) vs UDP (lightweight, datagram, DNS/streaming)."],
          ["cn-ports-sockets", "Ports and sockets", "Well-known ports (80, 443, 53, 22, 25), socket tuple (srcIP, srcPort, dstIP, dstPort, proto)."],
          ["cn-connection-establishment", "Connection establishment", "TCP 3-way handshake (SYN, SYN-ACK, ACK), 4-way FIN close, TIME_WAIT, sequence/ACK math."],
          ["cn-flow-congestion", "Flow and congestion control", "rwnd vs cwnd, throughput ≈ min(rwnd,cwnd)/RTT, slow start, AIMD, fast retransmit/recovery."],
        ],
      },
      {
        title: "Application Layer & Trends",
        topics: [
          ["cn-application-layer", "Application layer protocols", "HTTP/HTTPS methods & status codes, DNS hierarchy/records, SMTP/IMAP, FTP."],
          ["cn-latest-trends", "Latest trends in computer networks", "SDN (control/data plane split), QUIC/HTTP/3, 5G, edge networking, IoT constraints."],
        ],
      },
    ],
  },

  {
    slug: "software-engineering",
    order: 8,
    name: "Software Engineering",
    shortName: "SE",
    section: "section-1",
    creditHours: "3 (3-0)",
    prerequisites: "None",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 34,
    officialOutline:
      "Nature of Software, Overview of Software Engineering, Professional software development, Software engineering practice, Software process structure, Software process models, Agile software Development, Agile process models, Agile development techniques, Requirements engineering process, Functional and non-functional requirements, Context models, Interaction models, Structural models, behavioral models, model driven engineering, Architectural design, Design and implementation, UML diagrams, Design patterns, Software testing and quality assurance, Software evolution, Project management and project planning, configuration management, Software Process improvement",
    clos: [
      "CLO-1: Describe various software engineering processes and activities (C1)",
      "CLO-2: Apply the system modeling techniques to model a medium size software systems (C3)",
      "CLO-3: Apply software quality assurance and testing principles to medium size software systems (C3)",
      "CLO-4: Discuss key principles and common methods for software project management such as scheduling, size estimation, cost estimation and risk analysis (C2)",
    ],
    groups: [
      {
        title: "Foundations & Process Models",
        topics: [
          ["se-nature-overview", "Nature of software and overview of software engineering", "Software doesn't wear out (changes introduce defects); custom vs generic products."],
          ["se-professional-practice", "Professional software development and SE practice", "Ethics, confidentiality, competence, IP rights, umbrella activities (SQA, SCM, risk)."],
          ["se-process-models", "Software process structure and software process models", "Waterfall, incremental, spiral (risk-driven), prototyping, V-model trade-offs."],
        ],
      },
      {
        title: "Agile Development",
        topics: [
          ["se-agile-models", "Agile software development and Agile process models", "Agile Manifesto values, Scrum roles/events/artifacts, Kanban WIP limits, XP."],
          ["se-agile-techniques", "Agile development techniques", "User stories, story points/velocity, refactoring, pair programming, TDD, CI."],
        ],
      },
      {
        title: "Requirements Engineering",
        topics: [
          ["se-requirements-process", "Requirements engineering process", "Elicitation, analysis, specification (SRS), validation, management, traceability."],
          ["se-functional-nonfunctional", "Functional and non-functional requirements", "Measurable NFRs (latency, availability, security) vs behaviors; testability."],
        ],
      },
      {
        title: "System Modeling",
        topics: [
          ["se-context-interaction", "Context models and interaction models", "System boundaries; use-case diagrams (include vs extend) and sequence diagrams."],
          ["se-structural-behavioral", "Structural models and behavioral models", "Class diagrams (association/aggregation/composition) vs activity and state diagrams."],
          ["se-mde", "Model-driven engineering", "CIM, PIM, PSM models and automated code generation trade-offs."],
          ["se-uml", "UML diagrams", "Matching diagram type to scenario: structural vs behavioral vs interaction."],
        ],
      },
      {
        title: "Architecture, Design & Implementation",
        topics: [
          ["se-architectural-design", "Architectural design", "Layered, MVC, client-server, pipe-and-filter, microservices vs monolith; cohesion/coupling."],
          ["se-design-implementation", "Design and implementation", "SOLID basics, separation of concerns, code reuse, open-source licensing."],
          ["se-design-patterns", "Design patterns", "Creational (Singleton, Factory), Structural (Adapter, Facade, Decorator), Behavioral (Observer, Strategy)."],
        ],
      },
      {
        title: "Testing, Evolution & Project Management",
        topics: [
          ["se-testing-qa", "Software testing and quality assurance", "Verification vs validation, black-box (BVA, equivalence) vs white-box (coverage), unit/integration/system/UAT."],
          ["se-evolution", "Software evolution", "Corrective, adaptive, perfective, preventive maintenance; technical debt, re-engineering."],
          ["se-project-management", "Project management and project planning", "WBS, Gantt/CPM critical path, slack, COCOMO concepts, risk matrix (exposure = P × I)."],
          ["se-config-management", "Configuration management", "Version control, branching, baselines, change control, build/release reproducibility."],
          ["se-process-improvement", "Software process improvement", "CMMI maturity levels 1–5, metrics, retrospectives, defect density."],
        ],
      },
    ],
  },

  {
    slug: "operating-systems",
    order: 9,
    name: "Operating Systems",
    shortName: "OS",
    section: "section-1",
    creditHours: "3 (2-3)",
    prerequisites: "Data Structures",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 35,
    officialOutline:
      "Operating systems basics, system calls, process concept and scheduling, inter-process communication, multithreaded programming, multithreading models, threading issues, process scheduling algorithms, thread scheduling, multiple-processor scheduling, synchronization, critical section, synchronization hardware, synchronization problems, deadlocks, detecting and recovering from deadlocks, memory management, swapping, contiguous memory allocation, segmentation & paging, virtual memory management, demand paging, thrashing, memory-mapped files, file systems, file concept, directory and disk structure, directory implementation, free space management, disk structure and scheduling, swap space management, system protection, virtual machines, operating system security",
    clos: [
      "CLO-1: Understand the characteristics of different structures of the Operating Systems and identify the core functions of the Operating Systems (C2)",
      "CLO-2: Analyze and evaluate the algorithms of the core functions of the Operating Systems and explain the major performance issues with regard to the core functions (C5)",
      "CLO-3: Demonstrate the knowledge in applying system software and tools available in modern operating systems (C3)",
    ],
    groups: [
      {
        title: "OS Foundations & Processes",
        topics: [
          ["os-basics-syscalls", "Operating systems basics and system calls", "User mode vs kernel mode, dual-mode trap/interrupt, monolithic vs microkernel, fork/exec/wait."],
          ["os-process-concept", "Process concept and scheduling", "PCB, process states (new/ready/running/waiting/terminated), context switch overhead."],
          ["os-ipc", "Inter-process communication", "Shared memory (fast, needs sync) vs message passing (pipes, sockets, queues)."],
        ],
      },
      {
        title: "Threads & Scheduling",
        topics: [
          ["os-multithreading", "Multithreaded programming, multithreading models and threading issues", "Shared heap/code vs per-thread stack/regs; 1:1, M:1, M:N models; fork/signals."],
          ["os-process-scheduling", "Process scheduling algorithms", "FCFS, SJF/SRTF, RR (quantum trade-off), Priority (starvation/aging); turnaround & waiting time."],
          ["os-thread-mp-scheduling", "Thread scheduling and multiple-processor scheduling", "PCS vs SCS, SMP affinity, load balancing, multicore scheduling."],
        ],
      },
      {
        title: "Synchronization & Deadlocks",
        topics: [
          ["os-sync-critical-section", "Synchronization and critical section", "Race conditions, mutual exclusion, progress, bounded waiting, mutex vs semaphore."],
          ["os-sync-hardware", "Synchronization hardware", "Atomic Test-and-Set, Compare-and-Swap, disabling interrupts limits on multicore."],
          ["os-sync-problems", "Synchronization problems", "Producer-Consumer, Readers-Writers, Dining Philosophers pitfalls (deadlock/starvation)."],
          ["os-deadlocks", "Deadlocks", "4 Coffman conditions: mutual exclusion, hold & wait, no preemption, circular wait; Banker's algorithm."],
          ["os-deadlock-recovery", "Detecting and recovering from deadlocks", "Resource-allocation graph, wait-for graph, process termination vs preemption/rollback."],
        ],
      },
      {
        title: "Memory Management",
        topics: [
          ["os-memory-swapping", "Memory management and swapping", "Logical vs physical address, MMU relocation, internal vs external fragmentation, compaction."],
          ["os-contiguous-allocation", "Contiguous memory allocation", "First-fit, best-fit, worst-fit allocation trade-offs and external fragmentation."],
          ["os-segmentation-paging", "Segmentation and paging", "Page/offset bits, page table size math, TLB & EAT formula, segmentation vs paging."],
          ["os-virtual-memory", "Virtual memory management and demand paging", "Page faults, FIFO (Belady's anomaly), LRU, Optimal, Clock replacement algorithms."],
          ["os-thrashing", "Thrashing", "Excessive paging collapses CPU utilization; working-set model & page-fault frequency."],
          ["os-memory-mapped-files", "Memory-mapped files", "mmap maps file pages into process VAS for lazy paging and shared memory IPC."],
        ],
      },
      {
        title: "File Systems & Storage",
        topics: [
          ["os-file-systems", "File systems and file concept", "File attributes, metadata/inodes, sequential/direct access, open-file table."],
          ["os-directory-impl", "Directory and disk structure & directory implementation", "Single/two-level/tree/acyclic-graph dirs, hard vs soft links, contiguous/linked/indexed allocation."],
          ["os-free-space", "Free space management", "Bit vector/bitmap, free list, grouping, counting space/speed trade-offs."],
          ["os-disk-scheduling", "Disk structure and scheduling", "Seek/rotational/transfer latency; FCFS, SSTF, SCAN, C-SCAN, LOOK head movement calc."],
          ["os-swap-space", "Swap space management", "Dedicated swap partition vs swap file, paging backing store overhead."],
        ],
      },
      {
        title: "Protection, Virtualization & Security",
        topics: [
          ["os-protection", "System protection", "Principle of least privilege, access matrix, ACL vs capability lists."],
          ["os-virtual-machines", "Virtual machines", "Type 1 vs Type 2 hypervisors, full/para-virtualization, containers vs VMs."],
          ["os-security", "Operating system security", "Privilege escalation, rwx permission bits, chroot/sandboxing, auditing."],
        ],
      },
    ],
  },

  {
    slug: "analysis-of-algorithms",
    order: 10,
    name: "Analysis of Algorithms",
    shortName: "AoA",
    section: "section-1",
    creditHours: "3 (3-0)",
    prerequisites: "Data Structures",
    sectionWeightPct: 10,
    partAWeightPct: 7.5,
    weightLabel: "10% Sec I · 7.5% Part A",
    pdfPage: 36,
    officialOutline:
      "Introduction; role of algorithms in computing, Analysis on nature of input and size of input Asymptotic notations; Big-O, Big Ω, Big Θ, little-o, little-ω, Sorting Algorithm analysis, loop invariants, Recursion and recurrence relations; Algorithm Design Techniques, Brute Force Approach, Divide-and-conquer approach; Merge, Quick Sort, Greedy approach; Dynamic programming; Elements of Dynamic Programming, Search trees; Heaps; Hashing; Graph algorithms, shortest paths, sparse graphs, String matching; Introduction to complexity classes.",
    clos: [
      "CLO-1: Explain what is meant by best, expected, and worst case behavior of an algorithm",
      "CLO-2: Identify the characteristics of data and/or other conditions or assumptions that lead to different behaviors",
      "CLO-3: Determine informally the time and space complexity of simple algorithms",
      "CLO-4: List and contrast standard complexity classes",
      "CLO-5: Use big O, Omega, Theta notation formally to give asymptotic upper bounds on time and space complexity of algorithms",
      "CLO-6: Use of the strategies (brute-force, greedy, divide-and-conquer, and dynamic programming) to solve an appropriate problem",
      "CLO-7: Solve problems using graph algorithms, including single-source and all-pairs shortest paths, and at least one minimum spanning tree algorithm",
      "CLO-8: Trace and/or implement a string-matching algorithm",
    ],
    groups: [
      {
        title: "Foundations & Asymptotic Analysis",
        topics: [
          ["aoa-intro-role", "Introduction and role of algorithms in computing", "Correctness, RAM model assumptions, why asymptotic efficiency dominates at scale."],
          ["aoa-input-analysis", "Analysis on nature and size of input (best, expected, worst case)", "Input distributions, randomized algorithms, amortized vs worst-case cost."],
          ["aoa-asymptotic-notations", "Asymptotic notations: Big-O, Big Ω, Big Θ, little-o, little-ω", "Formal tight/upper/lower/strict bounds, growth hierarchy (log n < n^a < c^n < n!)."],
          ["aoa-sorting-loop-invariants", "Sorting algorithm analysis and loop invariants", "Initialization/maintenance/termination proof; Ω(n log n) comparison lower bound."],
          ["aoa-recurrences", "Recursion and recurrence relations", "Substitution, recursion-tree, Master Theorem 3 cases (T(n) = aT(n/b) + f(n))."],
        ],
      },
      {
        title: "Algorithm Design Techniques",
        topics: [
          ["aoa-brute-force", "Algorithm design techniques and Brute Force approach", "Exhaustive search, pruning basics, exponential vs polynomial growth."],
          ["aoa-divide-conquer", "Divide-and-conquer approach (Merge Sort, Quick Sort)", "Merge recurrence O(n log n), Quick partition pivot selection & randomized worst-case mitigation."],
          ["aoa-greedy", "Greedy approach", "Greedy choice + optimal substructure; Activity Selection, Huffman, Fractional Knapsack (fails on 0/1)."],
          ["aoa-dp", "Dynamic programming and elements of dynamic programming", "Overlapping subproblems + optimal substructure, memoization vs tabulation; 0/1 Knapsack, LCS, Coin Change."],
        ],
      },
      {
        title: "Data Structure Algorithms",
        topics: [
          ["aoa-search-trees", "Search trees", "BST average vs worst, balanced tree height O(log n), order-statistic basics."],
          ["aoa-heaps", "Heaps", "Heapify O(log n), bottom-up Build-Heap O(n) proof, Heap Sort O(n log n)."],
          ["aoa-hashing", "Hashing", "Uniform hashing expectation, chaining vs open addressing probe bounds, universal hashing."],
        ],
      },
      {
        title: "Graph Algorithms",
        topics: [
          ["aoa-graph-algorithms", "Graph algorithms and minimum spanning trees", "Cut property, Kruskal (Union-Find, O(E log E)) vs Prim (priority queue), BFS/DFS O(V+E)."],
          ["aoa-shortest-paths", "Shortest paths (single-source and all-pairs)", "Dijkstra O((V+E) log V), Bellman-Ford O(VE) negative cycle detect, Floyd-Warshall O(V³)."],
          ["aoa-sparse-graphs", "Sparse graphs", "E = O(V) favors adjacency list + binary heap over dense matrix implementations."],
        ],
      },
      {
        title: "String Matching & Complexity Classes",
        topics: [
          ["aoa-string-matching", "String matching", "Naive O(nm), Rabin-Karp rolling hash, KMP prefix (LPS) table O(n+m)."],
          ["aoa-complexity-classes", "Introduction to complexity classes", "P, NP, NP-Hard, NP-Complete, polynomial-time reductions, verification vs solving."],
        ],
      },
    ],
  },

  // ──────────────── SECTION II: BS CS DOMAIN CORE (PAPER CODE: CS) ────────────────
  {
    slug: "theory-of-automata",
    order: 11,
    name: "Theory of Automata & Formal Languages",
    shortName: "Automata",
    section: "section-2",
    creditHours: "3 (3-0)",
    prerequisites: "None",
    sectionWeightPct: 33.33,
    partAWeightPct: 8.33,
    weightLabel: "33.3% Sec II · 8.33% Part A",
    pdfPage: 50,
    sourceNote: "HEC curriculum",
    officialOutline:
      "Finite State Models: Language definitions preliminaries, Regular expressions/Regular languages, Finite automata (FAs), Transition graphs (TGs), NFAs, Kleene’s theorem, Transducers (automata with output), Pumping lemma and non-regular language. Grammars and PDA: CFGs, Derivations, derivation trees and ambiguity, Simplifying CFLs, Normal form grammars and parsing, Decidability, Context sensitive languages, grammars and linear bounded automata (LBA), Chomsky’s hierarchy of grammars. Turing Machines Theory: Turing machines, Post machine, Variations on TM, TM encoding, Universal Turing Machine, Defining Computers by TMs.",
    clos: [
      "CLO-1: Explain and manipulate the different concepts in automata theory and formal languages such as formal proofs, automata, regular expressions, Turing machines etc. (C2)",
      "CLO-2: Prove properties of languages, grammars and automata with rigorously formal mathematical methods (C2)",
      "CLO-3: Design of automata, RE and CFG (C3)",
      "CLO-4: Transform between equivalent NFAs, DFAs and REs (C3)",
      "CLO-5: Define Turing machines performing simple tasks (C2)",
      "CLO-6: Differentiate and manipulate formal descriptions of languages, automata and grammars with focus on regular and context-free languages, finite automata and regular expressions (C3)",
    ],
    groups: [
      {
        title: "Finite State Models",
        topics: [
          ["toaf-language-preliminaries", "Language definitions preliminaries", "Alphabet Σ, string length, empty string ε/Λ, Σ*, concatenation, closure, language operations."],
          ["toaf-regular-expressions", "Regular expressions and regular languages", "Union, concat, Kleene star, precedence, closure properties (union, concat, star, complement, intersect)."],
          ["toaf-finite-automata", "Finite automata (FAs / DFAs)", "5-tuple, total transition function δ, tracing acceptance, complement by swapping accept states."],
          ["toaf-transition-graphs", "Transition graphs (TGs)", "Generalized transition labels (substrings/ε), nondeterminism, equivalence to FAs."],
          ["toaf-nfa", "Nondeterministic finite automata (NFAs)", "ε-transitions, subset construction to DFA (worst case 2^n states)."],
          ["toaf-kleenes-theorem", "Kleene's theorem", "Equivalence of Regular Expressions, FAs/DFAs, NFAs, and TGs (state elimination)."],
          ["toaf-transducers", "Transducers (automata with output)", "Moore (output on state, length n+1) vs Mealy (output on transition, length n)."],
          ["toaf-pumping-lemma", "Pumping lemma and non-regular languages", "Proving non-regularity (e.g., a^n b^n, palindromes); pumping lemma cannot prove regularity."],
        ],
      },
      {
        title: "Grammars and PDA",
        topics: [
          ["toaf-cfgs-derivations", "CFGs, derivations, derivation trees and ambiguity", "Leftmost/rightmost derivations, parse trees, ambiguous grammar vs inherently ambiguous CFL."],
          ["toaf-simplifying-cfls", "Simplifying CFLs, normal form grammars and parsing", "Removing useless/null/unit productions, CNF (A→BC | a), GNF, CYK O(n³) parsing."],
          ["toaf-pda", "Pushdown Automata (PDA)", "FA + unbounded stack, empty-stack vs final-state acceptance, DPDA ⊂ NPDA."],
          ["toaf-decidability", "Decidability", "Decidable vs undecidable (Halting Problem, Post Correspondence Problem), Rice's theorem idea."],
          ["toaf-csl-lba", "Context-sensitive languages, grammars and Linear Bounded Automata (LBA)", "Non-contracting productions |α| ≤ |β|, tape bounded by input length."],
          ["toaf-chomsky-hierarchy", "Chomsky's hierarchy of grammars", "Type 3 (Regular/FA) ⊂ Type 2 (CF/PDA) ⊂ Type 1 (CS/LBA) ⊂ Type 0 (RE/TM)."],
        ],
      },
      {
        title: "Turing Machines Theory",
        topics: [
          ["toaf-turing-machines", "Turing machines", "Infinite tape, read/write head, L/R move, accept/reject/loop, recursive vs r.e. languages."],
          ["toaf-post-variations", "Post machine and variations on Turing machines", "Multi-tape, nondeterministic TM, queue-based Post machine — all equal in computability power."],
          ["toaf-tm-encoding-utm", "TM encoding, Universal Turing Machine and defining computers by TMs", "Binary encoding <M,w>, UTM simulates any TM, Church-Turing thesis."],
        ],
      },
    ],
  },

  {
    slug: "computer-architecture",
    order: 12,
    name: "Computer Architecture",
    shortName: "Comp Arch",
    section: "section-2",
    creditHours: "3 (2-3)",
    prerequisites: "Not specified in HEC 2023 curriculum",
    sectionWeightPct: 33.33,
    partAWeightPct: 8.33,
    weightLabel: "33.3% Sec II · 8.33% Part A",
    pdfPage: 51,
    sourceNote: "Best practice (not in HEC 2023)",
    officialOutline:
      "Computer abstractions and technology, performance metrics and benchmarks, Amdahl’s law, power and energy; instruction set architecture (RISC-V or MIPS), instruction formats and addressing modes, RISC vs CISC; computer arithmetic, integer and IEEE 754 floating-point units; single-cycle and multi-cycle datapath and control; pipelining, structural, data and control hazards, forwarding, stalls and branch prediction; memory hierarchy, cache organization (direct-mapped and set-associative), replacement and write policies, cache performance; virtual memory, page tables and TLBs; instruction-level parallelism, superscalar and out-of-order execution; data-level parallelism, vector, SIMD and GPU architectures; thread-level parallelism, multicore processors and cache coherence; I/O, buses and storage. Lab work using a hardware description language (Verilog/VHDL) or an architecture simulator.",
    clos: [
      "CLO-1: Explain instruction set architecture design and how high-level programs map to machine instructions (C2)",
      "CLO-2: Analyze processor performance using execution time, CPI, clock rate and Amdahl's law (C4)",
      "CLO-3: Design the datapath and control of a pipelined processor and resolve pipeline hazards (C3)",
      "CLO-4: Analyze the performance of a memory hierarchy, including caches and virtual memory (C4)",
      "CLO-5: Explain instruction-, data- and thread-level parallelism in modern processors (C2)",
    ],
    groups: [
      {
        title: "Performance & ISA",
        topics: [
          ["ca-abstractions-performance", "Computer abstractions, technology, performance metrics and benchmarks", "CPU Time = IC × CPI × Clock Period; latency vs throughput; SPEC benchmarks."],
          ["ca-amdahl-power", "Amdahl's law, power and energy", "Speedup = 1 / ((1-f) + f/s); Dynamic Power ∝ C·V²·f; Power Wall."],
          ["ca-isa-formats", "Instruction Set Architecture (RISC-V/MIPS), formats and addressing modes", "R/I/S/B/J formats, immediate/register/base-offset/PC-relative addressing."],
          ["ca-risc-vs-cisc", "RISC vs CISC", "Fixed-length load-store simple decoding (RISC) vs variable-length complex ops (CISC)."],
        ],
      },
      {
        title: "Arithmetic & Datapath",
        topics: [
          ["ca-arithmetic-ieee754", "Computer arithmetic: integer and IEEE 754 floating-point units", "Two's complement overflow; IEEE 754 single precision (1 sign, 8 exp bias 127, 23 mantissa)."],
          ["ca-datapath-control", "Single-cycle and multi-cycle datapath and control", "PC, ALU, RegFile, Control signals; clock period set by slowest instruction (single-cycle)."],
        ],
      },
      {
        title: "Pipelining & Hazards",
        topics: [
          ["ca-pipelining-hazards", "Pipelining and structural, data and control hazards", "5-stage IF/ID/EX/MEM/WB, ideal speedup ≈ k stages, RAW/WAR/WAW dependencies."],
          ["ca-forwarding-branch", "Forwarding, stalls and branch prediction", "EX/MEM forwarding fixes ALU RAW, load-use still needs 1 stall; static vs dynamic 2-bit predictor."],
        ],
      },
      {
        title: "Memory Hierarchy & Virtual Memory",
        topics: [
          ["ca-memory-cache-org", "Memory hierarchy and cache organization (direct-mapped, set-associative)", "Tag/index/offset bit split math, direct vs N-way vs fully associative conflicts."],
          ["ca-cache-policies-perf", "Replacement and write policies & cache performance", "LRU/FIFO/random, write-through vs write-back, AMAT = HitTime + MissRate × MissPenalty."],
          ["ca-virtual-memory-tlb", "Virtual memory, page tables and TLBs", "Page offset preserved, TLB hit/miss flow, multi-level page tables save RAM."],
        ],
      },
      {
        title: "Parallelism, I/O & HDL",
        topics: [
          ["ca-ilp-superscalar", "Instruction-level parallelism, superscalar and out-of-order execution", "Multiple issue, CPI < 1, register renaming, Tomasulo/ROB basics."],
          ["ca-dlp-simd-gpu", "Data-level parallelism, vector, SIMD and GPU architectures", "Single instruction across data lanes, SIMT warp divergence, memory bandwidth focus."],
          ["ca-tlp-coherence", "Thread-level parallelism, multicore processors and cache coherence", "Snooping MSI/MESI protocols, false sharing, shared vs private L1/L2/L3 caches."],
          ["ca-io-buses-storage", "I/O, buses and storage", "Polling vs interrupt-driven vs DMA; memory-mapped I/O; RAID 0/1/5/6 basics."],
          ["ca-hdl-simulator", "Hardware Description Language (Verilog/VHDL) and architecture simulation", "Combinational vs sequential blocks, structural vs behavioral modeling, cycle-accurate simulation."],
        ],
      },
    ],
  },

  {
    slug: "parallel-distributed-computing",
    order: 13,
    name: "Parallel and Distributed Computing",
    shortName: "PDC",
    section: "section-2",
    creditHours: "3 (2-3)",
    prerequisites: "Object Oriented Programming, Operating Systems",
    sectionWeightPct: 33.33,
    partAWeightPct: 8.33,
    weightLabel: "33.3% Sec II · 8.33% Part A",
    pdfPage: 52,
    sourceNote: "HEC curriculum",
    officialOutline:
      "Asynchronous/synchronous computation/communication, concurrency control, fault tolerance, GPU architecture and programming, heterogeneity, interconnection topologies, load balancing, memory consistency model, memory hierarchies, Message passing interface (MPI), MIMD/SIMD, multithreaded programming, parallel algorithms & architectures, parallel I/O, performance analysis and tuning, power, programming models (data parallel, task parallel, process-centric, shared/distributed memory), scalability and performance studies, scheduling, storage systems, synchronization, and tools (Cuda, Swift, Globus, Condor, Amazon AWS, OpenStack, Cilk, gdb, threads, MPICH, OpenMP, Hadoop, FUSE).",
    clos: [
      "CLO-1: Learn about parallel and distributed computers",
      "CLO-2: Write portable programs for parallel or distributed architectures using Message-Passing Interface (MPI) library",
      "CLO-3: Analyze complex problems with shared memory programming with OpenMP",
    ],
    groups: [
      {
        title: "Foundations & Architectures",
        topics: [
          ["pdc-sync-async", "Asynchronous vs. synchronous computation and communication", "Blocking vs non-blocking ops, barrier sync, stragglers, overlap of comm & compute."],
          ["pdc-parallel-algos-arch", "Parallel algorithms and architectures", "Shared memory (SMP/UMA/NUMA) vs distributed memory clusters, Foster's PCAM design."],
          ["pdc-mimd-simd", "MIMD and SIMD", "Flynn's taxonomy: SISD, SIMD, MISD, MIMD; SPMD pattern."],
          ["pdc-interconnection-heterogeneity", "Interconnection topologies and heterogeneity", "Bus, ring, mesh, torus, hypercube, fat-tree: diameter, bisection width, degree."],
          ["pdc-gpu-arch", "GPU architecture and programming (CUDA)", "Host vs device memory, grids/blocks/threads, PCIe bottleneck, high-throughput SIMT."],
        ],
      },
      {
        title: "Memory & Concurrency",
        topics: [
          ["pdc-memory-consistency", "Memory hierarchies and memory consistency models", "NUMA latency, cache coherence vs sequential/relaxed consistency models."],
          ["pdc-concurrency-sync", "Concurrency control and synchronization", "Locks, barriers, atomics, reduction, race conditions, lock contention & false sharing."],
          ["pdc-multithreaded", "Multithreaded programming (threads, OpenMP, Cilk)", "Fork-join model, #pragma omp parallel for, critical/reduction, work stealing in Cilk."],
        ],
      },
      {
        title: "Programming Models & MPI",
        topics: [
          ["pdc-programming-models", "Programming models (data parallel, task parallel, process-centric, shared/distributed memory)", "Choosing shared vs distributed vs task-graph model for workload patterns."],
          ["pdc-mpi", "Message Passing Interface (MPI / MPICH)", "MPI_Init/Finalize, Send/Recv (deadlock risk), Bcast, Scatter, Gather, Reduce, Allreduce."],
        ],
      },
      {
        title: "Scheduling, Performance & Fault Tolerance",
        topics: [
          ["pdc-scheduling-load-balancing", "Scheduling and load balancing", "Static vs dynamic scheduling, guided/chunking, work stealing, task graph dependencies."],
          ["pdc-scalability-performance", "Scalability, performance analysis and tuning, and power", "Speedup S=T1/Tp, Efficiency E=S/p, strong (Amdahl) vs weak scaling (Gustafson), Karp-Flatt."],
          ["pdc-fault-tolerance", "Fault tolerance", "Checkpointing, replication, fail-stop vs Byzantine faults, heartbeat detection."],
        ],
      },
      {
        title: "Parallel I/O, Storage & Ecosystem Tools",
        topics: [
          ["pdc-parallel-io-storage", "Parallel I/O and storage systems (FUSE)", "I/O bottlenecks, striping, collective I/O, POSIX vs distributed filesystems, FUSE."],
          ["pdc-distributed-tools", "Distributed tools: Hadoop, Amazon AWS, OpenStack, Condor, Globus, Swift, gdb", "Role of each: MapReduce/HDFS, cloud IaaS, HTCondor, grid (Globus), workflow (Swift), debugging (gdb)."],
        ],
      },
    ],
  },

  // ───────────────────────── PART B: PROMPT-WRITING (SEPARATE) ─────────────────────────
  {
    slug: "part-b-prompt-writing",
    order: 14,
    name: "Part B: Prompt-Writing Task",
    shortName: "Part B",
    section: "part-b",
    creditHours: "30 min",
    prerequisites: "Separate from Part A technical score",
    sectionWeightPct: 100,
    partAWeightPct: 0,
    weightLabel: "100 marks · Independent of Part A",
    pdfPage: 13,
    sourceNote: "Evaluated by analytic rubric C1–C5 (GA1–GA4 + GA5 evidence)",
    officialOutline:
      "One realistic, deliberately messy computing scenario in 30 minutes. Write a single plain-text prompt (about 300–600 words soft limit, no internet/AI access) directing an AI assistant as your technical partner. Only the prompt itself is graded against five analytic criteria: C1 Knowledge application and abstraction (20), C2 Problem identification and formulation (25), C3 Design and evaluation (25), C4 Tools, techniques and limitations (20), and C5 Prompt craft and verifiability (10).",
    clos: [
      "C1 (GA1, 20 marks): Break system into sub-systems, ask for abstract models, quantitative basis, measurable parameters",
      "C2 (GA2, 25 marks): End-to-end framing, root-cause hypotheses, 3+ conflicts, stakeholders, facts vs unknowns",
      "C3 (GA3, 25 marks): Full-chain design + degraded mode, 2+ alternatives, metrics, safety/society/environment, constraints",
      "C4 (GA4, 20 marks): Specific fitting tools, justification, explicit limitations, adaptation, validation, AI limits",
      "C5 (Cross-cutting, 10 marks): Role/context/goal, structured unambiguous asks, output spec, uncertainty flags, no padding",
    ],
    groups: [
      {
        title: "Exam Structure & Official Rules",
        topics: [
          ["pb-format-rules", "30-minute task rules, 300–600 word target, crediting rules & flags", "No copied scenario dumps, no buzzword name-dropping, no examiner notes; only prompt is graded."],
          ["pb-7point-checklist", "Official 7-point strong prompt checklist", "Role/goal, known vs unknown, models, conflicts/trade-offs, evaluation, tools/limits, output format."],
        ],
      },
      {
        title: "Analytic Rubric Mastery (C1–C5)",
        topics: [
          ["pb-c1-abstraction", "C1: Knowledge application & abstraction (GA1 · 20 marks)", "Sub-systems, explicit abstract models (DFD/state machine), quantitative basis (recall vs precision)."],
          ["pb-c2-formulation", "C2: Problem identification & formulation (GA2 · 25 marks)", "Root-cause hypotheses first, 3+ conflicting requirements, weaker stakeholders, facts vs unknowns."],
          ["pb-c3-design-eval", "C3: Design & evaluation (GA3 · 25 marks)", "Degraded offline mode, 2+ alternatives, acceptance metrics, safety/spoofing, society/culture/law, budget."],
          ["pb-c4-tools-limits", "C4: Tools, techniques & limitations (GA4 · 20 marks)", "Justified tool classes, explicit failure modes/limits, legacy adaptations, validation, AI hallucination limits."],
          ["pb-c5-prompt-craft", "C5: Prompt craft & verifiability (Cross-cutting · 10 marks)", "Clear role/context/goal, numbered structure, deliverables table/plan, ask clarifying questions & cite sources."],
        ],
      },
      {
        title: "Calibration & Timed Drills",
        topics: [
          ["pb-anchor-analysis", "Weak anchor (15/100) vs Strong anchor (100/100) comparison", "Study why generic 'build an app with AI/IoT' scores 15 while disciplined framing scores 100 in <450 words."],
          ["pb-timed-drill-1", "30-min timed drill: Sailaab Alert scenario + C1–C5 self-audit", "Draft plain-text prompt under 30 min timer; verify every required Level-4 indicator (C1.b/c, C2.b/c, C3.c/d/e, C4.c)."],
          ["pb-timed-drill-2", "30-min timed drill: parallel messy scenario + C1–C5 self-audit", "Practice without 7-point scaffold on e.g. heat-wave health alerts or cross-province land records."],
        ],
      },
    ],
  },
];

export const SUBJECTS: SubjectDefinition[] = RAW_SUBJECTS.map(buildSubject);

export const TECHNICAL_SUBJECTS: SubjectDefinition[] = SUBJECTS.filter(
  (s) => s.section === "section-1" || s.section === "section-2"
);

export const SECTION_1_SUBJECTS: SubjectDefinition[] = SUBJECTS.filter(
  (s) => s.section === "section-1"
);

export const SECTION_2_SUBJECTS: SubjectDefinition[] = SUBJECTS.filter(
  (s) => s.section === "section-2"
);

export const PART_B_SUBJECT: SubjectDefinition = SUBJECTS.find(
  (s) => s.section === "part-b"
)!;

export const ALL_TOPICS: TopicItem[] = SUBJECTS.flatMap((s) =>
  s.groups.flatMap((g) => g.topics)
);

export const TECHNICAL_TOPICS: TopicItem[] = ALL_TOPICS.filter(
  (t) => t.section !== "part-b"
);

export const SECTION_1_TOPICS: TopicItem[] = ALL_TOPICS.filter(
  (t) => t.section === "section-1"
);

export const SECTION_2_TOPICS: TopicItem[] = ALL_TOPICS.filter(
  (t) => t.section === "section-2"
);

export const PART_B_TOPICS: TopicItem[] = ALL_TOPICS.filter(
  (t) => t.section === "part-b"
);

export const SUBJECT_BY_SLUG: Record<string, SubjectDefinition> =
  Object.fromEntries(SUBJECTS.map((s) => [s.slug, s]));

export const TOPIC_BY_ID: Record<string, TopicItem> = Object.fromEntries(
  ALL_TOPICS.map((t) => [t.topicId, t])
);

export const VALID_TOPIC_IDS: Set<string> = new Set(
  ALL_TOPICS.map((t) => t.topicId)
);

export const SECTION_META: Record<
  SectionId,
  { label: string; shortLabel: string; weightNote: string }
> = {
  "section-1": {
    label: "Section I: Computing Core",
    shortLabel: "Section I",
    weightNote: "75% of Part A · 10 courses × 10% of Sec I (7.5% of Part A each)",
  },
  "section-2": {
    label: "Section II: BS CS Domain Core (CS)",
    shortLabel: "Section II",
    weightNote: "25% of Part A · 3 courses × 33.33% of Sec II (8.33% of Part A each)",
  },
  "part-b": {
    label: "Part B: Prompt-Writing Preparation",
    shortLabel: "Part B",
    weightNote: "30 min · 100 marks · Tracked independently from technical subjects",
  },
};

export function getSubjectBySlug(slug: string): SubjectDefinition | undefined {
  return SUBJECT_BY_SLUG[slug];
}

export function getTopicsForSubject(slug: string): TopicItem[] {
  const s = SUBJECT_BY_SLUG[slug];
  if (!s) return [];
  return s.groups.flatMap((g) => g.topics);
}
