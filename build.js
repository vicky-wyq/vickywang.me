// Copies templates/ into html/ for publishing. Pages are plain HTML; the only
// change made on the way is adding the shared analytics tag to every page.
const fs = require('fs-extra');
const path = require('path');

const templatesDir = path.join(__dirname, 'templates');
const outputDir = path.join(__dirname, 'html');

// Centralize analytics so every page loads exactly one PostHog client.
function withAnalytics(html) {
  const cleaned = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, script => {
    const isPostHog = /\bposthog\.init\s*\(/i.test(script)
      || /<script\b[^>]*src=["'][^"']*posthog[^"']*["']/i.test(script)
      || /<script\b[^>]*src=["']\/analytics\.js(?:\?[^"']*)?["']/i.test(script);
    return isPostHog ? '' : script;
  });
  const tag = '<script src="/analytics.js" defer></script>';
  return /<\/head>/i.test(cleaned)
    ? cleaned.replace(/<\/head>/i, `${tag}\n</head>`)
    : `${tag}\n${cleaned}`;
}

async function processFile(filePath, relativePath = '') {
  const stats = await fs.stat(filePath);
  if (stats.isDirectory()) {
    for (const file of await fs.readdir(filePath)) {
      await processFile(path.join(filePath, file), path.join(relativePath, file));
    }
  } else if (path.extname(filePath) === '.html') {
    const html = await fs.readFile(filePath, 'utf8');
    await fs.outputFile(path.join(outputDir, relativePath), withAnalytics(html));
  } else {
    // Unchanged files keep their date, so publish only uploads real changes.
    await fs.copy(filePath, path.join(outputDir, relativePath), { preserveTimestamps: true });
  }
}

async function build() {
  await fs.emptyDir(outputDir);
  await processFile(templatesDir);
  await fs.copy(path.join(__dirname, 'robots.txt'), path.join(outputDir, 'robots.txt'));
  await fs.copy(path.join(__dirname, 'sitemap.xml'), path.join(outputDir, 'sitemap.xml'));
}

build().catch(err => { console.error(err); process.exit(1); });
