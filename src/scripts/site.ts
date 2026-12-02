interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: Record<string, string | undefined>;
}

interface PagefindSearchResult {
  data: () => Promise<PagefindResultData>;
}

interface PagefindSearchResponse {
  results: PagefindSearchResult[];
}

interface PagefindModule {
  options?: (options: Record<string, unknown>) => Promise<void>;
  search: (query: string) => Promise<PagefindSearchResponse>;
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isZh = () => document.documentElement.lang.toLowerCase().startsWith('zh');

/* -------------------------------------------------------------------------
 * Theme
 * ---------------------------------------------------------------------- */

function initTheme(): void {
  const syncThemeColor = () => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    meta.content =
      document.documentElement.dataset.theme === 'dark' ? '#12141a' : '#f7f8fa';
  };

  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';

    const syncLabel = () => {
      const isDark = document.documentElement.dataset.theme === 'dark';
      button.setAttribute(
        'aria-label',
        isDark
          ? button.dataset.labelToLight ?? 'Switch to light mode'
          : button.dataset.labelToDark ?? 'Switch to dark mode',
      );
    };

    syncLabel();

    button.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.add('theme-transitioning');
      document.documentElement.dataset.theme = next;
      syncThemeColor();
      try {
        localStorage.setItem('theme', next);
      } catch {
        // Storage can be unavailable in private modes; the theme still applies.
      }
      syncLabel();
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-transitioning');
      }, 400);
    });
  });

  syncThemeColor();
}

/* -------------------------------------------------------------------------
 * Header shadow
 * ---------------------------------------------------------------------- */

let scrollTicking = false;

function updateHeader(): void {
  const header = document.querySelector('.site-header');
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
}

function onScroll(): void {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(() => {
    updateHeader();
    scrollTicking = false;
  });
}

window.addEventListener('scroll', onScroll, { passive: true });

/* -------------------------------------------------------------------------
 * Mobile menu
 * ---------------------------------------------------------------------- */

document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest?.('.mobile-panel a');
  if (!link) return;
  link.closest('details')?.removeAttribute('open');
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  document.querySelectorAll<HTMLDetailsElement>('.mobile-nav[open]').forEach((details) => {
    details.removeAttribute('open');
    details.querySelector<HTMLElement>('summary')?.focus();
  });
});

/* -------------------------------------------------------------------------
 * Scroll reveals
 * ---------------------------------------------------------------------- */

let revealObserver: IntersectionObserver | null = null;

function initReveal(): void {
  const elements = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (elements.length === 0) return;

  if (reducedMotion) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  revealObserver?.disconnect();
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        revealObserver?.unobserve(entry.target);
      }
    },
    { threshold: 0.14, rootMargin: '0px 0px -8% 0px' },
  );

  elements.forEach((element) => {
    if (element.classList.contains('is-visible')) return;
    revealObserver?.observe(element);
  });
}

/* -------------------------------------------------------------------------
 * Code copy buttons
 * ---------------------------------------------------------------------- */

const copyIcon = '<svg class="icon" aria-hidden="true"><use href="#icon-copy"/></svg>';
const checkIcon = '<svg class="icon" aria-hidden="true"><use href="#icon-check"/></svg>';

function initCodeCopy(): void {
  document.querySelectorAll<HTMLPreElement>('.prose pre').forEach((pre) => {
    if (pre.dataset.copyReady === 'true') return;
    pre.dataset.copyReady = 'true';

    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    pre.parentNode?.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-code';
    button.setAttribute('aria-live', 'polite');
    button.innerHTML = `${copyIcon}<span>${isZh() ? '复制' : 'Copy'}</span>`;

    button.addEventListener('click', async () => {
      const code = pre.querySelector('code') ?? pre;
      const text = code.textContent ?? '';
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', 'true');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      button.innerHTML = `${checkIcon}<span>${isZh() ? '已复制' : 'Copied'}</span>`;
      window.setTimeout(() => {
        button.innerHTML = `${copyIcon}<span>${isZh() ? '复制' : 'Copy'}</span>`;
      }, 1600);
    });

    wrapper.appendChild(button);
  });
}

/* -------------------------------------------------------------------------
 * Table of contents
 * ---------------------------------------------------------------------- */

let tocObserver: IntersectionObserver | null = null;

function initToc(): void {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.toc-link[href^="#"]'),
  );
  if (links.length === 0) return;

  const headings = [
    ...new Set(
      links
        .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
        .filter((heading): heading is HTMLElement => heading !== null),
    ),
  ];
  if (headings.length === 0) return;

  const setActive = (id: string) => {
    links.forEach((link) => {
      link.classList.toggle('is-active', link.hash === `#${id}`);
    });
  };

  tocObserver?.disconnect();
  tocObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id);
      }
    },
    { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
  );

  headings.forEach((heading) => tocObserver?.observe(heading));
}

/* -------------------------------------------------------------------------
 * Table of contents dialog (narrow screens)
 * ---------------------------------------------------------------------- */

function initTocDialog(): void {
  const dialog = document.querySelector<HTMLDialogElement>('#toc-dialog');
  if (!dialog) return;

  if (dialog.dataset.bound !== 'true') {
    dialog.dataset.bound = 'true';

    dialog.querySelector<HTMLElement>('[data-toc-close]')?.addEventListener('click', () => {
      dialog.close();
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => dialog.close());
    });
  }

  document.querySelectorAll<HTMLElement>('[data-toc-open]').forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';
    button.addEventListener('click', () => {
      if (!dialog.open) dialog.showModal();
    });
  });
}

