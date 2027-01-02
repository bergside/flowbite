import { syncQRCodePreview } from './docs-qr-code-preview';
import { createElement, createPortal, render } from 'preact/compat';
import SiteSearch from '../static/navigation/search.jsx';
import { codeToHtml } from 'shiki';
import { createCssVariablesTheme } from 'shiki/core';
import QRCode from 'qrcode';
import {
    getSelectedCode,
    initiateCodeTabs,
    initiateExpandCode,
} from './docs-code-tabs';
import { initiateAgentPreview } from './docs-agent-preview';
import { applyPreviewTheme, themes, withThemeLogo } from './docs-preview-theme';
import { initiateDocsAiTools } from './docs-ai-tools';
import { initiateExampleAI } from './docs-example-ai';
import { initiateColorSchemeMenu } from './docs-color-scheme';

initiateDocsAiTools();
initiateExampleAI();
initiateColorSchemeMenu();

const logoTokens = new Map();

const customShikiTheme = createCssVariablesTheme({
    name: 'custom-theme',
    variablePrefix: '--shiki-',
    variableDefaults: {},
    fontStyle: true,
});
// Use the same tag, attribute and value colors as the Blocks code viewer.
customShikiTheme.tokenColors.push(
    {
        scope: 'entity.name.tag',
        settings: { foreground: 'var(--shiki-token-keyword)' },
    },
    {
        scope: 'entity.other.attribute-name',
        settings: { foreground: 'var(--shiki-token-constant)' },
    }
);

async function highlightCode(e) {
    // Get the text content instead of innerHTML to preserve HTML entities
    const code = e.textContent;
    const language = e.getAttribute('data-language');
    try {
        e.innerHTML = await codeToHtml(code, {
            lang: language,
            theme: customShikiTheme,
        });
    } catch (error) {
        // Leave the readable source in place if a language fails to load.
        console.warn('Could not highlight ' + language, error);
        return;
    }
    if (code.includes('/docs/images/logo.svg') && e.closest('.code-example')) {
        // Only update the URL token so highlighting and scroll positions stay intact.
        const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!node.data.includes('/docs/images/logo.svg')) continue;
            logoTokens.set(node, { original: node.data, language });
            node.data = withThemeLogo(
                node.data,
                document.documentElement.dataset.theme,
                language
            );
        }
    }
}

// Large examples produce thousands of syntax tokens per tab. Keep the source
// readable and the panel height stable until that tab approaches the viewport.
const highlightObserver =
    typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
              (entries, observer) => {
                  for (const { target, isIntersecting } of entries) {
                      if (!isIntersecting) continue;
                      observer.unobserve(target);
                      highlightCode(target.parentElement);
                  }
              },
              { rootMargin: '600px 0px' }
          );

document.querySelectorAll('.shiki-code-block').forEach((element) => {
    const pre = document.createElement('pre');
    pre.style.backgroundColor = 'var(--shiki-background)';
    pre.style.color = 'var(--shiki-foreground)';
    pre.textContent = element.textContent;
    element.replaceChildren(pre);
    if (highlightObserver && element.closest('[data-code-wrapper]')) {
        highlightObserver.observe(pre);
    } else {
        highlightCode(element);
    }
});

// Both navbar triggers share a single dialog and keyboard shortcut.
const searchTargets = ['docsearch', 'docsearch-mobile']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
if (searchTargets.length) {
    const root = document.body.appendChild(document.createElement('div'));
    render(
        createElement(SiteSearch, {
            renderTrigger: (button) =>
                searchTargets.map((target) => createPortal(button, target)),
        }),
        root
    );
}

// copy to clipboard
const fallbackCopyTextToClipboard = (text) => {
    var textArea = document.createElement('textarea');
    textArea.value = text;

    // Avoid scrolling to bottom
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.position = 'fixed';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        var successful = document.execCommand('copy');
        var msg = successful ? 'successful' : 'unsuccessful';
        console.log('Fallback: Copying text command was ' + msg);
    } catch (err) {
        console.error('Fallback: Oops, unable to copy', err);
    }

    document.body.removeChild(textArea);
};

const copyTextToClipboard = (text) => {
    if (!navigator.clipboard) {
        fallbackCopyTextToClipboard(text);
        return;
    }
    navigator.clipboard.writeText(text).then(
        function () {
            console.log('Async: Copying to clipboard was successful!');
        },
        function (err) {
            console.error('Async: Could not copy text: ', err);
        }
    );
};

