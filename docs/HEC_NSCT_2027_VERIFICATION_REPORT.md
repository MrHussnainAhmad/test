# HEC NSCT 2027 Official Syllabus Verification Report

## 1. Document Metadata & Source Authority

- **Document Title:** *National Skill Competency Test (NSCT) — Test Specification and Guidelines for Question Setters*
- **Issuing Body:** Higher Education Commission (HEC) Pakistan / NCEAC (NSCT Technical Committee 2027)
- **Editors:** Dr. Shoab A. Khan (Chair, NSCT Technical Committee 2027), Dr. Zohaib Iqbal (Member), Dr. Masroor Hussain (Member)
- **Official Source URL:** `https://www.hec.gov.pk/english/HECAnnouncements/Documents/NSCT/NSCT%202027%20-%20%20Framework%2C%20Design%20and%20Specification.pdf`
- **Local Download Verification:** Downloaded and verified verbatim (2,421,152 bytes, 76 pages) from `www.hec.gov.pk`
- **Underlying Curriculum Citation (PDF pp. 24–25):** HEC / NCEAC, *Curriculum of Undergraduate Degree Programs — Computing Disciplines (2022–23)* and as per best practices.
- **Verification Date:** 2026-12-27

This PDF is the **sole authority** used for all subjects, weights, topics, subtopics, and Part B specifications in this project.

---

## 2. Exam Blueprint & Structure (PDF pp. 5–10)

| Component | Content | Duration | Weight / Marks |
| :--- | :--- | :--- | :--- |
| **Part A** | Multiple-Choice Questions (CBT, single best answer, A–D, equal marks, **no negative marking**, **no calculators**) | 2 hours | Section I (75%) + Section II (25%) |
| **Part B** | One Prompt-Writing Task (typed, plain text, no AI/internet access, 300–600 words soft limit) | 30 minutes | 100 marks (5 analytic criteria, independent of Part A) |
| **Total** | One sitting | 2 hours 30 minutes | Reported separately |

### Part A Details
- **Approximate Question Count:** 50–70 MCQs
- **Code Languages Used in Questions:** C/C++, Java, Python, and standard SQL only
- **Standard Paper Assumptions (p. 7):** Typical 64-bit system (`int = 4 bytes`, `double = 8 bytes`, `pointer = 8 bytes`); `1 MB = 10^6 bytes`; `1 Mbps = 10^6 bits per second`; code fragments include necessary headers/imports.
- **Section I — Computing Core (75% of Part A):** 10 courses × 10% of Section I = **7.5% of Part A each** (common to all candidates).
- **Section II — Domain Core: BS Computer Science, Paper Code `CS` (25% of Part A):** 3 courses × 33.33% of Section II = **8.33% of Part A each** (25% total).

### Cognitive Levels (Table 3.3, p. 9)
| Level | Approximate Share |
| :--- | :--- |
| Understand | 25% |
| Apply | 30% |
| Analyze | 25% |
| Evaluate | 20% |

### Seoul Accord Graduate Attributes (Table 3.4, p. 10)
| GA | Mapped PLO | Target Share |
| :--- | :--- | :--- |
| GA2 | PLO1: Knowledge for solving computing problems | ~40% |
| GA3 | PLO2: Problem analysis | ~25% |
| GA4 | PLO3&4: Design/development of solutions | ~17% |
| GA5 | PLO5: Modern tool usage | ~18% |

### Part B: Prompt-Writing Task (PDF pp. 7, 13–23)
- **Marks:** 100 across 5 analytic criteria (scored 0–4 per criterion; `marks = weight × level ÷ 4`):
  - **C1:** Knowledge application and abstraction (GA1) — 20 marks
  - **C2:** Problem identification and formulation (GA2) — 25 marks
  - **C3:** Design and evaluation (GA3) — 25 marks
  - **C4:** Tools, techniques and limitations (GA4) — 20 marks
  - **C5:** Prompt craft and verifiability (cross-cutting / GA5 evidence) — 10 marks
