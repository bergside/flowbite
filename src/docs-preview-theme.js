export const themes = ['modern', 'minimal', 'enterprise', 'playful', 'mono'];

const defaultLogo = '/docs/images/logo.svg';

function logoPath(theme) {
    return theme !== 'modern' && themes.includes(theme)
        ? `/docs/images/logo-${theme}.svg`
        : defaultLogo;
}

export function applyPreviewTheme(preview, theme) {
    const name = themes.includes(theme) ? theme : 'modern';
    preview.documentElement.setAttribute('data-theme', name);
    const src = logoPath(name);
    preview.querySelectorAll('img[data-flowbite-logo]').forEach((logo) => {
        if (logo.getAttribute('src') !== src) logo.setAttribute('src', src);
    });
}

// The JSX examples use hosted sample media so they work in another app.
// Keep the local logo convention for existing HTML examples.
export function withThemeLogo(text, theme, language) {
    return text.replace(
        /(^|["'])(https:\/\/(?:www\.)?flowbite\.com)?\/docs\/images\/logo\.svg(?=["']|$)/g,
        (_, quote, origin) =>
            quote + ((language === 'jsx' || language === 'vue' || language === 'svelte' || language === 'typescript') && origin ? origin : '') + logoPath(theme)
    );
}