const initiateCopyToClipboard = (element) => {
    var button = element.getElementsByClassName('copy-to-clipboard-button')[0];
    var copyText = button.getElementsByClassName('copy-text')[0];
    var copyIcon = button.getElementsByClassName('copy-icon')[0];
    var copiedIcon = button.getElementsByClassName('copied-icon')[0];
    button.addEventListener('click', function () {
        copyTextToClipboard(
            withThemeLogo(
                getSelectedCode(element),
                document.documentElement.dataset.theme,
                element.querySelector('[data-code-wrapper-html] code')?.dataset.language
            )
        );
        copyText.innerHTML = 'Copied';
        copyIcon.classList.add('hidden');
        copiedIcon.classList.remove('hidden');
        setTimeout(() => {
            copyText.innerHTML = 'Copy';
            copyIcon.classList.remove('hidden');
            copiedIcon.classList.add('hidden');
        }, 2000);
    });
};

Array.from(document.getElementsByClassName('copy-clipboard-simple')).forEach(
    (e) => {
        var copyText = e.getElementsByClassName('copy-text')[0];
        var copyIcon = e.getElementsByClassName('copy-icon')[0];
        var copiedIcon = e.getElementsByClassName('copied-icon')[0];
        var textarea = e.querySelector('textarea[data-clipboard-content]');
        e.addEventListener('click', () => {
            var textToCopy = textarea.value;
            copyTextToClipboard(textToCopy);
            copyText.innerHTML = 'Copied';
            copyIcon.classList.add('hidden');
            copiedIcon.classList.remove('hidden');
            setTimeout(() => {
                copyText.innerHTML = 'Copy';
                copyIcon.classList.remove('hidden');
                copiedIcon.classList.add('hidden');
            }, 2000);
        });
    }
);

const updateiFrameDarkMode = (iFrame, theme) => {
    if (iFrame.contentDocument && iFrame.contentDocument.documentElement) {
        let html = iFrame.contentDocument.documentElement;

        if (theme === 'dark') {
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
        }
        html.style.colorScheme = theme;
    }
};

const updateiFrameRTL = (iFrame, direction) => {
    if (iFrame.contentDocument && iFrame.contentDocument.documentElement) {
        let html = iFrame.contentDocument.documentElement;

        if (direction === 'rtl') {
            html.setAttribute('dir', 'rtl');
        } else {
            html.removeAttribute('dir');
        }
    }
};

const updatePreviewThemeToggleButton = (darkModeButtonEl, theme) => {
    const moonIconEl = darkModeButtonEl.querySelector(
        '[data-toggle-icon="moon"]'
    );
    const sunIconEl = darkModeButtonEl.querySelector(
        '[data-toggle-icon="sun"]'
    );
    const tooltipId = darkModeButtonEl.getAttribute('data-tooltip-target');
    let buttonTextEl = null;
    if (tooltipId) {
        buttonTextEl = document.getElementById(
            darkModeButtonEl.getAttribute('data-tooltip-target')
        );
    }

    if (theme === 'dark') {
        darkModeButtonEl.setAttribute('data-toggle-dark', 'dark');
        moonIconEl.classList.add('hidden');
        sunIconEl.classList.remove('hidden');
        if (tooltipId) {
            buttonTextEl.querySelector('.tooltip-text').textContent =
                'Toggle light mode';
        }
    } else {
        darkModeButtonEl.setAttribute('data-toggle-dark', 'light');
        moonIconEl.classList.remove('hidden');
        sunIconEl.classList.add('hidden');
        if (tooltipId) {
            buttonTextEl.querySelector('.tooltip-text').textContent =
                'Toggle dark mode';
        }
    }
};

