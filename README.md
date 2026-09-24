# 🛡️ OWASP Top 10 for LLM Applications — Visualised (2026 Edition)

**A static, interactive educational site that shows what LLM and generative-AI application vulnerabilities actually look like** — from the prompt, through the model, to what an attacker actually gets back.

Unlike jailbreaking playgrounds where you attack a live model, this project is a **visual museum exhibit**: step-by-step walkthroughs that show the anatomy of each risk using simulated, static demonstrations. No setup, no Docker, no live model calls.

This is the third in a series of sibling projects, following the exact same architecture and conventions as "OWASP Top 10 — Visualised" (general web applications) and "OWASP API Security Top 10 — Visualised", adapted for the 2026 LLM-specific list.

> 🎯 **Target audience:** Developers, ML engineers and security practitioners building LLM-powered features — chatbots, RAG (Retrieval-Augmented Generation) pipelines, coding assistants, agents — who want to understand the _shape_ of AI-specific security failures. No prior AI-security background needed.

---

## Viewing it

Open [OWASP LLM Top 10 (2026) Visualised](https://labs.codebykevin.dev/owasp-llm-visual/) in any modern browser. That's it — no build, no server, no dependencies.

Each category (LLM01–LLM10) walks through the same 5-step story: the normal flow, the underlying vulnerable design, the attack, the impact, and the fix — shown from multiple perspectives (chat UI, server code, devtools/terminal, database/vector-index, fixed code, defense principles). Dark/light theming follows your OS setting by default, with a manual toggle to override.

---

## Content Coverage

Each category's "Impact" step also cites real, documented incidents or peer-reviewed research findings illustrating that failure mode in practice — sourced directly from the OWASP Top 10 for LLM 2026 report's own extensive citation list.

| # | Category | Attack Vectors Demonstrated |
|---|----------|----------------------------|
| **LLM01** | Prompt Injection | Direct system-prompt override + indirect injection via a poisoned web page exfiltrating a conversation through a markdown image |
| **LLM02** | Sensitive Information Disclosure | Training-data memorization via a divergence prompt + a live API key leaked through an unredacted reasoning trace |
| **LLM03** | Excessive Agency | A hijacked email assistant with bundled send access, broad OAuth scope, and no confirmation step |
| **LLM04** | Supply Chain | A tampered model published under a trusted name + a typosquatted ML dependency exfiltrating credentials |
| **LLM05** | Data and Model Poisoning | A handful of planted documents hijacking a RAG knowledge base's retrieval for a specific query |
| **LLM06** | Unbounded Consumption | Reasoning-token exhaustion from a tiny prompt + high-volume querying to clone a model |
| **LLM07** | Misinformation | Hallucinated package names pre-registered by attackers ("slopsquatting") |
| **LLM08** | Hidden Context Exposure | Conversational probing reconstructing a system prompt's embedded API key and refusal rules |
| **LLM09** | Vector and Embedding Weaknesses | Cross-tenant leakage via a shared vector index + embedding inversion recovering "deleted" source text |
| **LLM10** | Improper Output Handling | Unparameterized LLM-generated SQL + unescaped chat output enabling stored XSS |

---

## Architecture

Three files, no build step, no framework: `index.html` (all content), `styles.css` (theming + a reusable "mock UI" component library), `script.js` (a single `DOMContentLoaded` handler wiring up all interactivity, with LLM-specific `localStorage` keys and glossary terms).

---

## License & Disclaimer

### Disclaimer

This project is an **educational resource** for defensive security awareness. All demonstrations use simulated, static examples. No real systems, models, or APIs are targeted, attacked, or harmed.

The techniques shown are for **defensive understanding only** — to help developers recognise, prevent, and fix these issues in their own AI applications.

**Unauthorised testing of systems you do not own is illegal** under:
- Computer Fraud and Abuse Act (CFAA) — United States
- Computer Misuse Act 1990 — United Kingdom
- Equivalent legislation in most jurisdictions worldwide

### Attribution

- Based on the [OWASP Top 10 for LLM Applications (2026)](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/) by the OWASP GenAI Security Project
- Not affiliated with or endorsed by the OWASP Foundation or the OWASP GenAI Security Project
- Real-world case studies and research findings cited for educational context only

### License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  <strong>Built with 🛡️ by a web developer learning security — for AI application developers learning security.</strong>
</p>
