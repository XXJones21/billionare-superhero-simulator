import { cpSync } from 'node:fs';
cpSync('docs', 'dist/docs', { recursive: true });
cpSync('plans', 'dist/plans', { recursive: true });
