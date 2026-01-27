// Create main.js wrapper that works in production
const fs = require('fs');
const path = require('path');

const wrapperContent = `// Wrapper - correctly resolve path in production
const path = require('path');
const mainPath = path.join(__dirname, 'src', 'main');
require(mainPath);
`;

fs.writeFileSync(path.join(__dirname, '..', 'dist', 'main.js'), wrapperContent);
console.log('✅ Created dist/main.js wrapper');
