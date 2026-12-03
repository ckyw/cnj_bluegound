import { renderPage } from "../src/views.js";
import { escape } from "../src/ui.js";

export function renderDocument(template, options = {}) {
  const { markup, title } = renderPage(options);
  return template
    .replace("<!-- PIPE:APP -->", markup)
    .replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(
      'content="The Pipe Hotel — Your Seoul, Your Way"',
      `content="${escape(title)}"`,
    )
    .replace(
      'data-page="auto"',
      options.status === 404 ? 'data-page="404"' : 'data-page="auto"',
    );
}
