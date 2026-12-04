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
      window.dispatchEvent(new CustomEvent('themechange'));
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

function isMermaidBlock(pre: HTMLPreElement): boolean {
  return pre.dataset.language === 'mermaid' || Boolean(pre.querySelector('code.language-mermaid'));
}

function initCodeCopy(): void {
  document.querySelectorAll<HTMLPreElement>('.prose pre').forEach((pre) => {
    if (pre.dataset.copyReady === 'true') return;
    if (isMermaidBlock(pre)) return;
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
 * Zoom and pan
 * ---------------------------------------------------------------------- */

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

type WheelMode = 'always' | 'modifier' | 'none';

type ZoomTarget = HTMLElement | SVGElement;

interface ZoomPanOptions {
  minScale?: number;
  maxScale?: number;
  wheel?: WheelMode;
  onScaleChange?: (scale: number) => void;
}

/**
 * Pointer-driven pan/zoom for an image or SVG. Translation and scale are
 * applied around the centre of the viewport, which keeps the maths small and
 * makes the same controller usable for both the image lightbox and Mermaid.
 */
class ZoomPan {
  private scale = 1;
  private x = 0;
  private y = 0;
  private pointers = new Map<number, { x: number; y: number }>();
  private drag: { id: number; x: number; y: number; tx: number; ty: number } | null = null;
  private pinch: {
    distance: number;
    midX: number;
    midY: number;
    scale: number;
    x: number;
    y: number;
  } | null = null;
  private moved = false;
  private destroyed = false;
  private baseWidth = 0;
  private baseHeight = 0;
  private resizeObserver: ResizeObserver | null = null;
  private readonly minScale: number;
  private readonly maxScale: number;
  private readonly wheelMode: WheelMode;
  private readonly onScaleChange?: (scale: number) => void;

  constructor(
    private readonly stage: HTMLElement,
    private readonly target: ZoomTarget,
    options: ZoomPanOptions = {},
  ) {
    this.minScale = options.minScale ?? 1;
    this.maxScale = options.maxScale ?? 8;
    this.wheelMode = options.wheel ?? 'always';
    this.onScaleChange = options.onScaleChange;

    this.stage.addEventListener('pointerdown', this.onPointerDown);
    this.stage.addEventListener('pointermove', this.onPointerMove);
    this.stage.addEventListener('pointerup', this.onPointerUp);
    this.stage.addEventListener('pointercancel', this.onPointerUp);
    this.stage.addEventListener('wheel', this.onWheel, { passive: false });
    this.stage.addEventListener('dblclick', this.onDblClick);
    this.target.addEventListener('dragstart', this.preventDrag);
    this.resizeObserver = new ResizeObserver(() => {
      this.measure();
      this.constrain();
      this.apply();
    });
    this.resizeObserver.observe(this.stage);
    this.apply();
    this.measure();
  }

  get wasDragged(): boolean {
    return this.moved;
  }

  reset(): void {
    this.scale = 1;
    this.x = 0;
    this.y = 0;
    this.moved = false;
    this.apply();
    this.measure();
  }

  zoomBy(factor: number, clientX?: number, clientY?: number): void {
    this.zoomTo(this.scale * factor, clientX, clientY);
  }

  zoomTo(nextScale: number, clientX?: number, clientY?: number): void {
    const scale = clamp(nextScale, this.minScale, this.maxScale);
    if (Math.abs(scale - this.scale) < 0.001) return;

    const rect = this.stage.getBoundingClientRect();
    const px = clientX ?? rect.left + rect.width / 2;
    const py = clientY ?? rect.top + rect.height / 2;
    const dx = px - (rect.left + rect.width / 2);
    const dy = py - (rect.top + rect.height / 2);
    const ratio = scale / this.scale;

    this.x = dx - (dx - this.x) * ratio;
    this.y = dy - (dy - this.y) * ratio;
    this.scale = scale;
    this.constrain();
    this.apply();
  }

  panBy(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy;
    this.constrain();
    this.apply();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stage.removeEventListener('pointerdown', this.onPointerDown);
    this.stage.removeEventListener('pointermove', this.onPointerMove);
    this.stage.removeEventListener('pointerup', this.onPointerUp);
    this.stage.removeEventListener('pointercancel', this.onPointerUp);
    this.stage.removeEventListener('wheel', this.onWheel);
    this.stage.removeEventListener('dblclick', this.onDblClick);
    this.target.removeEventListener('dragstart', this.preventDrag);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  private readonly preventDrag = (event: Event): void => {
    event.preventDefault();
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    this.stage.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (this.pointers.size === 1) {
      this.drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        tx: this.x,
        ty: this.y,
      };
      this.pinch = null;
      this.moved = false;
      this.stage.classList.add('is-dragging');
    } else if (this.pointers.size === 2) {
      this.startPinch();
      this.drag = null;
      this.stage.classList.add('is-dragging');
    }
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    const previous = this.pointers.get(event.pointerId);
    if (!previous) return;

    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) this.moved = true;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (this.pointers.size === 1 && this.drag?.id === event.pointerId) {
      this.x = this.drag.tx + (event.clientX - this.drag.x);
      this.y = this.drag.ty + (event.clientY - this.drag.y);
      this.constrain();
      this.apply();
      return;
    }

    if (this.pointers.size < 2 || !this.pinch) return;

    const [first, second] = Array.from(this.pointers.values());
    const distance = Math.hypot(second.x - first.x, second.y - first.y) || 1;
    const midX = (first.x + second.x) / 2;
    const midY = (first.y + second.y) / 2;
    const nextScale = clamp(
      this.pinch.scale * (distance / this.pinch.distance),
      this.minScale,
      this.maxScale,
    );
    const rect = this.stage.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const originX = this.pinch.midX - centerX;
    const originY = this.pinch.midY - centerY;
    const ratio = nextScale / this.pinch.scale;

    this.x = originX - (originX - this.pinch.x) * ratio + (midX - this.pinch.midX);
    this.y = originY - (originY - this.pinch.y) * ratio + (midY - this.pinch.midY);
    this.scale = nextScale;
    this.constrain();
    this.apply();
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId);
    if (this.stage.hasPointerCapture(event.pointerId)) {
      this.stage.releasePointerCapture(event.pointerId);
    }

    if (this.pointers.size === 1) {
      const [id, point] = Array.from(this.pointers.entries())[0];
      this.drag = { id, x: point.x, y: point.y, tx: this.x, ty: this.y };
      this.pinch = null;
    } else if (this.pointers.size === 0) {
      this.drag = null;
      this.pinch = null;
      this.stage.classList.remove('is-dragging');
    }
  };

  private readonly onWheel = (event: WheelEvent): void => {
    if (this.wheelMode === 'none') return;
    if (this.wheelMode === 'modifier' && !event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const delta =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? event.deltaY * 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? event.deltaY * 100
          : event.deltaY;
    this.zoomBy(Math.exp(-delta * 0.0015), event.clientX, event.clientY);
  };

  private readonly onDblClick = (event: MouseEvent): void => {
    event.preventDefault();
    if (this.scale > 1.01) {
      this.reset();
    } else {
      this.zoomTo(2, event.clientX, event.clientY);
    }
  };

  private startPinch(): void {
    const [first, second] = Array.from(this.pointers.values());
    this.pinch = {
      distance: Math.hypot(second.x - first.x, second.y - first.y) || 1,
      midX: (first.x + second.x) / 2,
      midY: (first.y + second.y) / 2,
      scale: this.scale,
      x: this.x,
      y: this.y,
    };
  }

  private measure(): void {
    if (this.scale <= 0) return;
    const rect = this.target.getBoundingClientRect();
    this.baseWidth = rect.width / this.scale;
    this.baseHeight = rect.height / this.scale;
  }

  private baseSize(): { width: number; height: number } {
    if (this.baseWidth > 0 && this.baseHeight > 0) {
      return { width: this.baseWidth, height: this.baseHeight };
    }
    if (
      this.target instanceof HTMLElement &&
      this.target.offsetWidth > 0 &&
      this.target.offsetHeight > 0
    ) {
      return { width: this.target.offsetWidth, height: this.target.offsetHeight };
    }
    const rect = this.target.getBoundingClientRect();
    return {
      width: rect.width / this.scale,
      height: rect.height / this.scale,
    };
  }

  private constrain(): void {
    const stage = this.stage.getBoundingClientRect();
    const base = this.baseSize();
    const maxX = Math.max(0, (base.width * this.scale - stage.width) / 2);
    const maxY = Math.max(0, (base.height * this.scale - stage.height) / 2);
    this.x = clamp(this.x, -maxX, maxX);
    this.y = clamp(this.y, -maxY, maxY);
  }

  private apply(): void {
    this.target.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) scale(${this.scale})`;
    this.onScaleChange?.(this.scale);
  }
}

/* -------------------------------------------------------------------------
 * Image viewer
 * ---------------------------------------------------------------------- */

let viewerDialog: HTMLDialogElement | null = null;
let viewerImage: HTMLImageElement | null = null;
let viewerStage: HTMLElement | null = null;
let viewerCaption: HTMLElement | null = null;
let viewerScale: HTMLElement | null = null;
let viewerClose: HTMLButtonElement | null = null;
let viewerZoom: ZoomPan | null = null;
let viewerTrigger: HTMLElement | null = null;
let viewerHandlersBound = false;

function setViewerScale(scale: number): void {
  if (viewerScale) viewerScale.textContent = `${Math.round(scale * 100)}%`;
}

function prepareZoomableImages(): void {
  document.querySelectorAll<HTMLImageElement>('.prose img').forEach((image) => {
    if (image.closest('a')) return;
    image.dataset.zoomable = 'true';
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-haspopup', 'dialog');
    if (!image.alt.trim()) {
      image.setAttribute('aria-label', isZh() ? '查看图片' : 'View image');
    }
  });
}

function initImageViewer(): void {
  const dialog = document.querySelector<HTMLDialogElement>('#media-viewer');
  if (!dialog) return;

  prepareZoomableImages();

  if (dialog.dataset.viewerReady === 'true') return;
  dialog.dataset.viewerReady = 'true';

  viewerDialog = dialog;
  viewerImage = dialog.querySelector<HTMLImageElement>('[data-viewer-image]');
  viewerStage = dialog.querySelector<HTMLElement>('[data-viewer-stage]');
  viewerCaption = dialog.querySelector<HTMLElement>('[data-viewer-caption]');
  viewerScale = dialog.querySelector<HTMLElement>('[data-viewer-scale]');
  viewerClose = dialog.querySelector<HTMLButtonElement>('[data-viewer-close]');

  if (!viewerImage || !viewerStage) return;

  viewerZoom = new ZoomPan(viewerStage, viewerImage, {
    minScale: 1,
    maxScale: 8,
    wheel: 'always',
    onScaleChange: setViewerScale,
  });

  dialog.querySelector<HTMLElement>('[data-viewer-zoom-in]')?.addEventListener('click', () => {
    viewerZoom?.zoomBy(1.3);
  });
  dialog.querySelector<HTMLElement>('[data-viewer-zoom-out]')?.addEventListener('click', () => {
    viewerZoom?.zoomBy(1 / 1.3);
  });
  dialog.querySelector<HTMLElement>('[data-viewer-reset]')?.addEventListener('click', () => {
    viewerZoom?.reset();
  });
  viewerClose?.addEventListener('click', () => dialog.close());

  viewerStage.addEventListener('click', (event) => {
    if (event.target !== viewerStage || viewerZoom?.wasDragged) return;
    dialog.close();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      viewerZoom?.zoomBy(1.3);
    } else if (event.key === '-') {
      event.preventDefault();
      viewerZoom?.zoomBy(1 / 1.3);
    } else if (event.key === '0') {
      event.preventDefault();
      viewerZoom?.reset();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      viewerZoom?.panBy(32, 0);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      viewerZoom?.panBy(-32, 0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      viewerZoom?.panBy(0, 32);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      viewerZoom?.panBy(0, -32);
    }
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('media-viewer-open');
    viewerZoom?.reset();
    if (viewerImage) {
      viewerImage.onload = null;
      viewerImage.onerror = null;
      viewerImage.removeAttribute('src');
      viewerImage.alt = '';
    }
    if (viewerTrigger?.isConnected) viewerTrigger.focus();
    viewerTrigger = null;
  });

  if (!viewerHandlersBound) {
    viewerHandlersBound = true;

    document.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const image = target.closest<HTMLImageElement>('.prose img[data-zoomable="true"]');
      if (!image || image.closest('a')) return;
      event.preventDefault();
      openImageViewer(image);
    });

    document.addEventListener('keydown', (event) => {
      const target = event.target;
      if (
        !(target instanceof HTMLImageElement) ||
        !target.matches('.prose img[data-zoomable="true"]')
      ) {
        return;
      }
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openImageViewer(target);
    });

    document.addEventListener('astro:before-swap', () => {
      document.querySelector<HTMLDialogElement>('#media-viewer[open]')?.close();
      document.documentElement.classList.remove('media-viewer-open');
    });
  }
}

function openImageViewer(image: HTMLImageElement): void {
  if (!viewerDialog?.isConnected || !viewerImage || !viewerStage) {
    initImageViewer();
  }
  if (!viewerDialog || !viewerImage || !viewerStage || !viewerZoom) return;

  viewerTrigger = image;
  viewerImage.alt = image.alt;
  viewerImage.src = image.currentSrc || image.src;
  viewerImage.dataset.loading = 'true';

  if (viewerCaption) {
    viewerCaption.textContent = image.alt.trim();
    viewerCaption.hidden = image.alt.trim().length === 0;
  }

  if (!viewerDialog.open) viewerDialog.showModal();
  document.documentElement.classList.add('media-viewer-open');
  viewerZoom.reset();
  viewerClose?.focus();

  const finish = (): void => {
    if (!viewerImage) return;
    delete viewerImage.dataset.loading;
    viewerZoom?.reset();
  };

  viewerImage.onload = finish;
  viewerImage.onerror = finish;
  if (viewerImage.complete) window.requestAnimationFrame(finish);
}

/* -------------------------------------------------------------------------
 * Mermaid
 * ---------------------------------------------------------------------- */

type MermaidApi = typeof import('mermaid').default;

interface MermaidLabels {
  toolbar: string;
  label: string;
  loading: string;
  error: string;
  zoomIn: string;
  zoomOut: string;
  reset: string;
}

let mermaidPromise: Promise<MermaidApi> | null = null;
let mermaidCounter = 0;
let mermaidRenderToken = 0;
let mermaidThemeBound = false;
let mermaidThemeTimer: number | null = null;
const mermaidZooms = new WeakMap<HTMLElement, ZoomPan>();
const mermaidZoomControllers = new Set<ZoomPan>();

function mermaidLabels(): MermaidLabels {
  return isZh()
    ? {
        toolbar: '图表操作',
        label: '图表',
        loading: '图表加载中…',
        error: '图表暂时无法显示。',
        zoomIn: '放大',
        zoomOut: '缩小',
        reset: '恢复原始大小',
      }
    : {
        toolbar: 'Diagram controls',
        label: 'Diagram',
        loading: 'Loading diagram…',
        error: 'This diagram is temporarily unavailable.',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        reset: 'Reset zoom',
      };
}

function loadMermaid(): Promise<MermaidApi> {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid')
      .then((module) => module.default)
      .catch((error: unknown) => {
        mermaidPromise = null;
        throw error;
      });
  }
  return mermaidPromise;
}

function readToken(name: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function mermaidConfig(): Parameters<MermaidApi['initialize']>[0] {
  const dark = document.documentElement.dataset.theme === 'dark';
  const text = readToken('--text', '#111318');
  const bg = readToken('--bg', '#f7f8fa');
  const surface = readToken('--surface', '#ffffff');
  const soft = readToken('--surface-soft', '#eef0f4');
  const line = readToken('--line', '#dfe3ea');
  const muted = readToken('--muted', '#5c6270');
  const accent = readToken('--accent', '#2b4eff');
  const accentSoft = readToken('--accent-soft', '#e9edff');
  const body = readToken('--font-body', 'sans-serif');

  return {
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: body,
    themeVariables: {
      darkMode: dark,
      background: bg,
      primaryColor: accentSoft,
      primaryTextColor: text,
      primaryBorderColor: accent,
      secondaryColor: soft,
      secondaryTextColor: text,
      secondaryBorderColor: line,
      tertiaryColor: surface,
      tertiaryTextColor: text,
      tertiaryBorderColor: line,
      lineColor: muted,
      textColor: text,
      mainBkg: accentSoft,
      nodeBorder: accent,
      clusterBkg: soft,
      clusterBorder: line,
      titleColor: text,
      edgeLabelBackground: bg,
      noteBkgColor: soft,
      noteTextColor: text,
      noteBorderColor: accent,
      fontFamily: body,
      fontSize: '15px',
    },
    flowchart: { htmlLabels: true, curve: 'basis' },
  };
}

function mermaidIcon(name: string): string {
  return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
}

function setMermaidScale(figure: HTMLElement, scale: number): void {
  const label = figure.querySelector<HTMLElement>('[data-mermaid-scale]');
  if (label) label.textContent = `${Math.round(scale * 100)}%`;
}

function createMermaidFigure(pre: HTMLPreElement, source: string): HTMLElement {
  const labels = mermaidLabels();
  const figure = document.createElement('figure');
  figure.className = 'mermaid-figure';
  figure.dataset.mermaidSource = source;
  figure.dataset.mermaidState = 'loading';
  figure.setAttribute('data-pagefind-ignore', '');
  figure.innerHTML = `
    <div class="mermaid-toolbar" role="toolbar" aria-label="${labels.toolbar}">
      <button class="mermaid-button" type="button" data-mermaid-zoom-out aria-label="${labels.zoomOut}">
        ${mermaidIcon('minus')}
      </button>
      <span class="mermaid-scale" data-mermaid-scale>100%</span>
      <button class="mermaid-button" type="button" data-mermaid-zoom-in aria-label="${labels.zoomIn}">
        ${mermaidIcon('plus')}
      </button>
      <button class="mermaid-button" type="button" data-mermaid-reset aria-label="${labels.reset}">
        ${mermaidIcon('reset')}
      </button>
    </div>
    <div class="mermaid-stage" data-mermaid-stage>
      <p class="mermaid-status">${labels.loading}</p>
    </div>
  `;

  figure.querySelector<HTMLElement>('[data-mermaid-zoom-in]')?.addEventListener('click', () => {
    mermaidZooms.get(figure)?.zoomBy(1.3);
  });
  figure.querySelector<HTMLElement>('[data-mermaid-zoom-out]')?.addEventListener('click', () => {
    mermaidZooms.get(figure)?.zoomBy(1 / 1.3);
  });
  figure.querySelector<HTMLElement>('[data-mermaid-reset]')?.addEventListener('click', () => {
    mermaidZooms.get(figure)?.reset();
  });

  pre.replaceWith(figure);
  return figure;
}

function initMermaid(): void {
  const blocks = Array.from(document.querySelectorAll<HTMLPreElement>('.prose pre')).filter(
    isMermaidBlock,
  );
  if (blocks.length === 0) return;

  const figures = blocks.map((pre) => {
    const code = pre.querySelector<HTMLElement>('code');
    return createMermaidFigure(pre, code?.textContent ?? pre.textContent ?? '');
  });

  if (!mermaidThemeBound) {
    mermaidThemeBound = true;
    window.addEventListener('themechange', () => {
      if (mermaidThemeTimer !== null) window.clearTimeout(mermaidThemeTimer);
      mermaidThemeTimer = window.setTimeout(() => {
        mermaidThemeTimer = null;
        void renderMermaidFigures();
      }, 380);
    });
  }

  void renderMermaidFigures(figures);
}

async function renderMermaidFigures(figures?: HTMLElement[]): Promise<void> {
  const items =
    figures ?? Array.from(document.querySelectorAll<HTMLElement>('[data-mermaid-source]'));
  if (items.length === 0) return;

  const token = ++mermaidRenderToken;
  const labels = mermaidLabels();
  let mermaid: MermaidApi;
  try {
    mermaid = await loadMermaid();
  } catch (error) {
    console.error('[Arki] Failed to load Mermaid.', error);
    items.forEach((figure) => showMermaidError(figure, labels.error));
    return;
  }

  if (token !== mermaidRenderToken) return;
  mermaid.initialize(mermaidConfig());

  for (const figure of items) {
    if (token !== mermaidRenderToken || !figure.isConnected) return;
    await renderMermaidFigure(mermaid, figure, labels, token);
  }
}

async function renderMermaidFigure(
  mermaid: MermaidApi,
  figure: HTMLElement,
  labels: MermaidLabels,
  token: number,
): Promise<void> {
  const stage = figure.querySelector<HTMLElement>('[data-mermaid-stage]');
  const source = figure.dataset.mermaidSource ?? '';
  if (!stage) return;

  figure.dataset.mermaidState = 'rendering';
  stage.setAttribute('aria-busy', 'true');
  const previousZoom = mermaidZooms.get(figure);
  previousZoom?.destroy();
  if (previousZoom) mermaidZoomControllers.delete(previousZoom);
  mermaidZooms.delete(figure);

  try {
    const { svg } = await mermaid.render(`arki-mermaid-${++mermaidCounter}`, source);
    if (token !== mermaidRenderToken || !figure.isConnected) return;

    const template = document.createElement('template');
    template.innerHTML = svg;
    const svgElement = template.content.querySelector<SVGSVGElement>('svg');
    if (!svgElement) throw new Error('Mermaid produced no SVG.');

    svgElement.setAttribute('role', 'img');
    svgElement.setAttribute('aria-label', labels.label);
    svgElement.style.maxWidth = '100%';
    svgElement.style.height = 'auto';
    stage.replaceChildren(svgElement);
    stage.removeAttribute('aria-busy');
    figure.dataset.mermaidState = 'ready';

    const zoom = new ZoomPan(stage, svgElement, {
      minScale: 0.5,
      maxScale: 4,
      wheel: 'modifier',
      onScaleChange: (scale) => setMermaidScale(figure, scale),
    });
    mermaidZooms.set(figure, zoom);
    mermaidZoomControllers.add(zoom);
  } catch (error) {
    console.error('[Arki] Failed to render Mermaid diagram.', error);
    showMermaidError(figure, labels.error);
  }
}

function showMermaidError(figure: HTMLElement, message: string): void {
  const stage = figure.querySelector<HTMLElement>('[data-mermaid-stage]');
  if (!stage) return;
  const previousZoom = mermaidZooms.get(figure);
  previousZoom?.destroy();
  if (previousZoom) mermaidZoomControllers.delete(previousZoom);
  mermaidZooms.delete(figure);
  stage.removeAttribute('aria-busy');
  stage.innerHTML = `<p class="mermaid-error">${message}</p>`;
  figure.dataset.mermaidState = 'error';
}

document.addEventListener('astro:before-swap', () => {
  mermaidRenderToken += 1;
  viewerZoom?.destroy();
  viewerZoom = null;
  mermaidZoomControllers.forEach((zoom) => zoom.destroy());
  mermaidZoomControllers.clear();
});

/* -------------------------------------------------------------------------
 * Boot
 * ---------------------------------------------------------------------- */

function initPage(): void {
  initTheme();
  updateHeader();
  initReveal();
  initMermaid();
  initCodeCopy();
  initImageViewer();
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
