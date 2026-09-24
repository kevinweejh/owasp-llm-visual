/* ============================================================
   OWASP LLM TOP 10 VISUALISED — Interactive Script
   ============================================================ */

// --- Jargon Glossary Data ---
// Each entry's `match` strings are matched case-insensitively, whole-word,
// wherever they appear in prose (code/terminal blocks are left untouched
// so simulated attack output still reads like real output). Declared at
// top level (not inside DOMContentLoaded) so glossary.html can render the
// full reference list from this same array after loading this script.
const GLOSSARY_TERMS = [
  { match: ['LLM', 'LLMs', 'Large Language Model'], text: 'Large Language Model — a model trained on huge amounts of text to predict and generate language. It has no built-in concept of "instructions" versus "data" — everything it reads is just tokens in the same stream.' },
  { match: ['RAG', 'Retrieval-Augmented Generation', 'Retrieval Augmented Generation'], text: "Retrieval-Augmented Generation — instead of relying only on what a model memorized during training, the application looks up relevant documents (usually via a vector search) and pastes them into the prompt so the model can answer using current, specific information." },
  { match: ['system prompt'], text: "The instructions an application developer gives the model before the user's message — defining its role, its rules, and what it should refuse to do. It sits in the same context window as everything else the model reads, so it isn't a hard security boundary." },
  { match: ['jailbreak', 'jailbreaking', 'jailbroken'], text: "Crafting input specifically to make a model ignore its safety training and produce content or actions it was designed to refuse — a subset of prompt injection aimed at the model's own guardrails rather than an application's logic." },
  { match: ['LoRA', 'Low-Rank Adaptation'], text: 'Low-Rank Adaptation — a lightweight way to fine-tune a large model by training a small "adapter" instead of the full model, then applying it on top of the original weights. Popular because it is cheap, but that same adapter is an easy place to hide a backdoor.' },
  { match: ['fine-tuning', 'fine-tuned', 'fine-tune'], text: "Taking an already-trained model and training it further on a smaller, specific dataset so it performs better on a narrower task — but also creates a fresh opportunity to poison the model or make it memorize sensitive examples." },
  { match: ['embedding', 'embeddings'], text: 'A numerical vector representing the meaning of a piece of text, image, or audio, positioned so that similar content ends up close together in that vector space. What "similarity search" actually searches over.' },
  { match: ['vector database', 'vector store', 'vector index'], text: 'A database built to store embeddings and quickly find the ones most similar to a given query vector — the retrieval engine behind most RAG systems and vector-backed agent memory.' },
  { match: ['hallucination', 'hallucinate', 'hallucinated', 'confabulation', 'confabulate'], text: "A model generating a confident, fluent, plausible-sounding answer that is factually wrong or entirely fabricated — a non-existent package name, a citation that doesn't exist, a policy clause that was never written." },
  { match: ['agent', 'agentic', 'AI agent'], text: 'An LLM-based system that can take actions — calling tools, querying databases, sending messages — rather than just producing text, often looping through multiple model calls to plan and execute a task.' },
  { match: ['context window'], text: "The full block of text (system prompt, conversation history, retrieved documents, tool outputs) a model processes at once to produce its next response. Everything inside it is just tokens on one stream, with no enforced boundary between instructions and data." },
  { match: ['token', 'tokens'], text: 'The basic unit a language model reads and generates — roughly a word-piece. API usage and cost are typically billed per token, which is why unbounded input or output length becomes a resource-consumption risk.' },
  { match: ['denial of wallet', 'Denial of Wallet', 'DoW'], text: "An attack that doesn't take a service offline, but instead runs up its pay-per-use cloud or API bill to an unsustainable level by triggering large numbers of expensive operations." },
  { match: ['PII', 'Personally Identifiable Information'], text: 'Personally Identifiable Information — any data that can identify a specific person (name, SSN, email, etc.). Exposing it is what triggers most data-breach laws and fines.' },
  { match: ['PHI', 'Protected Health Information'], text: "Protected Health Information — health-related data tied to an identifiable person, covered in the US by HIPAA. A leaked medical record or diagnosis is PHI even without a name attached, if the person can still be identified." },
  { match: ['GDPR', 'General Data Protection Regulation'], text: "General Data Protection Regulation — the EU's data-protection law, allowing fines of up to €20M or 4% of global revenue for mishandling personal data, and setting strict breach-notification deadlines." },
  { match: ['quantization', 'quantized'], text: 'Compressing a model\'s weights to lower precision (e.g. from 16-bit to 4-bit numbers) so it runs faster and fits in less memory — a separate artifact from the original that can be crafted to behave differently than the full-precision version it was derived from.' },
  { match: ['membership inference', 'membership-inference'], text: "Determining whether a specific piece of data was part of a model's training set — without ever seeing the data itself — by studying how the model responds to it. Can itself be a reportable privacy breach, even with no content extracted." },
  { match: ['red-teaming', 'red team', 'red-team'], text: "Deliberately attacking your own system the way a real adversary would, before they do — to find exploitable weaknesses under realistic, adaptive conditions rather than relying on a checklist." },
  { match: ['guardrails'], text: "Application-level checks (filters, classifiers, policies) placed around a model to catch unsafe input or output — a useful layer of defense, but not a hard boundary, since a sufficiently clever prompt can often evade them." },
  { match: ['slopsquatting'], text: 'Registering a malicious package under a name that coding-assistant LLMs are known to hallucinate, so a developer who trusts the AI\'s suggestion and installs it unknowingly pulls in attacker-controlled code.' },
  { match: ['human-in-the-loop'], text: 'A control requiring a person to review and approve an action before it takes effect — the standard defense for anything privileged, irreversible, or high-impact that an AI system might otherwise do on its own.' },
  { match: ['circuit breaker'], text: 'A safeguard that automatically halts or throttles a process once it crosses a defined threshold (too many steps, too much time, too much cost) — stopping a runaway loop before it causes serious damage.' },
  { match: ['XSS', 'Cross-Site Scripting', 'Cross-site Scripting'], text: "Cross-Site Scripting — getting a browser to execute attacker-controlled script inside a page it trusts, typically by injecting that script into content the page renders without escaping it." },
  { match: ['CVE', 'CVEs', 'Common Vulnerabilities and Exposures'], text: 'Common Vulnerabilities and Exposures — a public, uniquely-numbered catalog entry for a specific known vulnerability, used to reference it unambiguously across tools and reports.' },
  { match: ['CVSS', 'Common Vulnerability Scoring System'], text: "Common Vulnerability Scoring System — a standardized 0-to-10 severity score for a vulnerability, used to help prioritize which ones to fix first." }
];

