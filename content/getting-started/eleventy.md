---
layout: docs
title: Tailwind CSS Eleventy - Flowbite
description: Learn how to install Eleventy together with Tailwind CSS and Flowbite to start building websites with a simple and flexible static site generator
group: getting-started
toc: true

previous: Hugo
previousLink: getting-started/hugo/
next: Configuration
nextLink: customize/configuration/
---

[Eleventy](https://www.11ty.dev/) is a simple and flexible static site generator built on Node.js. It lets you write templates in Markdown, Nunjucks, Liquid, and other template languages, and it turns them into fast static HTML pages without forcing a client-side framework on you.

Check out this guide to learn how to install and set up an Eleventy project together with Tailwind CSS and the UI components from Flowbite to start building websites with a stack that enhances your front-end development workflow.

## Requirements

Make sure that you have [Node.js](https://nodejs.org/en/) installed locally on your computer.

## Create an Eleventy project

Follow the next steps to learn how to create a new Eleventy project after you've installed the dependencies.

1. Run the following CLI commands to create a new project and install Eleventy:

{{< code lang="bash" >}}
mkdir flowbite-app
cd flowbite-app
npm init -y
npm install @11ty/eleventy --save-dev
{{< /code >}}

2. Create a `src/index.md` file with some content:

{{< code lang="md" file="src/index.md" icon="file" >}}
---
title: Hello World
---

# Hello World
{{< /code >}}

3. Create an `eleventy.config.js` file in the root of your project and tell Eleventy to use the `src` folder as the input directory:

{{< code lang="js" file="eleventy.config.js" icon="file" >}}
export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");

  return {
    dir: {
      input: "src",
    },
  };
}
{{< /code >}}

4. Run a local server using the following command:

{{< code lang="bash" >}}
npx @11ty/eleventy --serve
{{< /code >}}

Now you should see a basic Eleventy website running at a generated localhost server.

Congratulations! You have now successfully installed and configured Eleventy.

## Install Tailwind CSS

Tailwind CSS is a popular utility-first CSS framework that allows better control over the styling of your website and makes it easier to work together with other team members within your organization.

1. Run the following command to install Tailwind CSS:

{{< code lang="bash" >}}
npm install tailwindcss @tailwindcss/cli --save-dev
{{< /code >}}

2. Inside a new `src/assets/css/main.css` file add the following:

{{< code lang="css" file="src/assets/css/main.css" icon="file" >}}
@import "tailwindcss";
{{< /code >}}

3. Compile the CSS code for Tailwind CSS by running this command:

{{< code lang="bash" >}}
npx @tailwindcss/cli -i ./src/assets/css/main.css -o ./src/assets/css/output.css --watch
{{< /code >}}

4. Create a base layout file at `src/_includes/base.njk` and include the compiled CSS file:

{{< code lang="html" file="src/_includes/base.njk" icon="file" >}}
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{{ title }}</title>
    <link href="/assets/css/output.css" rel="stylesheet" />
  </head>
  <body>
    {{ content | safe }}
  </body>
</html>
{{< /code >}}

5. Use the layout in your `src/index.md` file and add a utility class to test out Tailwind CSS:

{{< code lang="md" file="src/index.md" icon="file" >}}
---
title: Hello World
layout: base.njk
---

<h1 class="text-3xl font-bold text-blue-600">Hello World</h1>
{{< /code >}}

By browsing to the home page, you should now see the text updated in blue.

## Install Flowbite

Now that you have a working Eleventy project configured with Tailwind CSS, you can now install Flowbite.

1. Install Flowbite as a dependency using NPM by running the following command:

{{< code lang="bash" >}}
npm install flowbite --save
{{< /code >}}

2. Import the default theme variables from Flowbite inside your main `main.css` CSS file:

{{< code lang="css" file="src/assets/css/main.css" icon="file" >}}
@import "tailwindcss";
@import "flowbite/src/themes/default";
{{< /code >}}

3. Import the Flowbite plugin file in your CSS:

{{< code lang="css" file="src/assets/css/main.css" icon="file" >}}
@plugin "flowbite/plugin";
{{< /code >}}

4. Configure the source files of Flowbite in your CSS:

{{< code lang="css" file="src/assets/css/main.css" icon="file" >}}
@source "../../../node_modules/flowbite";
{{< /code >}}

5. Copy the Flowbite JavaScript file to your output folder by updating the `eleventy.config.js` file:

{{< code lang="js" file="eleventy.config.js" icon="file" >}}
export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({
    "node_modules/flowbite/dist/flowbite.min.js": "assets/js/flowbite.min.js",
  });

  return {
    dir: {
      input: "src",
    },
  };
}
{{< /code >}}

6. Add the Flowbite JavaScript file before the closing `</body>` tag in your `src/_includes/base.njk` layout file:

{{< code lang="html" file="src/_includes/base.njk" icon="file" >}}
<script src="/assets/js/flowbite.min.js"></script>
{{< /code >}}

7. Let's now test out Flowbite by adding a dropdown component to your `src/index.md` file:

{{< code lang="html" file="src/index.md" icon="file" >}}
<button id="dropdownDefaultButton" data-dropdown-toggle="dropdown" class="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center inline-flex items-center" type="button">
  Dropdown button
  <svg class="w-2.5 h-2.5 ms-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 10 6">
    <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m1 1 4 4 4-4" />
  </svg>
</button>

<div id="dropdown" class="z-10 hidden bg-white divide-y divide-gray-100 rounded-lg shadow-sm w-44">
  <ul class="py-2 text-sm text-gray-700" aria-labelledby="dropdownDefaultButton">
    <li>
      <a href="#" class="block px-4 py-2 hover:bg-gray-100">Dashboard</a>
    </li>
    <li>
      <a href="#" class="block px-4 py-2 hover:bg-gray-100">Settings</a>
    </li>
    <li>
      <a href="#" class="block px-4 py-2 hover:bg-gray-100">Sign out</a>
    </li>
  </ul>
</div>
{{< /code >}}

After you reload the server, you should now see a working dropdown component on the home page.

## UI components

Now that you have everything installed and set up you can start using the [UI components from Flowbite](https://flowbite.com/docs/components/accordion/) to build up your website with Eleventy much faster and easier with hero sections, navigation bars, admin CRUD layouts, and more.
