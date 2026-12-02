import fs from 'fs';
const s = fs.readFileSync('web/main.js', 'utf8');
const i = s.indexOf('const drawActors');
console.log(s.slice(i - 200, i + 2600));