- **Result Bands (p. 19):**
  - 80–100: Distinguished
  - 65–79: Proficient
  - 50–64: Competent
  - 0–49: Not yet competent
- **Reference Scenario (p. 13–14):** *"Sailaab Alert": A Flood Early-Warning and Evacuation System for Sohanabad District*

---

## 3. Section I: Computing Core — All 10 Official Courses (Appendix A, pp. 26–36)

Each course carries **10% of Section I** (**7.5% of Part A**).

### 1. Programming Fundamentals — Cr Hr `4 (3-3)` (p. 27)
- **Pre-requisites:** None
- **Verbatim Course Content (Outline):**
  > Introduction to problem solving, a brief review of Von-Neumann architecture, Introduction to programming, role of compiler and linker, introduction to algorithms, basic data types and variables, input/output constructs, arithmetic, comparison and logical operators, conditional statements and execution flow for conditional statements, repetitive statements and execution flow for repetitive statements, lists and their memory organization, multi-dimensional lists, introduction to modular programming, function definition and calling, stack rolling and unrolling, string and string operations, pointers/references, static and dynamic memory allocation, File I/O operations.

### 2. Object Oriented Programming — Cr Hr `4 (3-3)` (p. 28)
- **Pre-requisites:** Programming Fundamentals
- **Verbatim Course Content (Outline):**
  > Introduction to object oriented design, history and advantages of object oriented design, introduction to object oriented programming concepts, classes, objects, data encapsulation, constructors, destructors, access modifiers, const vs non-const functions, static data members & functions, function overloading, operator overloading, identification of classes and their relationships, composition, aggregation, inheritance, multiple inheritance, polymorphism, abstract classes and interfaces, generic programming concepts, function & class templates, standard template library, object streams, data and object serialization using object streams, exception handling.

### 3. Database Systems — Cr Hr `4 (3-3)` (p. 29)
- **Pre-requisites:** None
- **Verbatim Course Content (Outline):**
  > Basic database concepts, Database approach vs. file based system, database architecture, three level schema architecture, data independence, relational data model, attributes, schemas, tuples, domains, relation instances, keys of relations, integrity constraints, relational algebra, selection, projection, Cartesian product, types of joins, normalization, functional dependencies, normal forms, entity relationship model, entity sets, attributes, relationship, entity-relationship diagrams, Structured Query Language (SQL), Joins and sub-queries in SQL, Grouping and aggregation in SQL, concurrency control, database backup and recovery, indexes, NoSQL systems.

### 4. Data Structures — Cr Hr `4 (3-3)` (p. 30)
- **Pre-requisites:** Programming Fundamentals
- **Verbatim Course Content (Outline):**
  > Abstract data types, complexity analysis, Big Oh notation, Stacks (linked lists and array implementations), Recursion and analyzing recursive algorithms, divide and conquer algorithms, Sorting algorithms (selection, insertion, merge, quick, bubble, heap, shell, radix, bucket), queue, dequeuer, priority queues (linked and array implementations of queues), linked list & its various types, sorted linked list, searching an unsorted array, binary search for sorted arrays, hashing and indexing, open addressing and chaining, trees and tree traversals, binary search trees, heaps, M-way tress, balanced trees, graphs, breadth-first and depth-first traversal, topological order, shortest path, adjacency matrix and adjacency list implementations, memory management and garbage collection.

### 5. Information Security — Cr Hr `3 (2-3)` (p. 31)
- **Pre-requisites:** None
- **Verbatim Course Content (Outline):**
  > Information security foundations, security design principles; security mechanisms, symmetric and asymmetric cryptography, encryption, hash functions, digital signatures, key management, authentication and access control; software security, vulnerabilities and protections, malware, database security; network security, firewalls, intrusion detection; security policies, policy formation and enforcement, risk assessment, cybercrime, law and ethics in information security, privacy and anonymity of data.

