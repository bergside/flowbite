import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { bindCatalogMenu, bindDocsTechnology, selectedTechnology, selectedTemplateTechnology, catalogTechnology, rememberTechnology } from '../static/navigation/catalog.js';

function setup(t, { shared = false, preference } = {}) {
    const path = shared ? '/docs/typography/text-decoration/' : '/docs/react/components/buttons/';
    const navbar = `
        <details id="docs-library-menu" class="docs-picker" name="docs-technology">
            <summary><img src="/docs/navigation/${shared ? 'tailwind' : 'react'}.svg" alt=""><span>${shared ? 'Tailwind CSS' : 'React'}</span></summary>
            <div>
                <a href="/docs/getting-started/introduction/" data-docs-library="tailwind"${shared ? ' aria-current="true"' : ''}><img src="/docs/navigation/tailwind.svg" alt="">Tailwind CSS</a>
                <a href="/docs/react/getting-started/introduction/" data-docs-library="react"${shared ? '' : ' aria-current="true"'}><img src="/docs/navigation/react.svg" alt="">React</a>
                <a href="/docs/vue/getting-started/introduction/" data-docs-library="vue"><img src="/docs/navigation/vue.svg" alt="">Vue</a>
            </div>
        </details>`;
    const content = shared ? `
        <a data-sidebar-item href="/docs/components/buttons/?ref=intro#default-button">Buttons</a>
        <a href="/docs/getting-started/introduction/">Introduction</a>
        <a href="/docs/ai-tools/codex/">Codex</a>
        <a href="/docs/react/components/buttons/">React buttons</a>
    ` : `
        <div id="introContent"><h1>React Buttons</h1></div>
        <template id="example-technology">
            <details class="docs-picker docs-technology" name="docs-technology">
                <summary><span>React</span></summary>
                <div>
                    <a data-tech="v5" href="/docs/components/buttons/">Tailwind CSS</a>
                    <a data-tech="react" aria-current="page" href="/docs/react/components/buttons/">React</a>
                    <a data-tech="vue" href="/docs/vue/components/buttons/">Vue</a>
                </div>
            </details>
        </template>
        <h2><span id="default-button"></span>Default</h2>
        <p>Example with an introduction</p>
        <div class="code-example"><div class="docs-preview-toolbar"><div></div></div></div>
        <div class="code-example"><div class="docs-preview-toolbar"><div></div></div></div>
    `;
    const dom = new JSDOM(navbar + content, { url: 'https://flowbite.com' + path });
    const { window } = dom;
    const { document, location } = window;
    Object.assign(globalThis, { document, location, window });
    t.after(() => {
        window.close();
        delete globalThis.window;
        delete globalThis.location;
        delete globalThis.document;
    });

    if (preference) window.sessionStorage.setItem('flowbite-docs-technology', preference);
    bindDocsTechnology();
    const [first, second] = document.querySelectorAll('.docs-preview-toolbar .docs-technology');
    return { first, second, navbar: document.getElementById('docs-library-menu'), window, document, location };
}

test('the navbar links directly to the three introductions and leaves section anchors to the example picker', (t) => {
    const { navbar, first, window, document, location } = setup(t, { preference: 'v5' });
    const trigger = navbar.querySelector('summary');
    assert.equal(window.sessionStorage.getItem('flowbite-docs-technology'), 'react');
    location.hash = 'button-sizes';
    window.dispatchEvent(new window.Event('hashchange'));
    const [tailwind, react, vue] = navbar.querySelectorAll('a');
    for (const link of [tailwind, react, vue]) assert.equal(link.hash, '');
    assert.equal(trigger.textContent, 'React');
    assert.equal(first.querySelector('[data-tech="v5"]').hash, '#default-button');
    const press = key => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { bubbles: true, key }));
    trigger.focus();
    press('ArrowDown');
    assert.equal(document.activeElement, tailwind);
    press('ArrowDown');
    assert.equal(document.activeElement, react);
    press('ArrowDown');
    assert.equal(document.activeElement, vue);
    press('ArrowDown');
    assert.equal(document.activeElement, tailwind);
    press('Escape');
    assert.equal(document.activeElement, trigger);
    assert.equal(navbar.open, false);
});

