// Keep the site's existing Google Analytics IDs; avoid duplicate tags.
import fs from 'node:fs';
for (const file of fs.readdirSync('.').filter(name => name.endsWith('.html'))) {
  let html=fs.readFileSync(file,'utf8');
  if (/analytics\.js|googletagmanager\.com\/gtag\/js/.test(html) || !html.includes('</head>')) continue;
  html=html.replace('</head>','<script src="/analytics.js"></script></head>');
  fs.writeFileSync(file,html);
  console.log('Added shared analytics loader to '+file);
}
