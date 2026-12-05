# 0013 — A very large subsection is split by its learning standards

Form 3 Asas Sains Komputer, Bab 2 (Perwakilan Data) has a single textbook subsection, 2.1, covering six learning standards and about thirty pages. One page per subsection (ADR-0008, ADR-0010) would make one page of the whole chapter.

**Decision**

- This chapter's Sections follow the learning standards: 2.1.1, 2.1.2, 2.1.3, and one page for 2.1.4–2.1.6. Their numbers are the textbook's own.
- Other chapters keep one page per subsection.
- `Chapter.subject` is optional (Matematik by default). It names the subject on the home page and switches on the subject's design language (`.theme-ask`, from `docs/design-language/`).
- Caesar Cipher follows the textbook's lesson pages (K = 5 turns A into V). Pentaksiran objective questions 2 and 4 and Uji Kendiri 2.1 question 6 assume the opposite direction, so the page says so.
- Malay only for now.

**Built:** all four pages. The Latihan of 2.1.1, 2.1.2 and 2.1.4–2.1.6 are multiple-choice questions about ideas and situations; their answers are authored beside each question, an exception to the rule that a Latihan's answer is derived.