test('shared guides update the logo and keep all three introduction links when restoring a saved library', (t) => {
    const { navbar, document, window } = setup(t, { shared: true, preference: 'react' });
    const trigger = navbar.querySelector('summary');
    const [buttons, introduction, codex, reactButtons] = document.querySelectorAll('body > a');
    assert.equal(trigger.textContent, 'React');
    assert.equal(buttons.getAttribute('href'), '/docs/react/components/buttons/?ref=intro#default-button');
    assert.equal(introduction.pathname, '/docs/react/getting-started/introduction/');
    assert.equal(navbar.querySelector('[aria-current="true"]').dataset.docsLibrary, 'react');
    assert.equal(trigger.querySelector('img').getAttribute('src').endsWith('/react.svg'), true);
    assert.equal(navbar.querySelector('[data-docs-library="tailwind"]').pathname, '/docs/getting-started/introduction/');
    assert.equal(codex.pathname, '/docs/ai-tools/codex/');
    window.sessionStorage.setItem('flowbite-docs-technology', 'v5');
    window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: true }));
    assert.equal(buttons.getAttribute('href'), '/docs/components/buttons/?ref=intro#default-button');
    assert.equal(introduction.pathname, '/docs/getting-started/introduction/');
    assert.equal(reactButtons.pathname, '/docs/react/components/buttons/');
    assert.equal(trigger.textContent, 'Tailwind CSS');
    assert.ok(trigger.querySelector('img').src.endsWith('/tailwind.svg'));
    assert.equal(navbar.querySelector('[aria-current="true"]').dataset.docsLibrary, 'tailwind');
});

test('technology menus keep each example’s anchor and return focus on Escape', (t) => {
    const { first, second, window, document, location } = setup(t);
    assert.equal(document.querySelector('#introContent .docs-technology'), null);
    assert.equal(document.querySelectorAll('.docs-preview-toolbar .docs-technology').length, 2);
    assert.equal(first.querySelector('summary').getAttribute('aria-label'), 'Example technology: React');
    assert.equal(first.querySelector('[data-tech="v5"]').href, 'https://flowbite.com/docs/components/buttons/#default-button');
    assert.equal(first.querySelector('[data-tech="vue"]').href, 'https://flowbite.com/docs/vue/components/buttons/#default-button');
    assert.equal(first.querySelector('details'), null);
    assert.equal(second.querySelector('[data-tech="react"]').hash, '#example-2');
    assert.equal(document.getElementById('example-2'), second.closest('.code-example'));
    location.hash = 'later';
    window.dispatchEvent(new window.Event('hashchange'));
    assert.equal(first.querySelector('a').hash, '#default-button');

    first.open = true;
    first.dispatchEvent(new window.KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }));
    assert.equal(first.open, false);
    assert.equal(document.activeElement, first.querySelector('summary'));
    second.open = true;
    document.body.dispatchEvent(new window.Event('pointerdown', { bubbles: true }));
    assert.equal(second.open, false);
});

test('arrow keys cycle through the three technologies and Escape restores focus', (t) => {
    const { first, document, window } = setup(t);
    const trigger = first.querySelector('summary');
    const press = key => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { bubbles: true, key }));
    trigger.focus();
    for (const tech of ['v5', 'react', 'vue', 'v5']) {
        press('ArrowDown');
        assert.equal(document.activeElement.dataset.tech, tech);
    }
    press('ArrowUp');
    assert.equal(document.activeElement.dataset.tech, 'vue');
    press('Escape');
    assert.equal(document.activeElement, trigger);
    assert.equal(first.open, false);
});

test('the example picker stays inside the viewport near the right edge', (t) => {
    const { first, window } = setup(t);
    window.innerWidth = 360;
    const panel = first.querySelector('div');
    panel.getBoundingClientRect = () => ({ left: 250, right: 442, width: 192 });
    first.open = true;
    first.dispatchEvent(new window.Event('toggle'));
    assert.equal(panel.style.translate, '-90px');
});

