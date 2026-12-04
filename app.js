/**
 * ============================================================================
 * RANJITH MENON — PORTFOLIO INTERACTIVE ENGINE (ES6+ VANILLA JS)
 * ============================================================================
 * Note: Centralized `SOCIAL_LINKS`, `PROFILE`, and `LOGO_REGISTRY` live in
 * `./data/profile.js`, and all project cards live in `./data/projects.js`.
 */

(() => {
  'use strict';

  const THEME_STORAGE_KEY = 'portfolio-theme';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsFinePointer = window.matchMedia('(pointer: fine)').matches;

  let activeProjectCategory = 'All';
  let showAllProjects = false;
  let activeDrawerProjectId = null;
  let lastFocusedTrigger = null;
  let toastTimeout = null;
  let themeTransitionTimer = null;
  let jsonpCounter = 0;
  const projectArtworkCache = new Map();
  const projectArtworkInFlight = new Map();

  /* ==========================================================================
     1. UTILITIES & UNIFORM LOGO RENDERING HELPERS
     ========================================================================== */

  const escapeHTML = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const isPlaceholderUrl = (url) =>
    !url || url === '#' || /^\[INSERT_/i.test(String(url).trim());

  const getInitials = (name = '') =>
    name
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  /**
   * Renders a normalized fixed-square logo frame (`20`, `22`, `24`, or `28` px)
   * with optical scale adjustment, dark/light monochrome inversion where needed,
   * and graceful fallback styling if any image asset is missing.
   */
  function renderLogoFrame({
    src,
    alt,
    size = 24,
    opticalScale = 1,
    invertOnDark = false,
    invertOnLight = false,
    inlineKey = null,
  }) {
    const sizeClass = `logo-frame logo-frame--${size}`;

    if (inlineKey && INLINE_ICONS[inlineKey]) {
      return `
        <span class="${sizeClass}" style="--logo-scale: ${opticalScale}">
          ${INLINE_ICONS[inlineKey]}
        </span>
      `;
    }

    const classes = [];
    if (invertOnDark) classes.push('logo-invert-dark');
    if (invertOnLight) classes.push('logo-invert-light');
    const fallbackCode = escapeHTML(getInitials(alt || 'APP'));

    return `
      <span class="${sizeClass}" data-fallback="${fallbackCode}">
        <img
          src="${escapeHTML(src)}"
          alt="${escapeHTML(alt)}"
          class="${classes.join(' ')}"
          style="--logo-scale: ${opticalScale}"
          loading="lazy"
          decoding="async"
          onerror="this.replaceWith(Object.assign(document.createElement('span'), { className: 'logo-fallback-chip', textContent: this.parentElement.dataset.fallback || '•' }))"
        />
      </span>
    `;
  }

  function renderSocialIconMarkup(key, size = 20) {
    const item = SOCIAL_LINKS[key];
    if (!item) return '';
    const isInline = item.icon.startsWith('inline:');
    return renderLogoFrame({
      src: isInline ? '' : item.icon,
      alt: item.label,
      size,
      opticalScale: item.opticalScale || 1,
      invertOnDark: Boolean(item.invertOnDark),
      invertOnLight: Boolean(item.invertOnLight),
      inlineKey: isInline ? item.icon.replace('inline:', '') : null,
    });
  }

  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    region.innerHTML = '';

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHTML(message)}</span>`;
    region.appendChild(toast);

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translate3d(0, 8px, 0)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  /* ==========================================================================
     2. SYSTEM-DEFAULT DARK & LIGHT THEME CONTROLLER
     ========================================================================== */

  function applyTheme(theme, { animate = false } = {}) {
    const root = document.documentElement;
    const toggleBtn = document.getElementById('theme-toggle-btn');
    const metaTheme = document.getElementById('meta-theme-color');

    if (animate && !prefersReducedMotion) {
      root.classList.add('theme-transitioning');
      clearTimeout(themeTransitionTimer);
      themeTransitionTimer = setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 340);
    }

    root.dataset.theme = theme;
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f5f7fc' : '#06070a');
    }

    if (toggleBtn) {
      const nextLabel = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
      toggleBtn.setAttribute('aria-label', nextLabel);
      toggleBtn.setAttribute('title', nextLabel);
      toggleBtn.setAttribute('aria-pressed', String(theme === 'light'));
    }
  }

  function initThemeController() {
    const systemQuery = window.matchMedia('(prefers-color-scheme: light)');
    const toggleBtn = document.getElementById('theme-toggle-btn');

    const getSavedTheme = () => {
      try {
        const val = localStorage.getItem(THEME_STORAGE_KEY);
        return val === 'light' || val === 'dark' ? val : null;
      } catch (_) {
        return null;
      }
    };

    const initialTheme = getSavedTheme() || (systemQuery.matches ? 'light' : 'dark');
    applyTheme(initialTheme, { animate: false });

    // Follow OS theme changes automatically if the user hasn't manually overridden it
    const handleSystemChange = (event) => {
      if (getSavedTheme()) return;
      applyTheme(event.matches ? 'light' : 'dark', { animate: true });
    };

    if (typeof systemQuery.addEventListener === 'function') {
      systemQuery.addEventListener('change', handleSystemChange);
    } else if (typeof systemQuery.addListener === 'function') {
      systemQuery.addListener(handleSystemChange);
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        applyTheme(next, { animate: true });
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch (_) {
          // Ignore storage restrictions
        }
      });
    }
  }

  /* ==========================================================================
     3. PROFILE, PORTRAIT & SOCIAL HYDRATION
     ========================================================================== */

  function hydrateProfile() {
    const availabilityEl = document.getElementById('hero-availability');
    if (availabilityEl) availabilityEl.textContent = PROFILE.availability;

    const portraitImg = document.getElementById('developer-portrait');
    const portraitContainer = document.getElementById('portrait-container');
    if (portraitImg && portraitContainer) {
      portraitImg.src = PROFILE.portrait;
      portraitImg.alt = PROFILE.portraitAlt;
      portraitImg.addEventListener('error', () => {
        portraitContainer.classList.add('is-fallback');
      });
    }

    const emailLink = document.getElementById('contact-email-link');
    if (emailLink) {
      emailLink.textContent = PROFILE.email;
      emailLink.href = `mailto:${PROFILE.email}`;
    }

    const emailDirectBtn = document.getElementById('email-direct-btn');
    if (emailDirectBtn) {
      emailDirectBtn.href = `mailto:${PROFILE.email}`;
    }

    const responseEl = document.getElementById('contact-response-time');
    if (responseEl) responseEl.textContent = PROFILE.responseTime;

    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = String(PROFILE.copyrightYear);
  }

  function hydrateSocialLinks() {
    const socialOrder = ['x', 'github', 'linkedin'];

    // Header, Footer & Mobile Nav (uniform 20x20 icons)
    const compactMarkup = socialOrder
      .map((key) => {
        const item = SOCIAL_LINKS[key];
        return `
          <a
            href="${escapeHTML(item.url)}"
            class="social-icon-btn"
            data-social-key="${key}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="${escapeHTML(item.label)}"
            title="${escapeHTML(item.label)}"
          >
            ${renderSocialIconMarkup(key, 20)}
          </a>
        `;
      })
      .join('');

    ['header-socials', 'footer-socials', 'mobile-nav-socials'].forEach((id) => {
      const container = document.getElementById(id);
      if (container) container.innerHTML = compactMarkup;
    });

    // Hero Quick Social Buttons (uniform 24x24 icons)
    const heroSocials = document.getElementById('hero-socials');
    if (heroSocials) {
      heroSocials.innerHTML = socialOrder
        .map((key) => {
          const item = SOCIAL_LINKS[key];
          const shortLabel = key === 'x' ? 'X' : item.label;
          return `
            <a
              href="${escapeHTML(item.url)}"
              class="hero-social-pill"
              data-social-key="${key}"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Ranjith Menon on ${escapeHTML(item.label)}"
            >
              ${renderSocialIconMarkup(key, 24)}
              <span>${escapeHTML(shortLabel)}</span>
            </a>
          `;
        })
        .join('');
    }

    // Contact Section Social Profile Cards (uniform 24x24 icons)
    const contactSocials = document.getElementById('contact-socials');
    if (contactSocials) {
      contactSocials.innerHTML = socialOrder
        .map((key) => {
          const item = SOCIAL_LINKS[key];
          return `
            <a
              href="${escapeHTML(item.url)}"
              class="contact-social-card"
              data-social-key="${key}"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open ${escapeHTML(item.label)} profile"
            >
              <div class="contact-social-top">
                ${renderSocialIconMarkup(key, 24)}
                <svg class="contact-social-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M4.5 11.5 11.5 4.5m0 0H6m5.5 0V10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
              <div>
                <div class="contact-social-name">${escapeHTML(item.label)}</div>
                <div class="contact-social-sub">${escapeHTML(item.handle)}</div>
              </div>
            </a>
          `;
        })
        .join('');
    }

    // Graceful toast when clicking unconfigured placeholder links
    document.addEventListener('click', (event) => {
      const link = event.target.closest('[data-social-key]');
      if (!link) return;
      const key = link.dataset.socialKey;
      const item = SOCIAL_LINKS[key];
      if (item && isPlaceholderUrl(item.url)) {
        event.preventDefault();
        showToast(`Set your ${item.label} URL in data/profile.js (SOCIAL_LINKS.${key}.url).`);
      }
    });
  }

  /* ==========================================================================
     4. HERO FLOATING TECH BADGES
     ========================================================================== */

  function hydrateHeroOrbitBadges() {
    const container = document.getElementById('hero-orbit-badges');
    if (!container) return;

    container.innerHTML = HERO_TECH_BADGES.map((techId, index) => {
      const tool = LOGO_REGISTRY[techId];
      if (!tool) return '';
      const delay = `${index * 0.55}s`;
      return `
        <button
          type="button"
          class="hero-tech-badge"
          data-tech-jump="${techId}"
          data-tooltip="${escapeHTML(tool.name)}"
          aria-label="Jump to ${escapeHTML(tool.name)} in Core Stack"
          style="--bob-delay: ${delay}"
        >
          ${renderLogoFrame({
        src: tool.src,
        alt: tool.name,
        size: 24,
        opticalScale: tool.opticalScale,
        invertOnDark: tool.invertOnDark,
      })}
        </button>
      `;
    }).join('');

    container.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-tech-jump]');
      if (!btn) return;
      const stackSection = document.getElementById('stack');
      if (stackSection) {
        stackSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  }

  /* ==========================================================================
     5. COMPACT CLASSIFIED TECH STACK DOCK (ZERO COUNTS, MINIMAL FOOTPRINT)
     ========================================================================== */

  function hydrateTechStack() {
    const dock = document.getElementById('stack-groups-grid');
    if (!dock) return;

    dock.innerHTML = TECH_STACK_GROUPS.map((group) => {
      const chipsMarkup = group.items
        .map((toolId) => {
          const tool = LOGO_REGISTRY[toolId];
          if (!tool) return '';
          return `
            <span
              class="stack-chip magnetic-chip"
              tabindex="0"
              data-tool-id="${tool.id}"
              data-role="${escapeHTML(tool.role)}"
              style="--tile-accent: ${tool.accent}"
              aria-label="${escapeHTML(tool.name)} — ${escapeHTML(tool.role)}"
            >
              ${renderLogoFrame({
            src: tool.src,
            alt: `${tool.name} logo`,
            size: 24,
            opticalScale: tool.opticalScale,
            invertOnDark: tool.invertOnDark,
          })}
              <span>${escapeHTML(tool.name)}</span>
            </span>
          `;
        })
        .join('');

      return `
        <div class="stack-zone" data-group="${group.id}" aria-label="${escapeHTML(group.title)}">
          <h3 class="stack-zone-label">${escapeHTML(group.title)}</h3>
          <div class="stack-chip-row">${chipsMarkup}</div>
        </div>
      `;
    }).join('');
  }

  /* ==========================================================================
     6. FEATURED PROJECTS SHOWCASE & LIVE URL ARTWORK FETCHER
     ========================================================================== */

  const getCleanProjects = () => (Array.isArray(PROJECTS) ? PROJECTS.filter(Boolean) : []);

  function parseAppStoreUrl(url) {
    if (!url || isPlaceholderUrl(url)) return null;
    const match = String(url).match(/apps\.apple\.com\/(?:([a-z]{2})\/)?app\/[^?#]*?id(\d+)/i);
    if (!match) return null;
    return { country: match[1] ? match[1].toLowerCase() : '', id: match[2] };
  }

  function fetchJsonp(url, timeoutMs = 4500) {
    return new Promise((resolve) => {
      if (typeof document === 'undefined' || !document.head) {
        resolve(null);
        return;
      }

      jsonpCounter += 1;
      const cbName = `__rmItunesCb_${Date.now()}_${jsonpCounter}`;
      const script = document.createElement('script');
      let settled = false;

      const cleanup = () => {
        if (script.parentNode) script.parentNode.removeChild(script);
        try {
          delete window[cbName];
        } catch (_) {
          window[cbName] = undefined;
        }
      };

      const done = (payload) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve(payload);
      };

      const timer = setTimeout(() => done(null), timeoutMs);
      window[cbName] = (data) => done(data);

      script.src = `${url}${url.includes('?') ? '&' : '?'}callback=${cbName}`;
      script.async = true;
      script.onerror = () => done(null);
      document.head.appendChild(script);
    });
  }

  function verifyImageUrl(url, minDimension = 24) {
    return new Promise((resolve) => {
      if (!url || typeof Image === 'undefined') {
        resolve(null);
        return;
      }
      const img = new Image();
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        resolve(null);
      }, 4500);

      img.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(img.naturalWidth >= minDimension && img.naturalHeight >= minDimension ? url : null);
      };
      img.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(null);
      };
      img.referrerPolicy = 'no-referrer';
      img.src = url;
    });
  }

  /**
   * Attempts to fetch real app artwork strictly from the project's live URLs:
   * 1) Apple iTunes Lookup API via `appStoreUrl` (official app icon + screenshots)
   * 2) High-res site favicon via `websiteUrl` (ignoring tiny generic placeholders)
   * Returns `null` if nothing can be fetched so no image box is ever rendered.
   */
  function fetchProjectArtwork(project) {
    if (!project || !project.id) return Promise.resolve(null);
    if (projectArtworkCache.has(project.id)) {
      return Promise.resolve(projectArtworkCache.get(project.id));
    }
    if (projectArtworkInFlight.has(project.id)) {
      return projectArtworkInFlight.get(project.id);
    }

    const promise = (async () => {
      let iconUrl = null;
      let screenshots = [];

      // 1. Try official Apple App Store lookup from appStoreUrl
      const appInfo = parseAppStoreUrl(project.appStoreUrl);
      if (appInfo) {
        const regionalUrl = `https://itunes.apple.com/lookup?id=${appInfo.id}${
          appInfo.country ? `&country=${appInfo.country}` : ''
        }`;
        let data = await fetchJsonp(regionalUrl);
        if ((!data || !data.results || !data.results.length) && appInfo.country) {
          data = await fetchJsonp(`https://itunes.apple.com/lookup?id=${appInfo.id}`);
        }
        const entry = data && Array.isArray(data.results) ? data.results[0] : null;
        if (entry) {
          const candidate = entry.artworkUrl512 || entry.artworkUrl100 || '';
          iconUrl = await verifyImageUrl(candidate, 24);
          if (Array.isArray(entry.screenshotUrls) && entry.screenshotUrls.length) {
            screenshots = entry.screenshotUrls.slice(0, 4);
          }
        }
      }

      // 2. Fallback to live website favicon ONLY if no App Store icon resolved
      if (!iconUrl && project.websiteUrl && !isPlaceholderUrl(project.websiteUrl)) {
        try {
          const host = new URL(project.websiteUrl).hostname;
          const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
          iconUrl = await verifyImageUrl(faviconUrl, 32);
        } catch (_) {
          iconUrl = null;
        }
      }

      const result = iconUrl || screenshots.length ? { iconUrl, screenshots } : null;
      projectArtworkCache.set(project.id, result);
      projectArtworkInFlight.delete(project.id);
      return result;
    })();

    projectArtworkInFlight.set(project.id, promise);
    return promise;
  }

  function hydrateCardArtwork(projects) {
    projects.forEach((project) => {
      const applyToDom = (artwork) => {
        if (!artwork || !artwork.iconUrl) return;
        const safeId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(project.id) : project.id;
        document
          .querySelectorAll(`[data-artwork-slot="${safeId}"]`)
          .forEach((slot) => {
            slot.innerHTML = `<img src="${escapeHTML(artwork.iconUrl)}" alt="${escapeHTML(project.title)} app icon" referrerpolicy="no-referrer" loading="lazy" decoding="async" />`;
            slot.hidden = false;
          });
      };

      if (projectArtworkCache.has(project.id)) {
        applyToDom(projectArtworkCache.get(project.id));
      } else {
        fetchProjectArtwork(project).then(applyToDom);
      }
    });
  }

  function renderCompactStoreChips(project) {
    const chips = [];
    const stores = [
      { key: 'appStore', short: 'iOS', name: 'App Store', url: project.appStoreUrl, logo: LOGO_REGISTRY.appStore },
      { key: 'googlePlay', short: 'Android', name: 'Google Play', url: project.playStoreUrl, logo: LOGO_REGISTRY.googlePlay },
    ];

    stores.forEach((store) => {
      const hasLiveUrl = !project.isDemo && !isPlaceholderUrl(store.url);
      const iconHTML = renderLogoFrame({
        src: store.logo.src,
        alt: store.logo.name,
        size: 18,
        opticalScale: store.logo.opticalScale,
      });

      if (hasLiveUrl) {
        chips.push(`
          <a
            href="${escapeHTML(store.url)}"
            class="store-chip-btn"
            target="_blank"
            rel="noopener noreferrer"
            data-external-store="true"
            title="Open ${escapeHTML(project.title)} on ${store.name}"
            aria-label="Open ${escapeHTML(project.title)} on ${store.name}"
          >
            ${iconHTML}
            <span>${store.short}</span>
          </a>
        `);
      } else if (project.isDemo) {
        chips.push(`
          <button
            type="button"
            class="store-chip-btn"
            data-demo-store="${store.name}"
            data-project-id="${escapeHTML(project.id)}"
            title="${store.name} (Demo Preview)"
            aria-label="${escapeHTML(project.title)} on ${store.name} (Demo Preview)"
          >
            ${iconHTML}
            <span>${store.short}</span>
          </button>
        `);
      }
    });

    if (project.websiteUrl && !isPlaceholderUrl(project.websiteUrl)) {
      chips.push(`
        <a
          href="${escapeHTML(project.websiteUrl)}"
          class="store-chip-btn store-chip-btn--icon"
          target="_blank"
          rel="noopener noreferrer"
          data-external-store="true"
          title="Visit ${escapeHTML(project.title)} website"
          aria-label="Visit ${escapeHTML(project.title)} website"
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="7.2" stroke="currentColor" stroke-width="1.5" />
            <path d="M3.2 10h13.6M10 2.8c2 2 3 4.5 3 7.2s-1 5.2-3 7.2c-2-2-3-4.5-3-7.2s1-5.2 3-7.2Z" stroke="currentColor" stroke-width="1.4" />
          </svg>
        </a>
      `);
    }

    return chips.join('');
  }

  function renderCompactStackIcons(techKeys = []) {
    return techKeys
      .map((key) => {
        const tool = LOGO_REGISTRY[key];
        if (!tool) return '';
        return `
          <span title="${escapeHTML(tool.name)}">
            ${renderLogoFrame({
              src: tool.src,
              alt: tool.name,
              size: 18,
              opticalScale: tool.opticalScale,
              invertOnDark: tool.invertOnDark,
            })}
          </span>
        `;
      })
      .join('');
  }

  function renderStoreButtons(project, context = 'drawer') {
    const stores = [
      {
        key: 'appStore',
        name: 'App Store',
        url: project.appStoreUrl,
        logo: LOGO_REGISTRY.appStore,
      },
      {
        key: 'googlePlay',
        name: 'Google Play',
        url: project.playStoreUrl,
        logo: LOGO_REGISTRY.googlePlay,
      },
    ];

    const buttonsMarkup = stores
      .map((store) => {
        const isDemo = project.isDemo || isPlaceholderUrl(store.url);
        const iconHTML = renderLogoFrame({
          src: store.logo.src,
          alt: store.logo.name,
          size: 22,
          opticalScale: store.logo.opticalScale,
        });

        if (isDemo) {
          return `
            <button
              type="button"
              class="store-btn store-btn--demo"
              data-demo-store="${store.name}"
              data-project-id="${escapeHTML(project.id)}"
              data-context="${context}"
              aria-label="${escapeHTML(project.title)} on ${store.name} (Demo Preview)"
            >
              ${iconHTML}
              <span class="store-btn-text">
                <span class="store-btn-kicker">Demo Preview</span>
                <span class="store-btn-label">${store.name}</span>
              </span>
            </button>
          `;
        }

        return `
          <a
            href="${escapeHTML(store.url)}"
            class="store-btn"
            target="_blank"
            rel="noopener noreferrer"
            data-external-store="true"
            aria-label="Download ${escapeHTML(project.title)} on ${store.name}"
          >
            ${iconHTML}
            <span class="store-btn-text">
              <span class="store-btn-kicker">Live on</span>
              <span class="store-btn-label">${store.name}</span>
            </span>
          </a>
        `;
      })
      .join('');

    const websiteMarkup =
      project.websiteUrl && !isPlaceholderUrl(project.websiteUrl)
        ? `
          <a
            href="${escapeHTML(project.websiteUrl)}"
            class="store-btn"
            target="_blank"
            rel="noopener noreferrer"
            data-external-store="true"
            aria-label="Visit ${escapeHTML(project.title)} website"
          >
            <span class="store-web-glyph" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.6" />
                <path d="M2.8 10h14.4M10 2.5c2.2 2.1 3.2 4.7 3.2 7.5S12.2 15.4 10 17.5C7.8 15.4 6.8 12.8 6.8 10S7.8 4.6 10 2.5Z" stroke="currentColor" stroke-width="1.5" />
              </svg>
            </span>
            <span class="store-btn-text">
              <span class="store-btn-kicker">Official</span>
              <span class="store-btn-label">Website</span>
            </span>
          </a>
        `
        : '';

    return `<div class="store-buttons">${buttonsMarkup}${websiteMarkup}</div>`;
  }

  function renderProjectTechStack(techKeys = []) {
    return techKeys
      .map((key) => {
        const tool = LOGO_REGISTRY[key];
        if (!tool) return '';
        return `
          <span class="project-stack-chip" title="${escapeHTML(tool.name)}">
            ${renderLogoFrame({
              src: tool.src,
              alt: tool.name,
              size: 20,
              opticalScale: tool.opticalScale,
              invertOnDark: tool.invertOnDark,
            })}
            <span>${escapeHTML(tool.name)}</span>
          </span>
        `;
      })
      .join('');
  }

  function renderProjectFilters() {
    const filtersEl = document.getElementById('project-filters');
    if (!filtersEl) return;

    const allProjects = getCleanProjects();

    filtersEl.innerHTML = PROJECT_CATEGORIES.map((category) => {
      const count =
        category === 'All'
          ? allProjects.length
          : allProjects.filter((p) => p.category === category).length;
      const isActive = category === activeProjectCategory;

      return `
        <button
          type="button"
          class="filter-pill ${isActive ? 'is-active' : ''}"
          data-project-filter="${escapeHTML(category)}"
          role="tab"
          aria-selected="${String(isActive)}"
        >
          <span>${escapeHTML(category)}</span>
          ${count > 0 ? `<span class="pill-count">${count}</span>` : ''}
        </button>
      `;
    }).join('');
  }

  function renderProjectsGrid({ animate = false } = {}) {
    const grid = document.getElementById('projects-grid');
    const moreWrap = document.getElementById('projects-more-wrap');
    if (!grid) return;

    const allProjects = getCleanProjects();
    const filtered =
      activeProjectCategory === 'All'
        ? allProjects
        : allProjects.filter((p) => p.category === activeProjectCategory);

    if (filtered.length === 0) {
      if (moreWrap) moreWrap.hidden = true;
      const ctx = CATEGORY_NDA_CONTEXT[activeProjectCategory] || {
        headline: `${activeProjectCategory} Case Studies`,
        summary:
          'Production client applications in this vertical are available for private walkthroughs upon request.',
        stack: ['flutter', 'dart', 'swift', 'firebase'],
      };

      const summaryText =
        ctx.summary ||
        'Production client applications in this vertical are available for private walkthroughs upon request.';

      grid.innerHTML = `
        <article class="bento-card spotlight-card category-archive-card">
          <div>
            <div class="archive-eyebrow">${escapeHTML(activeProjectCategory)} · Production Archive</div>
            <h3 class="archive-title">${escapeHTML(ctx.headline)}</h3>
            <p class="archive-copy">${escapeHTML(summaryText)}</p>
            <div class="project-stack-row">${renderProjectTechStack(ctx.stack)}</div>
          </div>
          <div class="archive-actions">
            <a href="#contact" class="btn btn-primary btn-sm">Request Private Walkthrough</a>
            <button type="button" class="btn btn-glass btn-sm" data-reset-project-filter>
              Show Featured Apps
            </button>
          </div>
        </article>
      `;
      return;
    }

    // Show only featured / upfront projects initially in "All" view
    const limit = typeof UPFRONT_PROJECTS_LIMIT === 'number' ? UPFRONT_PROJECTS_LIMIT : 3;
    let visible = filtered;
    let hiddenCount = 0;

    if (activeProjectCategory === 'All' && filtered.length > limit) {
      const featured = filtered.filter((p) => p.featured === true);
      const upfrontList = featured.length > 0 ? featured : filtered.slice(0, limit);
      if (!showAllProjects) {
        visible = upfrontList;
        hiddenCount = filtered.length - visible.length;
      }
    }

    grid.innerHTML = visible
      .map((project, index) => {
        const cached = projectArtworkCache.get(project.id);
        const iconMarkup =
          cached && cached.iconUrl
            ? `<img src="${escapeHTML(cached.iconUrl)}" alt="${escapeHTML(project.title)} app icon" referrerpolicy="no-referrer" loading="lazy" decoding="async" />`
            : '';
        const enterClass = animate && !prefersReducedMotion ? 'is-entering' : '';
        const delayStyle = animate && !prefersReducedMotion ? `style="--card-delay: ${index * 50}ms"` : '';

        return `
          <article
            class="bento-card spotlight-card project-card ${enterClass}"
            ${delayStyle}
            data-open-case-study="${escapeHTML(project.id)}"
            tabindex="0"
            role="button"
            aria-label="Open case study for ${escapeHTML(project.title)} — ${escapeHTML(project.subtitle)}"
          >
            <div class="project-head">
              <div
                class="project-app-icon"
                data-artwork-slot="${escapeHTML(project.id)}"
                ${iconMarkup ? '' : 'hidden'}
              >${iconMarkup}</div>
              <div class="project-head-meta">
                <div class="project-title-row">
                  <h3 class="project-title">${escapeHTML(project.title)}</h3>
                  ${project.year ? `<span class="project-year">${escapeHTML(project.year)}</span>` : ''}
                </div>
                <div class="project-meta-pills">
                  <span class="project-category-tag">${escapeHTML(project.category)}</span>
                  <span class="project-platform-tag">${escapeHTML(project.platform)}</span>
                </div>
              </div>
            </div>

            <p class="project-desc">${escapeHTML(project.subtitle)} — ${escapeHTML(project.description)}</p>

            ${
              project.impactMetric
                ? `
                  <div class="project-impact-line" title="${escapeHTML(project.impactMetric)}">
                    <span class="eyebrow-dot" style="background: var(--accent-emerald); box-shadow: 0 0 8px rgba(16,185,129,0.7); flex-shrink: 0;" aria-hidden="true"></span>
                    <span>${escapeHTML(project.impactMetric)}</span>
                  </div>
                `
                : ''
            }

            <div class="project-footer">
              <div class="project-stack-mini" aria-label="Technologies used">
                ${renderCompactStackIcons(project.techStack)}
              </div>
              <div class="project-links-mini">
                ${renderCompactStoreChips(project)}
                <span class="case-study-arrow" aria-hidden="true">&rarr;</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    // Render upfront expand / collapse toggle only when "All" has extra apps
    if (moreWrap) {
      if (activeProjectCategory === 'All' && (hiddenCount > 0 || (showAllProjects && filtered.length > limit))) {
        moreWrap.hidden = false;
        moreWrap.innerHTML = `
          <button
            type="button"
            class="btn btn-glass btn-sm projects-more-btn"
            id="projects-more-btn"
            aria-expanded="${String(showAllProjects)}"
          >
            <span>${showAllProjects ? 'Show fewer projects' : `Show all ${filtered.length} projects (+${hiddenCount} more)`}</span>
            <svg class="projects-more-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        `;
      } else {
        moreWrap.hidden = true;
        moreWrap.innerHTML = '';
      }
    }

    // Attempt live artwork fetch from URLs (only reveals icon if real artwork loads)
    hydrateCardArtwork(visible);
  }

  function initProjectsSection() {
    renderProjectFilters();
    renderProjectsGrid();

    const filtersEl = document.getElementById('project-filters');
    if (filtersEl) {
      filtersEl.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-project-filter]');
        if (!btn) return;
        activeProjectCategory = btn.dataset.projectFilter;
        renderProjectFilters();
        renderProjectsGrid({ animate: true });
      });
    }

    const moreWrap = document.getElementById('projects-more-wrap');
    if (moreWrap) {
      moreWrap.addEventListener('click', (event) => {
        if (!event.target.closest('#projects-more-btn')) return;
        showAllProjects = !showAllProjects;
        renderProjectsGrid({ animate: true });
      });
    }

    const grid = document.getElementById('projects-grid');
    if (grid) {
      grid.addEventListener('click', (event) => {
        if (event.target.closest('[data-reset-project-filter]')) {
          activeProjectCategory = 'All';
          renderProjectFilters();
          renderProjectsGrid({ animate: true });
          return;
        }

        if (event.target.closest('[data-external-store]')) return;

        const demoBtn = event.target.closest('[data-demo-store]');
        if (demoBtn) {
          event.stopPropagation();
          openCaseStudyDrawer(demoBtn.dataset.projectId, demoBtn);
          showToast(`${demoBtn.dataset.demoStore} is in Demo Preview mode — add your live store URL in data/projects.js.`);
          return;
        }

        const card = event.target.closest('[data-open-case-study]');
        if (card) {
          openCaseStudyDrawer(card.dataset.openCaseStudy, card);
        }
      });

      grid.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const card = event.target.closest('[data-open-case-study]');
        if (!card || event.target.closest('a, button')) return;
        event.preventDefault();
        openCaseStudyDrawer(card.dataset.openCaseStudy, card);
      });
    }
  }

  /* ==========================================================================
     7. CASE STUDY SLIDE-OVER DRAWER
     ========================================================================== */

  function openCaseStudyDrawer(projectId, triggerEl = null) {
    const project = getCleanProjects().find((item) => item.id === projectId);
    const backdrop = document.getElementById('case-study-backdrop');
    const drawer = document.getElementById('case-study-drawer');
    const body = document.getElementById('drawer-body');
    const catEl = document.getElementById('drawer-category');
    const platEl = document.getElementById('drawer-platform');

    if (!project || !backdrop || !drawer || !body) return;

    activeDrawerProjectId = project.id;
    lastFocusedTrigger = triggerEl || document.activeElement;
    if (catEl) catEl.textContent = project.category;
    if (platEl) platEl.textContent = project.platform;

    const cached = projectArtworkCache.get(project.id);
    const drawerIconMarkup =
      cached && cached.iconUrl
        ? `<img src="${escapeHTML(cached.iconUrl)}" alt="${escapeHTML(project.title)} app icon" referrerpolicy="no-referrer" />`
        : '';

    const metricsMarkup = (project.metrics || [])
      .map(
        (m) => `
          <div class="drawer-metric-box">
            <span class="drawer-metric-value">${escapeHTML(m.value)}</span>
            <span class="drawer-metric-label">${escapeHTML(m.label)}</span>
          </div>
        `
      )
      .join('');

    const highlightsMarkup = (project.caseStudy?.highlights || [])
      .map(
        (item) => `
          <li>
            <span class="drawer-check" aria-hidden="true">
              <svg viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6.2 4.8 8.5 9.5 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span>${escapeHTML(item)}</span>
          </li>
        `
      )
      .join('');

    const isDemo =
      project.isDemo ||
      (isPlaceholderUrl(project.appStoreUrl) && isPlaceholderUrl(project.playStoreUrl));

    body.innerHTML = `
      <div class="drawer-stagger" style="--stagger: 30ms">
        <div class="drawer-title-wrap">
          <div class="drawer-app-icon" id="drawer-app-icon" ${drawerIconMarkup ? '' : 'hidden'}>${drawerIconMarkup}</div>
          <div>
            <h2 class="drawer-title" id="drawer-title">${escapeHTML(project.title)}</h2>
            <p class="drawer-subtitle">${escapeHTML(project.subtitle)}</p>
          </div>
        </div>
        <div class="drawer-meta-strip">
          <span><strong>Role:</strong> ${escapeHTML(project.role || 'Lead Mobile Developer')}</span>
          <span><strong>Year:</strong> ${escapeHTML(project.year || '2025')}</span>
          <span><strong>Impact:</strong> ${escapeHTML(project.impactMetric)}</span>
        </div>
      </div>

      <div class="drawer-screenshots drawer-stagger" id="drawer-screenshots" style="--stagger: 70ms" hidden></div>

      ${metricsMarkup ? `<div class="drawer-metrics-grid drawer-stagger" style="--stagger: 90ms">${metricsMarkup}</div>` : ''}

      <section class="drawer-section drawer-stagger" style="--stagger: 130ms">
        <h3 class="drawer-section-title">01 / The Problem</h3>
        <p>${escapeHTML(project.caseStudy?.problem || project.description)}</p>
      </section>

      <section class="drawer-section drawer-stagger" style="--stagger: 170ms">
        <h3 class="drawer-section-title">02 / Architecture &amp; Solution</h3>
        <p>${escapeHTML(project.caseStudy?.solution || '')}</p>
      </section>

      <section class="drawer-section drawer-stagger" style="--stagger: 210ms">
        <h3 class="drawer-section-title">03 / Key Engineering Highlights</h3>
        <ul class="drawer-highlights">${highlightsMarkup}</ul>
      </section>

      <section class="drawer-section drawer-stagger" style="--stagger: 250ms">
        <h3 class="drawer-section-title">04 / Tech Stack</h3>
        <div class="project-stack-row">${renderProjectTechStack(project.techStack)}</div>
      </section>

      <div class="drawer-store-panel drawer-stagger" style="--stagger: 290ms">
        <h3 class="drawer-section-title">Live Links</h3>
        ${renderStoreButtons(project, 'drawer')}
        ${isDemo
        ? '<p class="drawer-demo-note">This is a demo entry in <code>data/projects.js</code>. Replace <code>appStoreUrl</code> and <code>playStoreUrl</code> with live store URLs to activate direct links.</p>'
        : ''
      }
      </div>
    `;

    // Populate fetched icon & verified App Store screenshots inside drawer only when loaded
    const currentId = project.id;
    fetchProjectArtwork(project).then(async (artwork) => {
      if (!artwork || backdrop.hidden || activeDrawerProjectId !== currentId) return;
      const iconSlot = document.getElementById('drawer-app-icon');
      if (iconSlot && artwork.iconUrl && !iconSlot.querySelector('img')) {
        iconSlot.innerHTML = `<img src="${escapeHTML(artwork.iconUrl)}" alt="${escapeHTML(project.title)} app icon" referrerpolicy="no-referrer" />`;
        iconSlot.hidden = false;
      }

      const shotsSlot = document.getElementById('drawer-screenshots');
      if (shotsSlot && Array.isArray(artwork.screenshots) && artwork.screenshots.length) {
        const verified = (
          await Promise.all(artwork.screenshots.map((url) => verifyImageUrl(url, 80)))
        ).filter(Boolean);

        if (!verified.length || backdrop.hidden || activeDrawerProjectId !== currentId) return;
        shotsSlot.innerHTML = verified
          .map(
            (src, i) => `
              <img
                src="${escapeHTML(src)}"
                alt="${escapeHTML(project.title)} App Store screenshot ${i + 1}"
                class="drawer-screenshot-img"
                referrerpolicy="no-referrer"
                decoding="async"
                onerror="const p=this.parentElement;this.remove();if(p&&!p.children.length)p.hidden=true;"
              />
            `
          )
          .join('');
        shotsSlot.hidden = false;
      }
    });

    backdrop.hidden = false;
    document.body.classList.add('drawer-open');

    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      drawer.focus({ preventScroll: true });
    });
  }

  function closeCaseStudyDrawer() {
    const backdrop = document.getElementById('case-study-backdrop');
    if (!backdrop || backdrop.hidden) return;

    backdrop.classList.remove('is-open');
    document.body.classList.remove('drawer-open');

    const finishClose = () => {
      backdrop.hidden = true;
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus({ preventScroll: true });
      }
    };

    if (prefersReducedMotion) {
      finishClose();
    } else {
      setTimeout(finishClose, 340);
    }
  }

  function initCaseStudyDrawer() {
    const backdrop = document.getElementById('case-study-backdrop');
    const closeBtn = document.getElementById('drawer-close-btn');

    if (closeBtn) closeBtn.addEventListener('click', closeCaseStudyDrawer);

    if (backdrop) {
      backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) {
          closeCaseStudyDrawer();
          return;
        }
        const demoBtn = event.target.closest('[data-demo-store]');
        if (demoBtn) {
          showToast(
            `${demoBtn.dataset.demoStore} link is set to Demo Preview in data/projects.js.`
          );
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeCaseStudyDrawer();
        closeMobileMenu();
      }
    });
  }

  /* ==========================================================================
     8. NAVIGATION, GPU SCROLL PROGRESS & MOBILE MENU
     ========================================================================== */

  function closeMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!btn || !drawer) return;
    btn.setAttribute('aria-expanded', 'false');
    drawer.hidden = true;
  }

  function initNavigation() {
    const header = document.getElementById('site-header');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');

    let scrollTicking = false;
    const updateScrollUI = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 18);
      scrollTicking = false;
    };

    const onScroll = () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollUI);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollUI();

    if (menuBtn && mobileDrawer) {
      menuBtn.addEventListener('click', () => {
        const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
        menuBtn.setAttribute('aria-expanded', String(!isOpen));
        mobileDrawer.hidden = isOpen;
      });

      mobileDrawer.addEventListener('click', (event) => {
        if (event.target.closest('a')) closeMobileMenu();
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 900) closeMobileMenu();
      });
    }

    const navLinks = document.querySelectorAll('.nav-link[data-nav]');
    const sections = ['stack', 'impact', 'work', 'expertise', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length > 0) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const activeId = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.nav === activeId);
            });
          });
        },
        { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    }
  }

  /* ==========================================================================
     9. DIRECT EMAIL COPY INTERACTION
     ========================================================================== */

  function initContactInteractions() {
    const copyBtn = document.getElementById('copy-email-btn');
    const copyLabel = document.getElementById('copy-email-label');

    if (!copyBtn || !copyLabel) return;

    copyBtn.addEventListener('click', async () => {
      const email = PROFILE.email;
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (_) {
          copied = false;
        }
      }

      if (!copied) {
        const temp = document.createElement('textarea');
        temp.value = email;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try {
          copied = document.execCommand('copy');
        } catch (_) {
          copied = false;
        }
        temp.remove();
      }

      if (copied) {
        copyBtn.classList.add('is-copied');
        copyLabel.textContent = 'Copied!';
        showToast(`Copied ${email} to clipboard.`);
        setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyLabel.textContent = 'Copy';
        }, 2400);
      } else {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* ==========================================================================
     10. SILKY rAF LERP CURSOR AURA, MAGNETIC PULL & SPOTLIGHT CARDS
     ========================================================================== */

  function initPointerEffects() {
    if (prefersReducedMotion || !supportsFinePointer) return;

    // 1. Custom Spring-Physics Cursor (inner circle within an elastic outer round)
    const ring = document.getElementById('cursor-ring');
    const dot = document.getElementById('cursor-dot');
    const canHover = window.matchMedia('(hover: hover)').matches;

    if (ring && dot && canHover) {
      const interactiveSelector =
        'a, button, [role="button"], .project-card, .stack-chip, .hero-tech-badge, input, textarea, select, label';

      // Target pointer position
      let targetX = -100;
      let targetY = -100;

      // Inner circle spring state (crisp, responsive core)
      let dotX = -100;
      let dotY = -100;
      let dotVx = 0;
      let dotVy = 0;
      let dotScale = 1;
      let dotScaleVel = 0;
      let targetDotScale = 1;

      // Outer round ring spring state (fluid elastic lag + directional velocity stretch)
      let ringX = -100;
      let ringY = -100;
      let ringVx = 0;
      let ringVy = 0;
      let ringScale = 1;
      let ringScaleVel = 0;
      let targetRingScale = 1;
      let ringAngle = 0;

      let isHovering = false;
      let isPressed = false;
      let isInitialized = false;
      let cursorRaf = null;
      let lastFrameTime = 0;

      const updateTargetScales = () => {
        if (isPressed) {
          targetRingScale = isHovering ? 1.15 : 0.78;
          targetDotScale = 1.35;
        } else if (isHovering) {
          targetRingScale = 1.46;
          targetDotScale = 0.65;
        } else {
          targetRingScale = 1;
          targetDotScale = 1;
        }
        ring.classList.toggle('is-hover', isHovering);
        dot.classList.toggle('is-hover', isHovering);
        ring.classList.toggle('is-pressed', isPressed);
      };

      const stepPhysics = (now) => {
        const frameDt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.04) : 1 / 60;
        lastFrameTime = now;

        // Sub-step integration (<= 8ms steps) for rock-solid identical physics on 60Hz & 120Hz displays
        let remaining = frameDt;
        const dotStiff = 920;
        const dotDamp = 52;
        const ringStiff = 185;
        const ringDamp = 18.5;

        while (remaining > 0.0001) {
          const dt = Math.min(remaining, 0.008);
          remaining -= dt;

          // Inner circle 2nd-order spring (tight, high responsiveness)
          dotVx += ((targetX - dotX) * dotStiff - dotVx * dotDamp) * dt;
          dotVy += ((targetY - dotY) * dotStiff - dotVy * dotDamp) * dt;
          dotX += dotVx * dt;
          dotY += dotVy * dt;

          // Outer ring 2nd-order spring (tactile lag & subtle elastic settle)
          ringVx += ((targetX - ringX) * ringStiff - ringVx * ringDamp) * dt;
          ringVy += ((targetY - ringY) * ringStiff - ringVy * ringDamp) * dt;
          ringX += ringVx * dt;
          ringY += ringVy * dt;

          // Scale springs for hover expand & click press bounce
          ringScaleVel += ((targetRingScale - ringScale) * 260 - ringScaleVel * 22) * dt;
          ringScale += ringScaleVel * dt;

          dotScaleVel += ((targetDotScale - dotScale) * 340 - dotScaleVel * 26) * dt;
          dotScale += dotScaleVel * dt;
        }

        // Velocity-based directional squash & stretch along motion vector
        const speed = Math.hypot(ringVx, ringVy);
        if (speed > 18) {
          ringAngle = Math.atan2(ringVy, ringVx);
        }
        const stretch = Math.min(speed / 3200, 0.26);
        const scaleX = ringScale * (1 + stretch);
        const scaleY = ringScale * (1 - stretch * 0.56);

        dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(3)})`;
        ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${ringAngle.toFixed(3)}rad) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;

        const settled =
          Math.abs(targetX - ringX) < 0.08 &&
          Math.abs(targetY - ringY) < 0.08 &&
          speed < 1.5 &&
          Math.abs(targetX - dotX) < 0.05 &&
          Math.abs(targetY - dotY) < 0.05 &&
          Math.abs(targetRingScale - ringScale) < 0.002 &&
          Math.abs(ringScaleVel) < 0.01 &&
          Math.abs(targetDotScale - dotScale) < 0.002 &&
          Math.abs(dotScaleVel) < 0.01;

        if (!settled) {
          cursorRaf = requestAnimationFrame(stepPhysics);
        } else {
          cursorRaf = null;
          lastFrameTime = 0;
        }
      };

      const wakePhysics = () => {
        if (!cursorRaf) {
          lastFrameTime = performance.now();
          cursorRaf = requestAnimationFrame(stepPhysics);
        }
      };

      document.addEventListener(
        'pointermove',
        (event) => {
          if (event.pointerType === 'touch') return;
          targetX = event.clientX;
          targetY = event.clientY;

          if (!isInitialized) {
            dotX = ringX = targetX;
            dotY = ringY = targetY;
            isInitialized = true;
            document.documentElement.classList.add('custom-cursor-active');
            ring.classList.add('is-visible');
            dot.classList.add('is-visible');
          } else if (!ring.classList.contains('is-visible')) {
            ring.classList.add('is-visible');
            dot.classList.add('is-visible');
          }

          const overInteractive = Boolean(event.target && event.target.closest(interactiveSelector));
          if (overInteractive !== isHovering) {
            isHovering = overInteractive;
            updateTargetScales();
          }

          wakePhysics();
        },
        { passive: true }
      );

      document.addEventListener(
        'pointerdown',
        (event) => {
          if (event.pointerType === 'touch') return;
          isPressed = true;
          updateTargetScales();
          wakePhysics();
        },
        { passive: true }
      );

      const releasePress = () => {
        if (!isPressed) return;
        isPressed = false;
        updateTargetScales();
        wakePhysics();
      };

      window.addEventListener('pointerup', releasePress, { passive: true });
      window.addEventListener('pointercancel', releasePress, { passive: true });

      const hideCursor = () => {
        ring.classList.remove('is-visible');
        dot.classList.remove('is-visible');
        isPressed = false;
      };

      document.addEventListener('mouseleave', hideCursor);
      window.addEventListener('blur', hideCursor);
    }

    // 2. Spotlight radial hover coordinates on Bento cards
    document.addEventListener(
      'pointermove',
      (event) => {
        const card = event.target.closest('.spotlight-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${(event.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--mouse-y', `${(event.clientY - rect.top).toFixed(1)}px`);
      },
      { passive: true }
    );

    // 3. Dedicated rAF LERP Magnetic Engine (silky 60/120fps, zero CSS transition fight)
    const magneticStates = new Map();
    let magRaf = null;

    const tickMagnetics = () => {
      let anyMoving = false;

      magneticStates.forEach((state, el) => {
        state.cx += (state.tx - state.cx) * 0.16;
        state.cy += (state.ty - state.cy) * 0.16;

        const settled =
          Math.abs(state.tx - state.cx) < 0.08 && Math.abs(state.ty - state.cy) < 0.08;

        if (settled && state.tx === 0 && state.ty === 0) {
          el.style.transform = '';
          magneticStates.delete(el);
        } else {
          el.style.transform = `translate3d(${state.cx.toFixed(2)}px, ${state.cy.toFixed(2)}px, 0)`;
          anyMoving = true;
        }
      });

      if (anyMoving) {
        magRaf = requestAnimationFrame(tickMagnetics);
      } else {
        magRaf = null;
      }
    };

    const ensureMagLoop = () => {
      if (!magRaf) magRaf = requestAnimationFrame(tickMagnetics);
    };

    document.addEventListener(
      'pointermove',
      (event) => {
        const target = event.target.closest('.magnetic, .magnetic-chip');
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        const strength = target.classList.contains('magnetic-chip') ? 6.5 : 7;

        const state = magneticStates.get(target) || { cx: 0, cy: 0, tx: 0, ty: 0 };
        state.tx = relX * strength;
        state.ty = relY * strength;
        magneticStates.set(target, state);
        ensureMagLoop();
      },
      { passive: true }
    );

      document.addEventListener(
      'pointerout',
      (event) => {
        const target = event.target.closest('.magnetic, .magnetic-chip');
        if (!target) return;
        if (event.relatedTarget && target.contains(event.relatedTarget)) return;
        const state = magneticStates.get(target);
        if (state) {
          state.tx = 0;
          state.ty = 0;
          ensureMagLoop();
        }
      },
      { passive: true }
    );

    // 4. Subtle Apple-Card 3D Micro-Tilt on Hero Portrait
    const portraitStage = document.querySelector('.portrait-stage');
    const portraitCard = document.querySelector('.portrait-card');
    if (portraitStage && portraitCard) {
      let curRx = 0;
      let curRy = 0;
      let targetRx = 0;
      let targetRy = 0;
      let tiltRaf = null;

      const tickTilt = () => {
        curRx += (targetRx - curRx) * 0.12;
        curRy += (targetRy - curRy) * 0.12;

        if (
          Math.abs(targetRx - curRx) < 0.02 &&
          Math.abs(targetRy - curRy) < 0.02 &&
          targetRx === 0 &&
          targetRy === 0
        ) {
          portraitCard.style.transform = '';
          tiltRaf = null;
        } else {
          portraitCard.style.transform = `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
          tiltRaf = requestAnimationFrame(tickTilt);
        }
      };

      const wakeTilt = () => {
        if (!tiltRaf) tiltRaf = requestAnimationFrame(tickTilt);
      };

      portraitStage.addEventListener(
        'pointermove',
        (event) => {
          if (event.pointerType === 'touch') return;
          const rect = portraitStage.getBoundingClientRect();
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          targetRy = nx * 7.5;
          targetRx = -ny * 7.5;
          wakeTilt();
        },
        { passive: true }
      );

      portraitStage.addEventListener(
        'pointerleave',
        () => {
          targetRx = 0;
          targetRy = 0;
          wakeTilt();
        },
        { passive: true }
      );
    }
  }

  /* ==========================================================================
     11. SMOOTH BATCHED SCROLL CHOREOGRAPHY, CHART DRAWS & PARALLAX
     ========================================================================== */

  function initImpactAnimations() {
    const impactCards = document.querySelectorAll('.impact-card');
    if (!impactCards.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      impactCards.forEach((card) => card.classList.add('is-animated'));
      return;
    }

    const impactObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-animated');
          impactObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );

    impactCards.forEach((card) => impactObserver.observe(card));
  }

  function animateStatCounters() {
    const counters = document.querySelectorAll('[data-count-target]');
    if (!counters.length) return;

    const runCounter = (el) => {
      if (el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';

      const target = Number(el.dataset.countTarget);
      const prefix = el.dataset.countPrefix || '';
      const suffix = el.dataset.countSuffix || '';

      if (prefersReducedMotion || Number.isNaN(target)) {
        el.textContent = `${prefix}${target}${suffix}`;
        return;
      }

      const duration = 1250;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        // Quartic ease-out for velvety deceleration
        const eased = 1 - Math.pow(1 - progress, 4);
        const value = Math.round(eased * target);
        el.textContent = `${prefix}${value}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      counters.forEach((el) => obs.observe(el));
    } else {
      counters.forEach(runCounter);
    }
  }

  function initScrollChoreography() {
    const revealEls = document.querySelectorAll('.reveal');

    if (prefersReducedMotion) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      initImpactAnimations();
      return;
    }

    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
      const { gsap, ScrollTrigger } = window;
      document.documentElement.classList.add('gsap-ready');
      gsap.registerPlugin(ScrollTrigger);

      // Silky staggered Hero entrance
      gsap.from('.reveal-hero', {
        y: 18,
        opacity: 0,
        duration: 0.95,
        stagger: 0.08,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      });

      // Subtle entrance on Hero floating metrics & tech badges
      gsap.from('.float-metric, .hero-tech-badge', {
        y: 14,
        scale: 0.92,
        opacity: 0,
        duration: 0.85,
        stagger: 0.06,
        delay: 0.24,
        ease: 'back.out(1.4)',
        clearProps: 'transform,opacity',
      });

      // Gentle scroll-linked depth parallax on Hero glow & portrait stage
      gsap.to('.portrait-glow', {
        y: 36,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      // Staggered Core Stack chip wave when dock scrolls into view
      gsap.from('.stack-chip', {
        y: 12,
        scale: 0.94,
        opacity: 0,
        duration: 0.6,
        stagger: 0.032,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#stack-groups-grid',
          start: 'top 88%',
          once: true,
        },
      });

      // Batched row-aware scroll reveals for fluid cascading cadence
      ScrollTrigger.batch('.reveal', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            stagger: 0.065,
            ease: 'expo.out',
            onComplete: () => {
              batch.forEach((el) => el.classList.add('is-revealed'));
              gsap.set(batch, { clearProps: 'transform,opacity' });
            },
          });
        },
      });
    } else if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          let batchIdx = 0;
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.style.setProperty('--reveal-delay', `${batchIdx * 65}ms`);
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
            batchIdx += 1;
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    }

    initImpactAnimations();
    animateStatCounters();
  }

  /* ==========================================================================
     12. BOOTSTRAP
     ========================================================================== */

  function boot() {
    initThemeController();
    hydrateProfile();
    hydrateSocialLinks();
    hydrateHeroOrbitBadges();
    hydrateTechStack();
    initProjectsSection();
    initCaseStudyDrawer();
    initNavigation();
    initContactInteractions();
    initPointerEffects();
    initScrollChoreography();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
