const ejs = require('ejs');
const fs = require('fs-extra');
const path = require('path');
const ejsLiterals = require('./ejs_literals');

const templatesDir = path.join(__dirname, 'templates');
const outputDir = path.join(__dirname, 'html');
const partialsDirs = ['shared', 'shared2026']; // Directories containing EJS partials

console.log(ejsLiterals)
// Data to be passed to templates
const templateData = {
  // Example: 'path/to/template.ejs': { variableName: 'value' }
  templatePath: path.join(__dirname, 'templates'),
  websitePath: '',
  ejsLiterals,
};

// Function to clear the html directory
async function clearOutputDir() {
  await fs.emptyDir(outputDir);
}

// Centralize analytics so new and legacy pages load exactly one PostHog client.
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

// Function to process each file/directory
async function processFile(filePath, relativePath = '') {
  const stats = await fs.stat(filePath);

  if (stats.isDirectory()) {
    const files = await fs.readdir(filePath);
    for (const file of files) {
      await processFile(path.join(filePath, file), path.join(relativePath, file));
    }
  } else if (path.extname(filePath) === '.ejs') {
    // Skip files in the partials directory
    if (relativePath.split(path.sep).some(part => partialsDirs.includes(part))) {
      return;
    }
// Existing line
    const ejsData = templateData[relativePath] || {}; 

    // Merge general templateData with specific template data
    const finalData = { ...templateData, ...ejsData };

    // Now use finalData instead of ejsData for rendering
    const data = await ejs.renderFile(filePath, finalData); 
    const outputPath = path.join(outputDir, relativePath.replace('.ejs', '.html'));
    await fs.outputFile(outputPath, withAnalytics(data));
  } else if (path.extname(filePath) === '.html') {
    const html = await fs.readFile(filePath, 'utf8');
    await fs.outputFile(path.join(outputDir, relativePath), withAnalytics(html));
  } else {
    const outputPath = path.join(outputDir, relativePath);
    await fs.copy(filePath, outputPath, { preserveTimestamps: true }); // unchanged files keep their date, so publish only uploads real changes
  }
}

// Main function to run the build process
async function buildTemplates() {
  await clearOutputDir();
  await processFile(templatesDir);
  // Reuse current Workroom foundations only inside the legacy design-system chrome.
  // CSS scope prevents navigation, button, and reset rules from changing its demos.
  const workroomStyles = await fs.readFile(path.join(templatesDir, 'workroom/style.css'), 'utf8');
  const scopedChrome = `@scope (.workroom-chrome) {
${workroomStyles.replace(/:root/g, ':scope')}
 :scope { font-family: var(--sans); color: var(--text); background: var(--bg); -webkit-font-smoothing: antialiased; }
/* The legacy library also has a tiny floating .nav widget. Reset its geometry. */
:scope .nav {
  position: static;
  inset: auto;
  width: 100%;
  height: auto;
  min-height: 0;
  margin: 0;
  padding: 0;
  transform: none;
}
:scope .nav-brand { flex-shrink: 0; white-space: nowrap; }
:scope a:hover { color: var(--accent-hover) !important; }
:scope .hero { padding-bottom: var(--section-space); }
:scope .hero .media-panel { width: 100%; margin: 0; }
:scope .hero .media-panel img { display: block; width: 100%; height: auto; }
}`;
  await fs.outputFile(path.join(outputDir, 'design_system/workroom-chrome.css'), scopedChrome);
  await fs.copy(
    path.join(__dirname, 'robots.txt'),
    path.join(outputDir, 'robots.txt')
  );
  await fs.copy(
    path.join(__dirname, 'sitemap.xml'),
    path.join(outputDir, 'sitemap.xml')
  );
}

// Run the build process
buildTemplates().catch(err => console.error(err));

