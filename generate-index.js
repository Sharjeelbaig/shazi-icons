const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, 'icons');
const files = fs.readdirSync(iconsDir).filter(f => f.endsWith('.svg')).sort();

let jsOutput = '';
let dtsOutput = '';

files.forEach(file => {
  const name = file.replace('.svg', '');
  const camelName = name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  const content = fs.readFileSync(path.join(iconsDir, file), 'utf8').trim();

  // Create base64 data URI for VS Code intellisense preview
  const base64 = Buffer.from(content).toString('base64');
  const dataUri = `data:image/svg+xml;base64,${base64}`;

  const jsdoc = [
    '/**',
    ` * ![${name}](${dataUri}|width=64&height=64)`,
    ` *`,
    ` * \`${name}\` icon — 64×64 SVG`,
    ` *`,
    ` * @example`,
    ` * \`\`\`html`,
    ` * <div innerHTML={${camelName}} />`,
    ` * \`\`\``,
    ' */',
  ].join('\n');

  // JS output with JSDoc
  jsOutput += `${jsdoc}\nexports.${camelName} = \`${content}\`;\n\n`;

  // DTS output with JSDoc
  dtsOutput += `${jsdoc}\nexport declare const ${camelName}: string;\n\n`;
});

fs.writeFileSync(path.join(__dirname, 'index.js'), jsOutput);
fs.writeFileSync(path.join(__dirname, 'index.d.ts'), dtsOutput);

console.log(`Successfully generated index.js and index.d.ts with ${files.length} icons`);
