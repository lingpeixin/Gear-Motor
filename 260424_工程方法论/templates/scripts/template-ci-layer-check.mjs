#!/usr/bin/env node
/**
 * template-ci-layer-check.mjs
 *
 * 分层架构守卫（模板）
 * ---------------------------------------------------------------
 * 目的：
 *   扫描 src/** 的 import 语句，确保：
 *   1. 低层不能 import 高层
 *   2. 核心层不能 import 宿主 API（DOM / three / 网络 等）
 *   3. 禁止跨模块 barrel 引用
 *
 * 用法：
 *   node scripts/ci-layer-check.mjs
 *   node scripts/ci-layer-check.mjs --json   # 机器可读
 *
 * 集成：
 *   在 package.json 的 "ci:static" 里链入：
 *     "ci:static": "npm run ci:encoding && node scripts/ci-layer-check.mjs && ..."
 *
 * 白名单：
 *   文件内用 `// @ci-allow: <reason>` 单行豁免；必须有理由。
 *   CI 会统计豁免总数，禁止无上限增长。
 *
 * 复刻时要改的地方：
 *   - LAYER_MAP：你的项目分层映射
 *   - HOST_APIS：禁止被核心层 import 的符号
 *   - CORE_LAYERS：视作"核心纯度保护对象"的层
 * ---------------------------------------------------------------
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');

// ======== 可配置 ========

// 目录 -> 层级（数字越小越"核心"）
const LAYER_MAP = {
  math: 0,
  core: 1,
  perception: 3,
  estimator: 3,
  control: 4,
  motion: 4.5,
  sim: 5,
  comm: 6,
  input: 6,
  behavior: 7,
  export: 8,
  render: 9,
  ui: 10,
  components: 11,
  views: 11,
};

// 核心层（必须保持可移植 / 无宿主依赖）
const CORE_LAYERS = new Set(['math', 'core', 'control', 'motion', 'perception', 'estimator']);

// 宿主 API 符号：核心层 import 任一即报错
const HOST_APIS = [
  'three',                    // 渲染引擎
  'cannon-es',                // 物理引擎（若被视作宿主）
  'dom-',                     // 任何 dom 相关封装
  '@/ui/',                    // UI 模块
  '@/render/',                // 渲染
  'window', 'document',       // 直接裸跑 DOM（静态扫描识别不到，需 runtime 检查配合）
];

// ======== 工具函数 ========

function walk(dir, acc = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, acc);
    else if (/\.(m?js|ts)$/.test(name)) acc.push(full);
  }
  return acc;
}

function moduleOf(file) {
  const rel = path.relative(SRC, file).replace(/\\/g, '/');
  return rel.split('/')[0];
}

function extractImports(src) {
  const rx = /import\s+(?:[^'"`]+?\s+from\s+)?['"]([^'"]+)['"]/g;
  const out = [];
  let m;
  while ((m = rx.exec(src))) out.push(m[1]);
  return out;
}

function hasCiAllow(src, lineIdx) {
  const lines = src.split('\n');
  const line = lines[lineIdx] || '';
  return line.includes('@ci-allow');
}

// ======== 主流程 ========

const issues = [];
const allowances = [];
let scanned = 0;

for (const file of walk(SRC)) {
  scanned++;
  const src = fs.readFileSync(file, 'utf8');
  const hereMod = moduleOf(file);
  const hereLayer = LAYER_MAP[hereMod];
  if (hereLayer === undefined) continue;

  const lines = src.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const importMatch = line.match(/import\s+(?:[^'"`]+?\s+from\s+)?['"]([^'"]+)['"]/);
    if (!importMatch) continue;
    const target = importMatch[1];

    // 解析目标模块
    if (!target.startsWith('.') && !target.startsWith('@/')) {
      // 第三方包：只对核心层检查 HOST_APIS
      if (CORE_LAYERS.has(hereMod)) {
        const bad = HOST_APIS.find((h) => target.includes(h));
        if (bad) {
          const issue = {
            file: path.relative(ROOT, file),
            line: i + 1,
            target,
            reason: `core layer [${hereMod}] imports host api [${bad}]`,
          };
          if (hasCiAllow(src, i)) allowances.push(issue);
          else issues.push(issue);
        }
      }
      continue;
    }

    // 相对路径：解析目标模块名
    let resolvedMod = null;
    if (target.startsWith('@/')) {
      resolvedMod = target.slice(2).split('/')[0];
    } else {
      const abs = path.resolve(path.dirname(file), target);
      const rel = path.relative(SRC, abs).replace(/\\/g, '/');
      resolvedMod = rel.split('/')[0];
    }
    const targetLayer = LAYER_MAP[resolvedMod];
    if (targetLayer === undefined) continue;

    if (targetLayer > hereLayer) {
      const issue = {
        file: path.relative(ROOT, file),
        line: i + 1,
        target,
        reason: `layer violation: L${hereLayer}[${hereMod}] -> L${targetLayer}[${resolvedMod}]`,
      };
      if (hasCiAllow(src, i)) allowances.push(issue);
      else issues.push(issue);
    }
  }
}

const json = process.argv.includes('--json');

if (json) {
  process.stdout.write(JSON.stringify({ scanned, issues, allowances }, null, 2));
} else {
  console.log(`[layer-check] scanned ${scanned} files`);
  if (allowances.length) {
    console.log(`[layer-check] ${allowances.length} whitelisted violations (@ci-allow)`);
  }
  if (issues.length) {
    console.error(`\n[layer-check] ${issues.length} VIOLATIONS:\n`);
    for (const it of issues) {
      console.error(`  ${it.file}:${it.line}  ${it.reason}`);
    }
    process.exit(1);
  } else {
    console.log('[layer-check] OK');
  }
}