// Each example owns its loader. Changing a setting must not reset the code
// panel, discard input, or put a skeleton back over the toolbar.
const initiatePreviewState = (element, iframe) => {
    const stage = element.querySelector('.code-preview-wrapper');
    const spinner = element.querySelector('[data-component-loader]');
    const darkButton = element.querySelector('.toggle-dark-state-example');
    const rtlButton = element.querySelector('.toggle-rtl');
    let switching = false;
    let timer;
    let reveal;

    const showSpinner = (busy) => {
        stage.setAttribute('aria-busy', String(busy));
        spinner.hidden = !busy;
    };
    const agent = initiateAgentPreview(element, (loading) => {
        switching = loading;
        clearTimeout(reveal);
        // Cached UI SDK swaps can finish in two frames. Keep those seamless.
        if (loading) reveal = setTimeout(() => showSpinner(true), 120);
        else if (!timer) showSpinner(false);
    });

    const resize = () => {
        if (agent) {
            element
                .querySelector('.iframe-code')
                .dispatchEvent(new Event('docs:resize'));
        } else {
            const body = iframe.contentDocument.body;
            iframe.style.height =
                Math.ceil(body.getBoundingClientRect().height) + 'px';
        }
    };
    const changed = () => {
        if (element.hasAttribute('data-preview-initial')) return;
        clearTimeout(timer);
        showSpinner(true);
        requestAnimationFrame(resize);
        timer = setTimeout(
            () => {
                timer = null;
                if (!switching) showSpinner(false);
            },
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 0
                : 280
        );
    };
    element.addEventListener('docs:appearance', changed);
    rtlButton?.addEventListener('click', () => {
        const rtl = rtlButton.dataset.toggleDirection === 'ltr';
        const direction = rtl ? 'rtl' : 'ltr';
        rtlButton.dataset.toggleDirection = direction;
        rtlButton.textContent = rtl ? 'LTR' : 'RTL';
        rtlButton.nextElementSibling.querySelector(
            '.tooltip-text'
        ).textContent = rtl ? 'Toggle LTR mode' : 'Toggle RTL mode';
        if (agent) agent.setAppearance({ direction });
        else updateiFrameRTL(iframe, direction);
        changed();
    });

    darkButton?.addEventListener('click', () => {
        const dark = darkButton.dataset.toggleDark !== 'dark';
        const theme = dark ? 'dark' : 'light';
        updatePreviewThemeToggleButton(darkButton, theme);
        stage.classList.toggle('dark', dark);
        stage.classList.toggle('light', !dark);
        if (agent) agent.setAppearance({ dark });
        else updateiFrameDarkMode(iframe, theme);
        changed();
    });

    let activeDevice = element.querySelector('.toggle-full-view');
    for (const [view, width] of [
        ['full', 'desktop'],
        ['tablet', 'tablet'],
        ['mobile', 'mobile'],
    ]) {
        const button = element.querySelector(`.toggle-${view}-view`);
        button?.addEventListener('click', () => {
            if (button === activeDevice) return;
            activeDevice?.setAttribute('aria-pressed', 'false');
            button.setAttribute('aria-pressed', 'true');
            activeDevice = button;
            if (agent) agent.setWidth(width);
            else {
                iframe.classList.toggle('max-w-sm', width === 'mobile');
                iframe.classList.toggle('max-w-lg', width === 'tablet');
            }
            changed();
        });
    }
    return resize;
};

const updateiFrameCodeElsDarkMode = (theme) => {
    const cssTheme = document.documentElement.dataset.theme || 'modern';
    const iframeCodeEls = document.querySelectorAll('.iframe-code');
    iframeCodeEls.forEach((iframeCodeEl) => {
        if (iframeCodeEl.dataset.agenticPreview) {
            iframeCodeEl.closest('.code-example').dispatchEvent(
                new CustomEvent('docs:appearance', {
                    detail: {
                        dark: theme === 'dark',
                        theme: cssTheme,
                    },
                })
            );
            return;
        }

        updateiFrameDarkMode(iframeCodeEl, theme);
        updateiFrameTheme(iframeCodeEl, cssTheme);
    });
};

/**
 * Updates the theme for a specific iframe element
 * @param {HTMLIFrameElement} iframeEl - The iframe element to update
 * @param {string} themeAttribute - The theme attribute value to apply
 * @returns {boolean} - Whether the update was successful
 */
const updateiFrameTheme = (iframeEl, themeAttribute) => {
    try {
        // Make sure the iframe has loaded
        if (
            iframeEl.contentDocument &&
            iframeEl.contentDocument.documentElement
        ) {
            applyPreviewTheme(iframeEl.contentDocument, themeAttribute);
            return true;
        }
        return false;
    } catch (e) {
        console.error('Error updating iframe theme:', e);
        return false;
    }
};

/**
 * Updates the theme for all iframe elements
 * @param {string} themeAttribute - The theme attribute value to apply
 */
const updateiFrameThemes = (theme) => {
    document.querySelectorAll('.iframe-code').forEach((frame) => {
        if (!frame.dataset.agenticPreview) updateiFrameTheme(frame, theme);
        frame
            .closest('.code-example')
            .dispatchEvent(
                new CustomEvent('docs:appearance', { detail: { theme } })
            );
    });
};