document.addEventListener('DOMContentLoaded', () => {

  // --- Disclosure Modal ---
  // A true modal (backdrop + centered card), dismissible via the button,
  // Escape, or a backdrop click — persisted so it only ever shows once per
  // browser. Unlike a persistent banner it can't be left open indefinitely,
  // and while open it locks body scroll and traps Tab on its one control.
  (function initDisclosureModal() {
    const modal = document.getElementById('disclosureBanner');
    if (!modal) return;
    const STORAGE_KEY = 'owasp-llm-disclosure-dismissed';
    const dismissBtn = modal.querySelector('.disclosure-dismiss');

    window.dismissBanner = () => {
      modal.classList.add('dismissed');
      document.body.style.overflow = '';
      localStorage.setItem(STORAGE_KEY, 'true');
    };

    if (localStorage.getItem(STORAGE_KEY) === 'true') {
      modal.classList.add('dismissed');
      return;
    }

    document.body.style.overflow = 'hidden';
    if (dismissBtn) dismissBtn.focus();

    modal.addEventListener('click', (e) => {
      if (e.target === modal) window.dismissBanner();
    });

    document.addEventListener('keydown', (e) => {
      if (modal.classList.contains('dismissed')) return;
      if (e.key === 'Escape') {
        window.dismissBanner();
      } else if (e.key === 'Tab') {
        // Only one focusable control exists in the modal — keep focus
        // pinned there instead of letting Tab reach the page behind it.
        e.preventDefault();
        if (dismissBtn) dismissBtn.focus();
      }
    });
  })();

  // --- Theme Toggle (auto / light / dark) ---
  (function initThemeToggle() {
    const STORAGE_KEY = 'owasp-llm-theme';
    const toggle = document.getElementById('themeToggle');
    const icon = toggle.querySelector('.theme-toggle-icon');
    const ICON_IDS = { auto: 'icon-desktop', light: 'icon-sun', dark: 'icon-moon' };
    const NEXT = { auto: 'light', light: 'dark', dark: 'auto' };
    const LABELS = {
      auto: 'Theme: Auto (matches system). Activate to switch to light theme.',
      light: 'Theme: Light. Activate to switch to dark theme.',
      dark: 'Theme: Dark. Activate to switch to auto (matches system).'
    };

    function currentMode() {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored === 'light' || stored === 'dark' ? stored : 'auto';
    }

    function applyMode(mode) {
      if (mode === 'auto') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.removeItem(STORAGE_KEY);
      } else {
        document.documentElement.setAttribute('data-theme', mode);
        localStorage.setItem(STORAGE_KEY, mode);
      }
      icon.querySelector('use').setAttribute('href', `#${ICON_IDS[mode]}`);
      toggle.setAttribute('aria-label', LABELS[mode]);
      toggle.title = LABELS[mode];
    }

    applyMode(currentMode());

    toggle.addEventListener('click', () => {
      applyMode(NEXT[currentMode()]);
    });
  })();

  // --- Step Navigation ---
  const vulnSections = document.querySelectorAll('.vuln-section:not(.wip-section)');

  function setActiveTab(step, tab) {
    const viewName = tab.dataset.view;
    step.querySelectorAll('.view-tab').forEach(t => {
      const isActive = t === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      t.tabIndex = isActive ? 0 : -1;
    });
    step.querySelectorAll('.view-panel').forEach(p => {
      p.classList.toggle('active', p.dataset.view === viewName);
    });
  }

  vulnSections.forEach(section => {
    const vulnId = section.id;
    const stepContainer = section.querySelector('.step-container');
    const steps = stepContainer.querySelectorAll('.step');
    const stepDots = section.querySelectorAll('.step-dot');
    const stepNav = section.querySelector('.step-nav');
    const prevBtn = stepNav.querySelector('.prev');
    const nextBtn = stepNav.querySelector('.next');
    const indicator = stepNav.querySelector('.step-indicator');
    const totalSteps = steps.length;
    let currentStep = 1;

    function goToStep(n) {
      if (n < 1 || n > totalSteps) return;
      currentStep = n;

      // Update steps
      steps.forEach(s => s.classList.remove('active'));
      steps[currentStep - 1].classList.add('active');

      // Update dots
      stepDots.forEach((dot, i) => {
        dot.classList.remove('active', 'completed');
        if (i + 1 === currentStep) dot.classList.add('active');
        else if (i + 1 < currentStep) dot.classList.add('completed');
      });

      // Update nav
      prevBtn.disabled = currentStep === 1;
      nextBtn.disabled = currentStep === totalSteps;
      indicator.textContent = `Step ${currentStep} of ${totalSteps}`;

      // Reset view tabs to first active view in new step
      const activeStep = steps[currentStep - 1];
      const tabs = activeStep.querySelectorAll('.view-tab');
      if (tabs.length > 0) setActiveTab(activeStep, tabs[0]);
    }

    // Dot clicks
    stepDots.forEach(dot => {
      dot.addEventListener('click', () => {
        goToStep(parseInt(dot.dataset.step));
      });
    });

    // Prev / Next buttons
    prevBtn.addEventListener('click', () => goToStep(currentStep - 1));
    nextBtn.addEventListener('click', () => goToStep(currentStep + 1));

    // Keyboard nav within section — ignore text-editing controls, which
    // handle their own arrow keys natively. Widgets with their own arrow-key
    // semantics (e.g. the tablist below) are responsible for calling
    // stopPropagation() themselves when they act, so this listener doesn't
    // need to know about them.
    section.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight') goToStep(currentStep + 1);
      if (e.key === 'ArrowLeft') goToStep(currentStep - 1);
    });
  });

  // --- View Tab Switching ---
  document.addEventListener('click', (e) => {
    const tab = e.target.closest('.view-tab');
    if (!tab) return;

    const step = tab.closest('.step');
    setActiveTab(step, tab);
  });

  // Roving-tabindex arrow-key navigation within a tablist (ARIA APG pattern).
  // Registered on the capture phase so it always runs before any bubble-phase
  // listener on an ancestor (e.g. each section's step-nav listener above),
  // regardless of DOM nesting — then stops propagation once it actually acts,
  // so that listener never sees a key this one already handled.
  document.addEventListener('keydown', (e) => {
    const currentTab = e.target.closest('.view-tab');
    if (!currentTab) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;

    const tabs = Array.from(currentTab.closest('.view-tabs').querySelectorAll('.view-tab'));
    const currentIndex = tabs.indexOf(currentTab);
    let nextIndex = currentIndex;
    if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = tabs.length - 1;

    e.preventDefault();
    e.stopPropagation();
    const nextTab = tabs[nextIndex];
    setActiveTab(nextTab.closest('.step'), nextTab);
    nextTab.focus();
  }, true);

  // --- Sticky Nav Scroll Offset ---
  // Exposes .vuln-nav's real rendered height as --nav-offset so scroll-margin-top
  // (styles.css, .vuln-section) can push scroll targets down by that much — honored
  // by both scrollIntoView() below and native #aNN anchor navigation.
  (function initNavOffset() {
    const navBar = document.querySelector('.vuln-nav');
    if (!navBar) return;
    const setNavOffset = () => {
      document.documentElement.style.setProperty('--nav-offset', `${navBar.getBoundingClientRect().height}px`);
    };
    setNavOffset();
    window.addEventListener('resize', setNavOffset);
  })();

  // --- Sticky Nav Active State ---
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.vuln-section');

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navItems.forEach(item => {
          item.classList.toggle('active', item.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // --- Smooth Scroll for Nav ---
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(item.getAttribute('href'));
      if (target) {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // --- Scroll Focus Fade ---
  // Desktop-only visual aid: dims the hero/intro as the user scrolls past
  // them, dims the sticky nav until it's actually reached, and dims each
  // vuln-section the further its center sits from the viewport's center —
  // so whichever section dominates the viewport reads as the focal point.
  // Distances are computed in viewport pixels (not % of element height) so
  // it self-normalizes across sections of very different heights.
  (function initScrollFade() {
    const fadeFloor = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scroll-fade-floor')) || 0.45;
    const heroEls = [document.querySelector('.site-header'), document.querySelector('.about-section')].filter(Boolean);
    const nav = document.querySelector('.vuln-nav');
    const fadeSections = Array.from(document.querySelectorAll('.vuln-section:not(.wip-section)'));
    const allEls = [...heroEls, nav, ...fadeSections].filter(Boolean);

    const mqDesktop = window.matchMedia('(min-width: 769px)');
    const mqReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let enabled = false;
    let ticking = false;

    function update() {
      ticking = false;
      if (!enabled) return;
      const viewportHeight = window.innerHeight;
      const fadeDistance = viewportHeight * 0.6;
      const viewportCenter = viewportHeight / 2;
      const crossfadeDistance = viewportHeight;

      // Batch every layout read (getBoundingClientRect) before any write
      // (style.opacity) — interleaving them forces a synchronous layout
      // recalc per element instead of once per frame.
      const groupBottom = heroEls.length
        ? Math.max(...heroEls.map(el => el.getBoundingClientRect().bottom))
        : null;
      const navTop = nav ? nav.getBoundingClientRect().top : null;
      const sectionRects = fadeSections.map(section => section.getBoundingClientRect());

      if (groupBottom !== null) {
        // Fade the header and about-section as one unit, keyed off whichever
        // sits lowest (normally .about-section) — otherwise the shorter
        // header would dim out before the section beneath it does.
        const progress = Math.min(Math.max(groupBottom / fadeDistance, 0), 1);
        const opacity = fadeFloor + (1 - fadeFloor) * progress;
        heroEls.forEach(el => { el.style.opacity = opacity; });
      }

      if (nav) {
        const progress = Math.min(Math.max(1 - navTop / fadeDistance, 0), 1);
        nav.style.opacity = fadeFloor + (1 - fadeFloor) * progress;
      }

      fadeSections.forEach((section, i) => {
        const rect = sectionRects[i];
        const sectionCenter = rect.top + rect.height / 2;
        const progress = Math.min(Math.abs(sectionCenter - viewportCenter) / crossfadeDistance, 1);
        section.style.opacity = 1 - (1 - fadeFloor) * progress;
      });
    }

    function onScrollOrResize() {
      if (!enabled || ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }

    function enable() {
      if (enabled) return;
      enabled = true;
      allEls.forEach(el => el.classList.add('scroll-fade'));
      update();
      window.addEventListener('scroll', onScrollOrResize, { passive: true });
      window.addEventListener('resize', onScrollOrResize);
    }

    function disable() {
      if (!enabled) return;
      enabled = false;
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      allEls.forEach(el => {
        el.style.opacity = '';
        el.classList.remove('scroll-fade');
      });
    }

    function evaluate() {
      if (mqDesktop.matches && !mqReducedMotion.matches) enable();
      else disable();
    }

    mqDesktop.addEventListener('change', evaluate);
    mqReducedMotion.addEventListener('change', evaluate);
    evaluate();
  })();

  // --- Jargon Glossary ---
  // GLOSSARY_TERMS itself is declared at the top of this file (outside this
  // handler) so glossary.html can reuse it after loading this same script.
  (function initGlossary() {
    const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const patterns = [];
    const lookup = new Map();
    GLOSSARY_TERMS.forEach((entry, i) => {
      entry.match.forEach(m => {
        patterns.push(m);
        lookup.set(m.toLowerCase(), i);
      });
    });
    patterns.sort((a, b) => b.length - a.length);
    const combined = new RegExp('\\b(' + patterns.map(escapeRegex).join('|') + ')\\b', 'gi');

    // Skip navigation/chrome and anything inside real code/terminal output —
    // wrapping simulated attack code would break its illusion and risks
    // matching literal syntax (e.g. JSON field names) instead of prose.
    const skipTags = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'BUTTON', 'A']);
    const skipSelector = '.site-header, .disclosure-banner, .vuln-nav, .site-footer, ' +
      '.code-header, .mock-devtools, .mock-browser, .db-header, .code-badge-fixed, .pipeline-diagram, .dep-node, .glossary-term';

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        let el = node.parentElement;
        while (el) {
          if (skipTags.has(el.tagName)) return NodeFilter.FILTER_REJECT;
          if (el.matches(skipSelector)) return NodeFilter.FILTER_REJECT;
          el = el.parentElement;
        }
        return node.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) textNodes.push(node);

    textNodes.forEach(textNode => {
      const text = textNode.textContent;
      combined.lastIndex = 0;

      // Collect raw matches first, then merge adjacent matches of the same
      // term (e.g. "Server-Side Request Forgery (SSRF)") into a single span
      // instead of two separate underlined spans back-to-back.
      const rawMatches = [];
      let match;
      while ((match = combined.exec(text))) {
        const termIndex = lookup.get(match[0].toLowerCase());
        if (termIndex === undefined) continue;
        rawMatches.push({ start: match.index, end: match.index + match[0].length, termIndex });
      }
      if (!rawMatches.length) return;

      const merged = [];
      rawMatches.forEach(m => {
        const prev = merged[merged.length - 1];
        if (prev && prev.termIndex === m.termIndex && /^[\s(),—-]{0,4}$/.test(text.slice(prev.end, m.start))) {
          prev.end = m.end;
        } else {
          merged.push({ ...m });
        }
      });

      // If merging swallowed an opening "(" from the connector (e.g. "JWT
      // (JSON Web Token)"), pull in the matching ")" immediately after too,
      // otherwise the span text ends up missing its closing paren.
      merged.forEach(m => {
        const span = text.slice(m.start, m.end);
        const openParens = (span.match(/\(/g) || []).length;
        const closeParens = (span.match(/\)/g) || []).length;
        if (openParens > closeParens && text[m.end] === ')') {
          m.end += 1;
        }
      });

      const frag = document.createDocumentFragment();
      let lastIndex = 0;
      merged.forEach(m => {
        frag.appendChild(document.createTextNode(text.slice(lastIndex, m.start)));
        const span = document.createElement('span');
        span.className = 'jargon';
        span.tabIndex = 0;
        span.setAttribute('role', 'button');
        span.setAttribute('aria-expanded', 'false');
        span.setAttribute('aria-controls', 'jargon-popover');
        span.dataset.term = m.termIndex;
        span.textContent = text.slice(m.start, m.end);
        frag.appendChild(span);
        lastIndex = m.end;
      });
      frag.appendChild(document.createTextNode(text.slice(lastIndex)));
      textNode.parentNode.replaceChild(frag, textNode);
    });

    // --- Popover ---
    const popover = document.createElement('div');
    popover.id = 'jargon-popover';
    popover.className = 'jargon-popover';
    // role="group" (not "tooltip") because this contains a focusable close
    // button — ARIA forbids focusable descendants inside role="tooltip".
    popover.setAttribute('role', 'group');
    popover.setAttribute('aria-hidden', 'true');
    popover.tabIndex = -1;
    popover.innerHTML =
      '<button class="jargon-popover-close" aria-label="Close definition">✕</button>' +
      '<span class="jargon-popover-term"></span>' +
      '<span class="jargon-popover-text"></span>';
    document.body.appendChild(popover);
    const popoverTerm = popover.querySelector('.jargon-popover-term');
    const popoverText = popover.querySelector('.jargon-popover-text');
    const popoverClose = popover.querySelector('.jargon-popover-close');
    popoverClose.tabIndex = -1;
    popoverClose.addEventListener('click', hidePopover);

    let activeSpan = null;
    let hoverTimer = null;

    function showPopover(span, moveFocus) {
      const entry = GLOSSARY_TERMS[Number(span.dataset.term)];
      if (!entry) return;
      if (activeSpan) {
        activeSpan.classList.remove('jargon-active');
        activeSpan.setAttribute('aria-expanded', 'false');
      }
      activeSpan = span;
      span.classList.add('jargon-active');
      span.setAttribute('aria-expanded', 'true');
      popoverTerm.textContent = span.textContent;
      popoverText.textContent = entry.text;
      // aria-label carries the full definition so a screen reader announces
      // it as soon as focus lands on the popover, without depending on
      // browse-mode traversal of the (non-focusable) term/text spans.
      popover.setAttribute('aria-label', `${span.textContent}: ${entry.text}`);
      popover.setAttribute('aria-hidden', 'false');
      popoverClose.tabIndex = 0;
      popover.classList.add('visible');

      const rect = span.getBoundingClientRect();
      const popRect = popover.getBoundingClientRect();
      let top = rect.bottom + 10;
      let arrow = 'top';
      if (top + popRect.height > window.innerHeight - 12) {
        top = rect.top - popRect.height - 10;
        arrow = 'bottom';
      }
      let left = rect.left + rect.width / 2 - popRect.width / 2;
      left = Math.max(12, Math.min(left, window.innerWidth - popRect.width - 12));
      popover.style.top = `${Math.max(12, top)}px`;
      popover.style.left = `${left}px`;
      popover.dataset.arrow = arrow;
      const arrowLeft = Math.max(12, Math.min(rect.left + rect.width / 2 - left - 6, popRect.width - 24));
      popover.style.setProperty('--arrow-left', `${arrowLeft}px`);

      if (moveFocus) popover.focus();
    }

    function hidePopover() {
      const shouldRestoreFocus = popover.contains(document.activeElement);
      const trigger = activeSpan;
      popover.classList.remove('visible');
      popover.setAttribute('aria-hidden', 'true');
      popoverClose.tabIndex = -1;
      if (activeSpan) {
        activeSpan.classList.remove('jargon-active');
        activeSpan.setAttribute('aria-expanded', 'false');
      }
      activeSpan = null;
      if (shouldRestoreFocus && trigger) trigger.focus();
    }

    document.addEventListener('click', (e) => {
      const span = e.target.closest('.jargon');
      if (span) {
        e.stopPropagation();
        if (activeSpan === span && popover.classList.contains('visible')) hidePopover();
        else showPopover(span, false);
        return;
      }
      if (!e.target.closest('.jargon-popover')) hidePopover();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { hidePopover(); return; }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('jargon')) {
        e.preventDefault();
        showPopover(e.target, true);
      }
    });

    // Hover preview on precise pointers (desktop); touch devices rely on tap
    // (click, above). Tracked live via matchMedia (not a one-time check) so a
    // hybrid device that docks/undocks a mouse mid-session gets hover preview
    // attached or removed to match its current pointer capability.
    function onJargonMouseOver(e) {
      const span = e.target.closest('.jargon');
      if (!span) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => showPopover(span, false), 120);
    }
    function onJargonMouseOut(e) {
      const span = e.target.closest('.jargon');
      if (!span) return;
      const to = e.relatedTarget;
      if (to && to.closest && to.closest('.jargon-popover')) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(hidePopover, 200);
    }
    // Mirror of the above: also dismiss when the mouse leaves the popover
    // itself (reached by moving off the triggering .jargon span onto it)
    // into blank space, rather than back onto a .jargon span.
    function onPopoverMouseOut(e) {
      const to = e.relatedTarget;
      if (to && to.closest && (to.closest('.jargon-popover') || to.closest('.jargon'))) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(hidePopover, 200);
    }

    const mqFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let hoverListenersAttached = false;

    function syncHoverListeners() {
      if (mqFinePointer.matches && !hoverListenersAttached) {
        document.addEventListener('mouseover', onJargonMouseOver);
        document.addEventListener('mouseout', onJargonMouseOut);
        popover.addEventListener('mouseout', onPopoverMouseOut);
        hoverListenersAttached = true;
      } else if (!mqFinePointer.matches && hoverListenersAttached) {
        document.removeEventListener('mouseover', onJargonMouseOver);
        document.removeEventListener('mouseout', onJargonMouseOut);
        popover.removeEventListener('mouseout', onPopoverMouseOut);
        hoverListenersAttached = false;
      }
    }

    mqFinePointer.addEventListener('change', syncHoverListeners);
    syncHoverListeners();
  })();

});