### 6. Artificial Intelligence — Cr Hr `3 (2-3)` (p. 32)
- **Pre-requisites:** Object Oriented Programming
- **Verbatim Course Content (Outline):**
  > An Introduction to Artificial Intelligence and its applications towards Knowledge Based Systems; Introduction to Reasoning and Knowledge Representation, Problem Solving by Searching (Informed searching, Uninformed searching, Heuristics, Local searching, Min-max algorithm, Alpha beta pruning, Game-playing); Case Studies: General Problem Solver, Eliza, Student, Macsyma; Learning from examples; ANN and Natural Language Processing; Recent trends in AI and applications of AI algorithms. Python programming language will be used to explore and illustrate various issues and techniques in Artificial Intelligence.

### 7. Computer Networks — Cr Hr `3 (2-3)` (p. 33)
- **Pre-requisites:** None
- **Verbatim Course Content (Outline):**
  > Introduction and protocols architecture, basic concepts of networking, network topologies, layered architecture, physical layer functionality, data link layer functionality, multiple access techniques, circuit switching and packet switching, LAN technologies, wireless networks, MAC addressing, networking devices, network layer protocols, IPv4 and IPv6, IP addressing, sub netting, CIDR, routing protocols, transport layer protocols, ports and sockets, connection establishment, flow and congestion control, application layer protocols, latest trends in computer networks.

### 8. Software Engineering — Cr Hr `3 (3-0)` (p. 34)
- **Pre-requisites:** None
- **Verbatim Course Content (Outline):**
  > Nature of Software, Overview of Software Engineering, Professional software development, Software engineering practice, Software process structure, Software process models, Agile software Development, Agile process models, Agile development techniques, Requirements engineering process, Functional and non-functional requirements, Context models, Interaction models, Structural models, behavioral models, model driven engineering, Architectural design, Design and implementation, UML diagrams, Design patterns, Software testing and quality assurance, Software evolution, Project management and project planning, configuration management, Software Process improvement

### 9. Operating Systems — Cr Hr `3 (2-3)` (p. 35)
- **Pre-requisites:** Data Structures
- **Verbatim Course Content (Outline):**
  > Operating systems basics, system calls, process concept and scheduling, inter-process communication, multithreaded programming, multithreading models, threading issues, process scheduling algorithms, thread scheduling, multiple-processor scheduling, synchronization, critical section, synchronization hardware, synchronization problems, deadlocks, detecting and recovering from deadlocks, memory management, swapping, contiguous memory allocation, segmentation & paging, virtual memory management, demand paging, thrashing, memory-mapped files, file systems, file concept, directory and disk structure, directory implementation, free space management, disk structure and scheduling, swap space management, system protection, virtual machines, operating system security

### 10. Analysis of Algorithms — Cr Hr `3 (3-0)` (p. 36)
- **Pre-requisites:** Data Structures
- **Verbatim Course Content (Outline):**
  > Introduction; role of algorithms in computing, Analysis on nature of input and size of input Asymptotic notations; Big-O, Big Ω, Big Θ, little-o, little-ω, Sorting Algorithm analysis, loop invariants, Recursion and recurrence relations; Algorithm Design Techniques, Brute Force Approach, Divide-and-conquer approach; Merge, Quick Sort, Greedy approach; Dynamic programming; Elements of Dynamic Programming, Search trees; Heaps; Hashing; Graph algorithms, shortest paths, sparse graphs, String matching; Introduction to complexity classes.

*(Note: CLO-1 and CLO-7 on p. 36 also explicitly mention best/expected/worst case behavior, single-source and all-pairs shortest paths, and minimum spanning trees.)*

---

## 4. Section II: BS Computer Science Domain Core — All 3 Official Courses (Appendix E, pp. 49–52)

Paper Code: **`CS`**. Each course carries **33.33% of Section II** (**8.33% of Part A**; 25% total).