const initializeCodeExamples = () => {
    document.querySelectorAll('.code-example').forEach((card) => {
        if (card.querySelector('.copy-to-clipboard-button'))
            initiateCopyToClipboard(card);
        initiateExpandCode(card);
        initiateCodeTabs(card);
        const frame = card.querySelector('.iframe-code');
        if (!frame) return;

        const reveal = () => {
            card.removeAttribute('data-preview-initial');
            card.querySelector('[data-preview-skeleton]')?.remove();
        };
        const mount = async () => {
            const preview = frame.contentDocument;
            const theme = window.FlowbiteColorScheme.getState().resolvedTheme;
            const toggle = card.querySelector('.toggle-dark-state-example');
            if (toggle) updatePreviewThemeToggleButton(toggle, theme);
            updateiFrameDarkMode(frame, theme);
            updateiFrameTheme(frame, document.documentElement.dataset.theme);
            preview.documentElement.setAttribute('data-loaded', 'true');
            const resize = initiatePreviewState(card, frame);
            resize();
            await Promise.allSettled([
                frame.contentWindow.docsPluginReady,
                preview.fonts.ready,
            ]);
            requestAnimationFrame(() => {
                resize();
                reveal();
            });
        };
        if (
            frame.contentDocument?.readyState === 'complete' &&
            frame.contentDocument.getElementById('exampleWrapper')
        ) {
            mount();
        } else {
            frame.addEventListener('load', mount, { once: true });
        }
    });
};

const updateButtonThemeToggleEls = (theme) => {
    const buttonThemeToggleEls = document.querySelectorAll(
        '.toggle-dark-state-example'
    );
    buttonThemeToggleEls.forEach((b) => {
        updatePreviewThemeToggleButton(b, theme);
    });
};

const alignDocsLayout = () => {
    const navbar = document.getElementById('docs-navbar');
    const sidebar = document.getElementById('sidebar');
    const intro = document.getElementById('introContent');
    const firstItem = intro?.firstElementChild;
    const anchor =
        firstItem?.tagName === 'ASIDE'
            ? firstItem.firstElementChild
            : firstItem;
    const category = sidebar?.querySelector('summary');
    const categoryLabel = category?.querySelector('h5');
    if (!navbar) return;

    const align = () => {
        document.documentElement.style.setProperty(
            '--docs-navbar-height',
            `${navbar.getBoundingClientRect().height}px`
        );
        if (
            !sidebar ||
            !anchor ||
            !category ||
            !categoryLabel ||
            !window.matchMedia('(min-width: 64rem)').matches
        )
            return;
        const bounds = anchor.getBoundingClientRect();
        const height =
            anchor.tagName === 'H1'
                ? parseFloat(getComputedStyle(anchor).lineHeight)
                : bounds.height;
        const labelBounds = categoryLabel.getBoundingClientRect();
        // Measure within the intro so page scrolling cannot change the gap.
        const gap =
            bounds.top +
            height / 2 -
            intro.getBoundingClientRect().top -
            labelBounds.height / 2;
        document.documentElement.style.setProperty(
            '--docs-sidebar-label-gap',
            `${Math.max(0, gap)}px`
        );
        sidebar.style.setProperty(
            '--docs-sidebar-label-inset',
            `${labelBounds.top - category.getBoundingClientRect().top}px`
        );
    };
    align();
    // Keep both sidebar labels centered on the first badge or title line.
    const resize = new ResizeObserver(align);
    resize.observe(navbar);
    if (intro) resize.observe(intro);
    if (anchor) resize.observe(anchor);
    window.addEventListener('resize', align);
};

alignDocsLayout();

