---
layout: docs
title: Flowbite - Quickstart
description: Install Flowbite with Tailwind CSS v4 and build your first interactive dropdown. Follow the steps for npm, try the CDN or use the setup guide for your framework.
group: getting-started
toc: true
guide_steps: true

previous: Introduction
previousLink: getting-started/introduction/
next: JavaScript
nextLink: getting-started/javascript/
start_cards:
  - title: Install with npm
    icon: quickstart
    href: /docs/getting-started/quickstart/#install-using-npm
    description: Start with an empty folder and build a page with Tailwind CSS and Flowbite.
  - title: Try the CDN
    icon: templates
    href: /docs/getting-started/quickstart/#include-using-cdn
    description: Try a component in a single HTML file without installing any packages.
  - title: Choose a framework
    icon: components
    href: /docs/getting-started/quickstart/#other-frameworks
    description: Find components and setup instructions for the framework you already use.
---

## Getting started

Flowbite gives you ready-made components styled with Tailwind CSS. In this guide, you’ll build a **Resources** button that opens a dropdown menu. By the end, you’ll know how to style components with a theme and use Flowbite’s JavaScript to make them interactive.

{{< guide-cards "start" >}}

### Install using npm

You’ll need [Node.js](https://nodejs.org/) and npm. This example uses the [Tailwind CLI](https://tailwindcss.com/docs/installation/tailwind-cli) to build the stylesheet. If your app already uses Tailwind CSS v4, install Flowbite and add the theme, plugin and source to your existing stylesheet.

1. **Create a project.** Open a terminal and run these commands to create a folder for your page. If you already have a project with a `package.json` file, open that folder and skip to the next step.

   {{< code id="quickstart-project" lang="bash" >}}
mkdir flowbite-demo
cd flowbite-demo
npm init -y
{{< /code >}}

2. **Install Flowbite and Tailwind CSS.** Run the first command to add Flowbite. The second installs Tailwind CSS and its command-line tool. Skip it if your project already builds Tailwind CSS v4.

   {{< code id="quickstart-install" lang="bash" >}}
npm install flowbite@5
npm install -D tailwindcss@4 @tailwindcss/cli@4
{{< /code >}}

3. **Set up your stylesheet.** Create `input.css` next to `package.json`. The default theme supplies the colors, fonts and spacing you see in the examples. The plugin adds Flowbite’s component styles, and `@source` tells Tailwind where to find the classes Flowbite uses.

   {{< code id="quickstart-styles" lang="css" icon="file" file="input.css" >}}
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@import "tailwindcss";
@import "flowbite/src/themes/default";
@plugin "flowbite/plugin";
@source "./node_modules/flowbite";
@custom-variant dark (&:where(.dark, .dark *));
{{< /code >}}

4. **Add a dropdown.** Create `index.html` in the same folder. It loads the stylesheet you’ll build in the next step and the JavaScript that opens and closes the menu.

   {{< code id="quickstart-page" lang="html" icon="file" file="index.html" >}}
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My first Flowbite page</title>
  <link rel="stylesheet" href="./output.css">
  <script defer src="./node_modules/flowbite/dist/flowbite.min.js"></script>
</head>
<body class="bg-neutral-primary p-8">
  <button id="resources-button" type="button" data-dropdown-toggle="resources" aria-controls="resources"
    class="inline-flex items-center gap-2 rounded-base bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-strong">
    Resources
    <svg class="h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </button>

  <div id="resources" class="z-10 hidden w-44 rounded-base border border-default-medium bg-neutral-primary-medium p-2 text-sm text-body shadow-lg">
    <a class="block rounded p-2 hover:bg-neutral-tertiary-medium hover:text-heading"
      href="https://flowbite.com/docs/components/buttons/">Buttons</a>
    <a class="block rounded p-2 hover:bg-neutral-tertiary-medium hover:text-heading"
      href="https://flowbite.com/docs/components/dropdowns/">Dropdowns</a>
  </div>
</body>
</html>
{{< /code >}}

5. **Build the CSS.** Run this command from your project folder. Tailwind writes the styles to `output.css` and watches your files for changes. Leave the terminal running while you edit the page.

   {{< code id="quickstart-build" lang="bash" >}}
npx @tailwindcss/cli -i ./input.css -o ./output.css --watch
{{< /code >}}

6. **Open `index.html` in your browser.** Click **Resources** to see the two links, then click outside the menu to close it. Try changing the button label or adding a link and refresh the page to see your changes.

If the button looks unstyled, check that `output.css` is next to `index.html`. If the menu stays closed, check the script path and make sure `data-dropdown-toggle` matches the menu’s `id`. When your stylesheet is inside a folder such as `src`, use `@source "../node_modules/flowbite"` to point back to the project root.

### Try the CDN {#include-using-cdn}

To try Flowbite without installing any packages, save this example as `index.html` and open it in your browser. The page loads the stylesheet and JavaScript from jsDelivr. Click **Resources** to try the dropdown.

{{< code id="quickstart-cdn" lang="html" icon="file" file="index.html" >}}
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Try Flowbite</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flowbite@{{< current_version >}}/dist/flowbite.min.css">
  <script defer src="https://cdn.jsdelivr.net/npm/flowbite@{{< current_version >}}/dist/flowbite.min.js"></script>
</head>
<body class="bg-white p-8">
  <button id="resources-button" type="button" data-dropdown-toggle="resources" aria-controls="resources"
    class="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800">
    Resources <span aria-hidden="true">▾</span>
  </button>
  <div id="resources" class="z-10 hidden w-44 rounded-lg border border-gray-200 bg-white p-2 text-sm text-gray-900 shadow-lg">
    <a class="block rounded p-2 hover:bg-gray-100" href="https://flowbite.com/docs/components/buttons/">Buttons</a>
    <a class="block rounded p-2 hover:bg-gray-100" href="https://flowbite.com/docs/components/dropdowns/">Dropdowns</a>
  </div>
</body>
</html>
{{< /code >}}

The CDN serves a prebuilt stylesheet. Use the npm setup when you want Tailwind to generate styles for your own classes or use a custom theme.

## Other frameworks

Flowbite components are also available for **React**, **Vue**, **Svelte**, **Angular** and **Laravel Blade**. Choose a library to try the dropdown in your framework, copy the component and explore matching blocks and page templates.

{{< guide-cards "libraries" >}}

### Integration guides

Already working in an app? Choose your framework or build tool to see which files to edit, where to import the stylesheet and how to load interactive components.

{{< guide-cards "integrations" >}}

If you maintain a Windi CSS project, add `require('flowbite/plugin-windicss')` to the `plugins` array in `windi.config.js`.

## AI tools

You can use the [Flowbite MCP server](/docs/getting-started/mcp/) to give your coding agent access to Flowbite examples as you work. Choose your tool below, follow its connection steps and sign in with your Flowbite account.

{{< guide-cards "ai-tools" >}}

### Try a prompt

Open the project you just created in your editor. Ask your agent to put the dropdown to work in a navigation bar.

{{< prompt >}}
Use Flowbite to turn my Resources dropdown into a responsive navigation bar. Keep the two links and the current theme. On small screens, put the links behind a menu button. Check that the menu opens and closes with the keyboard.
{{< /prompt >}}

## Customize your theme

Try changing `flowbite/src/themes/default` to `flowbite/src/themes/minimal` in `input.css`. Refresh the page to see how the button and menu change while the HTML stays the same. Add `class="dark"` to the `<html>` element to try [dark mode](/docs/customize/dark-mode/).

You can also choose your own colors, font and border radius with the [Tailwind Theme Generator](/tools/tailwind-theme-generator/). Save the downloaded `theme.css` beside `input.css`, replace the default theme import with `@import "./theme.css"` and use the font import from the download. Change `text-white` on the button to `text-on-brand` so the label stays readable with your chosen color.

## JavaScript

### Data attributes

The dropdown works because `data-dropdown-toggle="resources"` on the button points to `id="resources"` on the menu. If you add a second dropdown, give it a different ID and update its button to match.

### Bundled JavaScript

The example uses a local script for a plain HTML page. If you use a bundler such as Vite, remove that script tag and import Flowbite once in your JavaScript entry file.

{{< code id="quickstart-bundle" lang="javascript" icon="file" file="app.js" >}}
import 'flowbite';
{{< /code >}}

### Init functions

If your app adds components after the page loads, run `initFlowbite()` once the new elements are on the page. For example, in Vue you can call it when the component mounts.

{{< code id="quickstart-init" lang="html" icon="file" file="App.vue" >}}
<script setup>
import { onMounted } from 'vue'
import { initFlowbite } from 'flowbite'

onMounted(() => initFlowbite())
</script>
{{< /code >}}

### ESM and CJS

To control the menu from your own JavaScript, remove `data-dropdown-toggle` from the button so Flowbite only sets it up once. In your bundled app, replace `import 'flowbite'` with this example. The `placement` option aligns the menu with the start of the button.

{{< code id="quickstart-dropdown" lang="javascript" icon="file" file="app.js" >}}
import { Dropdown } from 'flowbite';

const menu = document.getElementById('resources');
const button = document.getElementById('resources-button');
const dropdown = new Dropdown(menu, button, { placement: 'bottom-start' });
{{< /code >}}

For CommonJS, use `const { Dropdown } = require('flowbite')` in place of the import. You can now call `dropdown.show()` or `dropdown.hide()` whenever you need to open or close the menu. The [JavaScript guide](/docs/getting-started/javascript/) covers more options and callbacks.

### TypeScript

Flowbite includes types for component instances and their options. The [TypeScript guide](/docs/getting-started/typescript/) shows how to use them in your project.

## Tailwind CSS v3 to v4

If you already use Tailwind CSS v3, start on a separate branch so you can compare the same pages before and after the upgrade. The [Tailwind CSS upgrade guide](https://tailwindcss.com/docs/upgrade-guide) covers the changes to utilities and browser support.

1. **Upgrade Tailwind CSS.** With Node.js 20 or newer, run the upgrade tool in your project folder. Review the changes to your dependencies, stylesheets and templates, then install Flowbite.

   {{< code id="quickstart-upgrade" lang="bash" >}}
npx @tailwindcss/upgrade@4
npm install flowbite@5
{{< /code >}}

2. **Check your build tool.** If you use PostCSS, the Tailwind plugin now lives in `@tailwindcss/postcss`. Make sure the package is installed and update the Tailwind entry in your existing configuration. Keep any other plugins your project needs.

   {{< code id="quickstart-postcss" lang="javascript" icon="file" file="postcss.config.mjs" >}}
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
{{< /code >}}

3. **Check your theme and components.** Open your main stylesheet and compare it with `input.css` in the [npm setup](#install-using-npm). Add any missing Flowbite imports, plugin and source paths. If you still use a JavaScript configuration file, point `@config` to it. Rebuild the CSS and try opening a dropdown in your app.

## Next steps

- Browse the [component library](/docs/getting-started/introduction/#components) or start with a complete [navigation bar](/docs/components/navbar/).
- Explore the [Figma design system](/figma/) to plan your next page.
- Find the source code and report issues on [GitHub](https://github.com/bergside/flowbite).