/* -------------------------------------------------------------------------
 * Search
 * ---------------------------------------------------------------------- */

let pagefindPromise: Promise<PagefindModule> | null = null;
let searchTimer: number | null = null;
let searchToken = 0;
let activeResult = -1;

/** Served from `dist/pagefind/` after the build; absent during development. */
const PAGEFIND_MODULE_URL = '/pagefind/pagefind.js';

async function loadPagefind(): Promise<PagefindModule | null> {
  if (import.meta.env.DEV) return null;
  if (!pagefindPromise) {
    pagefindPromise = import(/* @vite-ignore */ PAGEFIND_MODULE_URL).then(
      async (module: unknown) => {
        const pagefind = module as PagefindModule;
        await pagefind.options?.({ excerptLength: 28 });
        return pagefind;
      },
    );
  }
  try {
    return await pagefindPromise;
  } catch {
    pagefindPromise = null;
    return null;
  }
}

function renderSearchResults(
  list: HTMLUListElement,
  status: HTMLElement,
  results: PagefindResultData[],
  dialog: HTMLDialogElement,
): void {
  list.replaceChildren();
  activeResult = -1;

  if (results.length === 0) {
    status.textContent = dialog.dataset.empty ?? '';
    return;
  }

  const one = dialog.dataset.resultsOne ?? '1 result';
  const many = (dialog.dataset.resultsMany ?? '{count} results').replace(
    '{count}',
    String(results.length),
  );
  status.textContent = results.length === 1 ? one : many;

  results.forEach((result, index) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'search-result';
    link.href = result.url;

    const title = document.createElement('div');
    title.className = 'search-result-title';
    title.textContent = result.meta.title ?? result.url;

    const excerpt = document.createElement('div');
    excerpt.className = 'search-result-excerpt';
    excerpt.innerHTML = result.excerpt;

    link.append(title, excerpt);
    link.addEventListener('mouseenter', () => {
      activeResult = index;
      list.querySelectorAll('.search-result').forEach((item, i) => {
        item.classList.toggle('is-active', i === index);
      });
    });

    item.appendChild(link);
    list.appendChild(item);
  });
}

async function runSearch(dialog: HTMLDialogElement, query: string): Promise<void> {
  const input = dialog.querySelector<HTMLInputElement>('.search-input');
  const list = dialog.querySelector<HTMLUListElement>('.search-results');
  const status = dialog.querySelector<HTMLElement>('.search-status');
  if (!input || !list || !status) return;

  const token = ++searchToken;
  list.replaceChildren();
  activeResult = -1;

  if (!query.trim()) {
    status.textContent = '';
    return;
  }

  const pagefind = await loadPagefind();
  if (token !== searchToken) return;

  if (!pagefind) {
    status.textContent = dialog.dataset.unavailable ?? '';
    return;
  }

  status.textContent = dialog.dataset.loading ?? '';
  try {
    const response = await pagefind.search(query.trim());
    if (token !== searchToken) return;
    const results = await Promise.all(response.results.slice(0, 8).map((result) => result.data()));
    if (token !== searchToken) return;
    renderSearchResults(list, status, results, dialog);
  } catch {
    if (token !== searchToken) return;
    status.textContent = dialog.dataset.unavailable ?? '';
  }
}

function initSearch(): void {
  const dialog = document.querySelector<HTMLDialogElement>('#search-dialog');
  if (!dialog) return;

  if (dialog.dataset.bound !== 'true') {
    dialog.dataset.bound = 'true';

    dialog.querySelector<HTMLElement>('[data-search-close]')?.addEventListener('click', () => {
      dialog.close();
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    const input = dialog.querySelector<HTMLInputElement>('.search-input');
    input?.addEventListener('input', () => {
      if (searchTimer !== null) window.clearTimeout(searchTimer);
      const query = input.value;
      searchTimer = window.setTimeout(() => {
        void runSearch(dialog, query);
      }, 160);
    });

    input?.addEventListener('keydown', (event) => {
      const results = Array.from(dialog.querySelectorAll<HTMLAnchorElement>('.search-result'));
      if (results.length === 0) return;

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        activeResult =
          event.key === 'ArrowDown'
            ? (activeResult + 1) % results.length
            : (activeResult - 1 + results.length) % results.length;
        results.forEach((result, index) => {
          result.classList.toggle('is-active', index === activeResult);
        });
        results[activeResult]?.scrollIntoView({ block: 'nearest' });
      }

      if (event.key === 'Enter' && activeResult >= 0) {
        event.preventDefault();
        results[activeResult]?.click();
      }
    });
  }

  document.querySelectorAll<HTMLElement>('[data-search-open]').forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';
    button.addEventListener('click', () => {
      dialog.showModal();
      const input = dialog.querySelector<HTMLInputElement>('.search-input');
      input?.focus();
      input?.select();
      void loadPagefind().then((pagefind) => {
        const status = dialog.querySelector<HTMLElement>('.search-status');
        if (!pagefind && status && !status.textContent) {
          status.textContent = dialog.dataset.unavailable ?? '';
        }
      });
    });
  });
}

/* -------------------------------------------------------------------------
 * Boot
 * ---------------------------------------------------------------------- */

function initPage(): void {
  initTheme();
  updateHeader();
  initReveal();
  initCodeCopy();
  initToc();
  initTocDialog();
  initSearch();
}

document.addEventListener('astro:page-load', initPage);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPage, { once: true });
} else {
  initPage();
}