function initDocsSidebar() {
    const toggle = document.getElementById('toggleSidebarMobile');
    const sidebar = document.getElementById('sidebar');
    const sidenav = document.getElementById('navWrapper');
    if (!toggle || !sidebar || !sidenav) return;

    const desktop = window.matchMedia('(min-width: 64rem)');
    const centerActivePage = () => {
        if (!desktop.matches) return;
        const active = sidenav.querySelector(
            '[data-sidebar-item][aria-current="page"]'
        );
        if (!active || !sidenav.clientHeight) return;
        sidenav.scrollTop +=
            active.getBoundingClientRect().top -
            sidenav.getBoundingClientRect().top -
            (sidenav.clientHeight - active.clientHeight) / 2;
    };

    const expanded = () => toggle.getAttribute('aria-expanded') === 'true';
    const setOpen = (open) => {
        toggle.setAttribute('aria-expanded', String(open));
        sidebar.classList.toggle('hidden', !open);
        if (open) sidenav.scrollTop = 0;
        else centerActivePage();
    };

    toggle.addEventListener('click', () => setOpen(!expanded()));
    sidebar.addEventListener('click', (event) => {
        if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || !expanded())
            return;
        setOpen(false);
        toggle.focus({ preventScroll: true });
    });
    const closeOutside = (event) => {
        if (
            expanded() &&
            !sidebar.contains(event.target) &&
            !toggle.contains(event.target)
        ) {
            setOpen(false);
        }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    desktop.addEventListener('change', () => setOpen(false));
    window.addEventListener('pagehide', () => setOpen(false));
    window.addEventListener('load', centerActivePage, { once: true });
}

initDocsSidebar();

window.addEventListener('load', () => {
    // current year
    document.getElementById('currentYear').textContent =
        new Date().getFullYear();

    // toc menu item activation
    const deactivateMenuEl = (el) => {
        el.classList.remove(
            '!border-brand',
            '!after:opacity-100',
            '!text-fg-brand',
            'dark:!border-fg-brand',
            'dark:!text-fg-brand'
        );
    };

    const allMenuEls = document.querySelectorAll('#TableOfContents [href]');
    const activateMenuEl = (el) => {
        allMenuEls.forEach((el) => {
            deactivateMenuEl(el);
        });
        el.classList.add(
            '!border-brand',
            '!after:opacity-100',
            '!text-fg-brand',
            'dark:!border-fg-brand',
            'dark:!text-fg-brand'
        );
    };

    // anchor change activate menu element
    let anchorChanged = false;
    window.addEventListener('hashchange', () => {
        anchorChanged = true;
        const menuEl = document.querySelector(
            `#TableOfContents [href="${location.hash}"]`
        );
        activateMenuEl(menuEl);
        setTimeout(() => {
            anchorChanged = false;
        }, 99);
    });

    // toc on scroll activation
    const contentAnchorTags = document.querySelectorAll(
        '#mainContent > h2 > span[id], #mainContent > h3 > span[id], #mainContent > h4 > span[id], #mainContent > h5 > span[id], #mainContent > h6 > span[id]'
    );
    contentAnchorTags.forEach((anchorEl) => {
        window.addEventListener('scroll', () => {
            var element = anchorEl;
            var position = element.getBoundingClientRect();

            // checking whether fully visible
            if (
                position.top + 140 >= 0 &&
                position.bottom + 140 <= window.innerHeight
            ) {
                const menuEl = document.querySelector(
                    `#TableOfContents [href="#${element.id}"]`
                );
                if (!anchorChanged) {
                    activateMenuEl(menuEl);
                }
            }
        });
    });
});

// Function to apply a specific CSS theme by changing the data-theme attribute
const applyCssTheme = (themeName) => {
    if (!themes.includes(themeName)) return;

    // Update main document theme attribute
    document.documentElement.setAttribute('data-theme', themeName);
    logoTokens.forEach(({ original, language }, node) => {
        node.data = withThemeLogo(original, themeName, language);
    });

    // Update iframes
    updateiFrameThemes(themeName);

    try {
        localStorage.setItem('css-theme', themeName);
    } catch {
        // The current page still uses the selected theme if storage is blocked.
    }
};

// Load saved CSS theme on page load
window.addEventListener('DOMContentLoaded', () => {
    // The header has already applied the stored theme, when available.
    let resolvedTheme = window.FlowbiteColorScheme.getState().resolvedTheme;
    initializeCodeExamples();
    updateButtonThemeToggleEls(resolvedTheme);
    window.FlowbiteColorScheme.subscribe(() => {
        const nextTheme = window.FlowbiteColorScheme.getState().resolvedTheme;
        if (nextTheme === resolvedTheme) return;
        resolvedTheme = nextTheme;
        updateiFrameCodeElsDarkMode(resolvedTheme);
        updateButtonThemeToggleEls(resolvedTheme);
    });
});

const themeSelectorButtons = document.querySelectorAll('.theme-select-button');
themeSelectorButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const theme = button.getAttribute('data-css-theme');
        applyCssTheme(theme);
    });
});

