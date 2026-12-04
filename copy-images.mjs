import { cpSync, existsSync, mkdirSync } from 'node:fs';

if (existsSync('imagens')) {
  mkdirSync('dist/imagens', { recursive: true });
  cpSync('imagens', 'dist/imagens', { recursive: true });
}
