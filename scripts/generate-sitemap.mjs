// Use the same local chapter data and canonical URLs as the Pages build.
import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, ['scripts/build-chapter-pages.js'], {stdio:'inherit'});