const modifyQRCodeSVG = (svgString) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.querySelector('svg');

    if (svg) {
        svg.classList.add('text-heading');
        const paths = svg.querySelectorAll('path');
        paths.forEach((path) => {
            if (path.hasAttribute('fill')) {
                path.setAttribute('fill', 'none');
            }
            if (path.hasAttribute('stroke')) {
                path.setAttribute('stroke', 'currentColor');
            }
        });
    }

    return new XMLSerializer().serializeToString(doc);
};

const updateQRCodeIframesValue = () => {
    document
        .querySelectorAll('.iframe-code, .docs-agent-preview-pending')
        .forEach((frame) => {
            syncQRCodePreview(frame.contentDocument, QRCodeEl);
        });
};

const renderQRCode = (value, level) => {
    QRCode.toString(value, { errorCorrectionLevel: level }, (error, svg) => {
        if (error) return;
        QRCodeEl.innerHTML = modifyQRCodeSVG(svg);
        QRCodeEl.dataset.qrValue = value;
        QRCodeEl.dataset.qrLevel = level;
        updateQRCodeIframesValue();
    });
};

const QRCodeEl = document.getElementById('qrcode');
const QRCodeValInput = document.getElementById('qr_code_value');
const QRCodeLevelButtons = document.querySelectorAll('[data-qr-code-level]');
const QRCodeCopySVGButton = document.getElementById('copy-qr-code-button');
const saveQRCodeButton = document.getElementById('save-qr-code-button');

if (QRCodeEl) {
    renderQRCode('https://flowbite.com', 'M');

    QRCodeValInput.addEventListener('input', function () {
        const level =
            document.querySelector('[data-qr-code-active="true"]')?.dataset
                .qrCodeLevel || 'M';
        renderQRCode(this.value || 'https://flowbite.com', level);
    });

    QRCodeLevelButtons.forEach((button) => {
        button.addEventListener('click', function () {
            if (button.dataset.qrCodeActive === 'true') return;
            QRCodeLevelButtons.forEach((item) => {
                item.dataset.qrCodeActive = String(item === button);
            });
            renderQRCode(
                QRCodeValInput.value || 'https://flowbite.com',
                button.dataset.qrCodeLevel
            );
        });
    });

    QRCodeCopySVGButton.addEventListener('click', function () {
        const svgContent = QRCodeEl.innerHTML;
        navigator.clipboard.writeText(svgContent);

        // Show success state
        const defaultIcon = QRCodeCopySVGButton.querySelector(
            '#default-copy-qr-code-icon'
        );
        const successIcon = QRCodeCopySVGButton.querySelector(
            '#success-copy-qr-code-icon'
        );
        const copyText =
            QRCodeCopySVGButton.querySelector('#copy-qr-code-text');

        if (defaultIcon && successIcon && copyText) {
            defaultIcon.classList.add('hidden');
            successIcon.classList.remove('hidden');
            copyText.textContent = 'Copied!';

            // Reset after 2 seconds
            setTimeout(() => {
                defaultIcon.classList.remove('hidden');
                successIcon.classList.add('hidden');
                copyText.textContent = 'Copy as SVG';
            }, 2000);
        }
    });

    saveQRCodeButton.addEventListener('click', function () {
        // TODO: Implement save as file functionality
        console.log('Save QR code as file clicked');

        // Get the SVG content
        const svgContent = QRCodeEl.innerHTML;

        // Create a blob from the SVG content
        const blob = new Blob([svgContent], { type: 'image/svg+xml' });

        // Create a download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'qrcode.svg';

        // Trigger the download
        document.body.appendChild(a);
        a.click();

        // Clean up
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    });
}

const formatStarCount = (count) => {
    if (count >= 1000) {
        const thousands = count / 1000;
        return thousands % 1 === 0
            ? `${thousands}k`
            : `${thousands.toFixed(1)}k`;
    }
    return count.toString();
};

const stars = document.getElementById('github_stars');
if (stars?.dataset.repository) {
    try {
        const response = await fetch(`https://api.github.com/repos/${stars.dataset.repository}`);
        if (response.ok) {
            const { stargazers_count } = await response.json();
            if (Number.isFinite(stargazers_count)) {
                stars.textContent = formatStarCount(stargazers_count);
            }
        }
    } catch {
        // Repo stats are optional when GitHub is blocked or unavailable.
    }
}