test('catalog tabs follow the docs edition, share choices and focus only visible links', (t) => {
    const { document, window } = setup(t);
    window.matchMedia = () => Object.assign(new window.EventTarget(), { matches: true });
    function catalog(name) {
        const menu = document.createElement('details');
        menu.innerHTML = `<summary>${name}</summary>
            <div class="catalog-tabs" role="tablist" hidden>
                <button role="tab" id="${name}-tw" data-technology="tailwind" aria-controls="${name}-html">Tailwind CSS</button>
                <button role="tab" id="${name}-jsx" data-technology="react" aria-controls="${name}-react">React</button>
            </div>
            <section id="${name}-html" class="catalog-group"><a href="/${name}/">Tailwind</a></section>
            <section id="${name}-react" class="catalog-group"><a href="/${name}/react/">React</a></section>`;
        document.body.append(menu);
        const unbind = bindCatalogMenu(menu);
        t.after(unbind);
        return menu;
    }
    const blocks = catalog('blocks');
    const templates = catalog('templates');
    const press = key => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { bubbles: true, key }));
    const trigger = blocks.querySelector('summary');
    trigger.focus();
    press('ArrowDown');
    assert.equal(document.activeElement.dataset.technology, 'react');
    assert.equal(blocks.querySelector('[role="tablist"]').hidden, false);
    assert.equal(blocks.querySelector('[role="tabpanel"]:not([hidden])').id, 'blocks-react');
    press('ArrowLeft');
    assert.equal(document.activeElement.dataset.technology, 'tailwind');
    assert.equal(selectedTechnology(), 'tailwind');
    assert.equal(document.activeElement.getAttribute('aria-selected'), 'true');
    press('ArrowDown');
    assert.equal(document.activeElement.pathname, '/blocks/');
    press('ArrowDown');
    assert.equal(document.activeElement.dataset.technology, 'tailwind');
    press('Escape');
    assert.equal(blocks.open, false);
    assert.equal(document.activeElement, trigger);
    templates.open = true;
    templates.dispatchEvent(new window.Event('toggle'));
    assert.equal(templates.querySelector('[aria-selected="true"]').dataset.technology, 'tailwind');
    templates.querySelector('[data-technology="react"]').click();
    assert.equal(templates.open, true);
    assert.equal(selectedTechnology(), 'react');
    assert.equal(templates.querySelector('[role="tabpanel"]:not([hidden]) a').pathname, '/templates/react/');
});

test('technology follows catalog navigation and persists on shared pages until switched', (t) => {
    setup(t, { shared: true });
    assert.equal(selectedTechnology(), undefined);
    for (const [path, expected] of [
        ['/docs/laravel/components/buttons/', 'laravel'], ['/blocks/laravel/', 'laravel'],
        ['/docs/angular/components/buttons/', 'angular'], ['/blocks/angular/', 'angular'],
        ['/docs/typography/text-decoration/', 'angular'], ['/templates/angular/landing-pages/', 'angular'],
        ['/blocks/vue/marketing/', 'vue'], ['/blog/', 'vue'],
        ['/templates/react/admin-dashboard/', 'react'], ['/docs/getting-started/vue/', 'react'],
        ['/docs/vue/getting-started/introduction/', 'vue'], ['/docs/getting-started/quickstart/', 'vue'],
        ['/docs/react/getting-started/introduction/', 'react'], ['/docs/getting-started/introduction/', 'tailwind'],
        ['/preview/tailwind-landing-pages/pricing-4/', 'tailwind'],
        ['/preview/vue-admin-dashboard/', 'vue'], ['/templates/tailwind-css/', 'tailwind'],
        ['/blocks/react/', 'react'], ['/blocks/application/tables/', 'tailwind'],
    ]) {
        rememberTechnology(catalogTechnology(path));
        assert.equal(selectedTechnology(), expected);
    }
});

test('Nuxt and Next.js templates leave the active block and component library intact', t => {
    setup(t, { shared: true });
    rememberTechnology('vue');
    for (const framework of ['nextjs', 'nuxt']) {
      for (const path of [`/templates/${framework}/`, `/preview/${framework}-admin-dashboard/`]) {
        rememberTechnology(catalogTechnology(path, true));
        assert.equal(selectedTemplateTechnology(), framework);
        assert.equal(selectedTechnology(), 'vue');
      }
    }
    rememberTechnology('react');
    assert.equal(selectedTemplateTechnology(), 'react');
});