### 11. Theory of Automata & Formal Languages — Cr Hr `3 (3-0)` (p. 50)
- **Source Note:** HEC curriculum
- **Pre-requisites:** None
- **Verbatim Course Content (Outline):**
  > Finite State Models: Language definitions preliminaries, Regular expressions/Regular languages, Finite automata (FAs), Transition graphs (TGs), NFAs, Kleene’s theorem, Transducers (automata with output), Pumping lemma and non-regular language. Grammars and PDA: CFGs, Derivations, derivation trees and ambiguity, Simplifying CFLs, Normal form grammars and parsing, Decidability, Context sensitive languages, grammars and linear bounded automata (LBA), Chomsky’s hierarchy of grammars. Turing Machines Theory: Turing machines, Post machine, Variations on TM, TM encoding, Universal Turing Machine, Defining Computers by TMs.

*(Note: "PDA" appears directly in the section heading "Grammars and PDA" and is preserved as its own checklist item.)*

### 12. Computer Architecture — Cr Hr `3 (2-3)` (p. 51)
- **Source Note:** Best practice (not in HEC 2023)
- **Pre-requisites:** Not specified in HEC 2023 curriculum
- **Verbatim Course Content (Outline):**
  > Computer abstractions and technology, performance metrics and benchmarks, Amdahl’s law, power and energy; instruction set architecture (RISC-V or MIPS), instruction formats and addressing modes, RISC vs CISC; computer arithmetic, integer and IEEE 754 floating-point units; single-cycle and multi-cycle datapath and control; pipelining, structural, data and control hazards, forwarding, stalls and branch prediction; memory hierarchy, cache organization (direct-mapped and set-associative), replacement and write policies, cache performance; virtual memory, page tables and TLBs; instruction-level parallelism, superscalar and out-of-order execution; data-level parallelism, vector, SIMD and GPU architectures; thread-level parallelism, multicore processors and cache coherence; I/O, buses and storage. Lab work using a hardware description language (Verilog/VHDL) or an architecture simulator.

### 13. Parallel and Distributed Computing — Cr Hr `3 (2-3)` (p. 52)
- **Source Note:** HEC curriculum
- **Pre-requisites:** Object Oriented Programming, Operating Systems
- **Verbatim Course Content (Outline):**
  > Asynchronous/synchronous computation/communication, concurrency control, fault tolerance, GPU architecture and programming, heterogeneity, interconnection topologies, load balancing, memory consistency model, memory hierarchies, Message passing interface (MPI), MIMD/SIMD, multithreaded programming, parallel algorithms & architectures, parallel I/O, performance analysis and tuning, power, programming models (data parallel, task parallel, process-centric, shared/distributed memory), scalability and performance studies, scheduling, storage systems, synchronization, and tools (Cuda, Swift, Globus, Condor, Amazon AWS, OpenStack, Cilk, gdb, threads, MPICH, OpenMP, Hadoop, FUSE).

---

## 5. PDF Typographical Notes & Fidelity Statement

1. **Minor original PDF typos noted without altering technical meaning:**
   - **Data Structures (p. 30):** Printed as `"dequeuer"` (refers to **deque** — double-ended queue) and `"M-way tress"` (refers to **M-way trees**).
   - **Programming Fundamentals (p. 27):** CLO-2 prints `"programing"` (programming).
   - **Software Engineering (p. 34):** CLO-1 prints `"activates"` (activities).
   - **Analysis of Algorithms (p. 36):** Slight punctuation omissions in the paragraph (`"size of input Asymptotic notations"`, `"little-ω, Sorting"`).
2. **Zero unofficial topics invented:** Every checklist item maps 1-to-1 to a phrase in the official HEC NSCT 2027 PDF course outlines or official CLOs. Compound outline entries were divided or grouped into logical learning sections strictly to preserve their exact original meaning.
3. **Part B separation:** Part B (Prompt-Writing Task) is tracked independently from the 13 technical subjects and is excluded from Section I, Section II, and Overall Technical Completion percentages.
