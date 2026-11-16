import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import ts from 'typescript';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';

// Capture real production routes; run against a built preview, never the Vite dev server.
const base = process.env.PETWAY_CAPTURE_URL ?? 'http://127.0.0.1:4199';
const output = new URL('../public/media/case-study/', import.meta.url);
mkdirSync(output, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
await page.goto(`${base}/prototype`);
await page.getByRole('button', { name: '检查旅行条件' }).click();
await page.getByRole('button', { name: '使用米粒完整演示资料' }).click();
await page.getByRole('button', { name: '重新检查' }).click();
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.screenshot({ path: new URL('eligibility-ui.png', output).pathname.replace(/^\/(.:)/, '$1'), fullPage: true });
await page.getByRole('button', { name: '生成准备时间线' }).click();
await page.getByRole('button', { name: '进入感官预演' }).click();
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.screenshot({ path: new URL('sensory-ui.png', output).pathname.replace(/^\/(.:)/, '$1'), fullPage: true });
await page.goto(`${base}/admin?view=exceptions`);
await page.screenshot({ path: new URL('admin-ui.png', output).pathname.replace(/^\/(.:)/, '$1'), fullPage: true });

// Render the actual Task 1 component from Git, with its original unstyled structure.
const historic = execFileSync('git', ['show', 'd106c7a:src/app/App.tsx'], { encoding: 'utf8' });
const compiled = ts.transpileModule(historic, { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.ESNext } }).outputText;
const module = await import(`data:text/javascript,${encodeURIComponent(`import React from '${import.meta.resolve('react')}';\n${compiled}`)}`);
await page.setViewportSize({ width: 960, height: 360 });
await page.setContent(`<html lang="zh-CN"><head><meta charset="UTF-8"><title>Task 1 historical structure</title></head><body>${renderToStaticMarkup(React.createElement(module.default))}</body></html>`);
await page.screenshot({ path: new URL('early-structure.png', output).pathname.replace(/^\/(.:)/, '$1') });
await browser.close();
console.log('Captured eligibility, sensory, admin production UI and actual Task 1 structure.');
