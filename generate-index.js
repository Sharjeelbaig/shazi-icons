const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, 'icons');
const files = fs.readdirSync(iconsDir).filter(f => f.endsWith('.svg')).sort();

let jsOutput = '';
let dtsOutput = '';
let reactJsOutput = '';
let reactDtsOutput = '';

// React module header
reactJsOutput += `"use strict";\nvar React = require("react");\n\n`;
reactJsOutput += `/**\n * Create an icon component from an SVG string.\n * @param {string} name - Display name for the component\n * @param {string} svgString - Raw SVG markup\n * @returns {React.ForwardRefExoticComponent}\n */\nfunction createIcon(name, svgString) {\n  var Icon = React.forwardRef(function (props, ref) {\n    var size = props.size, className = props.className, style = props.style, title = props.title, rest = {};\n    var keys = Object.keys(props);\n    for (var i = 0; i < keys.length; i++) {\n      var k = keys[i];\n      if (k !== "size" && k !== "className" && k !== "style" && k !== "title") {\n        rest[k] = props[k];\n      }\n    }\n    var sizeStyle = size != null ? { width: size, height: size } : {};\n    var mergedStyle = Object.assign({}, sizeStyle, { display: "inline-block", lineHeight: 0 }, style);\n    var html = title ? svgString.replace(/<svg/, "<svg><title>" + title + "</title>").replace(/<svg><title>/, "<svg>\\n  <title>") + "" : svgString;\n    // Properly inject title after opening <svg...> tag\n    if (title) {\n      html = svgString.replace(/(<svg[^>]*>)/, "$1<title>" + title + "</title>");\n    }\n    return React.createElement("span", Object.assign({}, rest, {\n      ref: ref,\n      className: className,\n      style: mergedStyle,\n      dangerouslySetInnerHTML: { __html: html }\n    }));\n  });\n  Icon.displayName = name;\n  return Icon;\n}\n\n`;

reactDtsOutput += `import { ForwardRefExoticComponent, RefAttributes, CSSProperties, HTMLAttributes } from "react";\n\n`;
reactDtsOutput += `export interface IconProps extends HTMLAttributes<HTMLSpanElement> {\n  /** Icon size (sets both width and height) */\n  size?: number | string;\n  /** Accessible title for the SVG */\n  title?: string;\n  /** CSS class name */\n  className?: string;\n  /** Inline styles */\n  style?: CSSProperties;\n}\n\n`;

files.forEach(file => {
  const name = file.replace('.svg', '');
  const camelName = name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  // PascalCase for React component names
  const pascalName = camelName.charAt(0).toUpperCase() + camelName.slice(1);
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

  const reactJsdoc = [
    '/**',
    ` * ![${name}](${dataUri}|width=64&height=64)`,
    ` *`,
    ` * \`${name}\` icon — 64×64 SVG React component`,
    ` *`,
    ` * @example`,
    ` * \`\`\`jsx`,
    ` * <${pascalName} size={24} className="icon" />`,
    ` * \`\`\``,
    ' */',
  ].join('\n');

  // JS output with JSDoc
  jsOutput += `${jsdoc}\nexports.${camelName} = \`${content}\`;\n\n`;

  // DTS output with JSDoc
  dtsOutput += `${jsdoc}\nexport declare const ${camelName}: string;\n\n`;

  // React JS output — use raw string icons module to avoid duplicating SVG content
  reactJsOutput += `${reactJsdoc}\nexports.${pascalName} = createIcon("${pascalName}", require("./index").${camelName});\n\n`;

  // React DTS output
  reactDtsOutput += `${reactJsdoc}\nexport declare const ${pascalName}: ForwardRefExoticComponent<IconProps & RefAttributes<HTMLSpanElement>>;\n\n`;
});

fs.writeFileSync(path.join(__dirname, 'index.js'), jsOutput);
fs.writeFileSync(path.join(__dirname, 'index.d.ts'), dtsOutput);
fs.writeFileSync(path.join(__dirname, 'react.js'), reactJsOutput);
fs.writeFileSync(path.join(__dirname, 'react.d.ts'), reactDtsOutput);

console.log(`Successfully generated index.js, index.d.ts, react.js, and react.d.ts with ${files.length} icons`);
