const nunjucks = require('nunjucks');
const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'templates');
const outputDir = path.join(__dirname, 'dist');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

nunjucks.configure(templatesDir, { autoescape: true });

const pages = ['index', 'login', 'register', 'profile', 'restaurant'];

pages.forEach(page => {
    try {
        const html = nunjucks.render(`${page}.html`);
        fs.writeFileSync(path.join(outputDir, `${page}.html`), html);
        console.log(`✓ ${page}.html`);
    } catch (err) {
        console.error(`✗ ${page}.html:`, err.message);
    }
});

console.log('Сборка завершена!');