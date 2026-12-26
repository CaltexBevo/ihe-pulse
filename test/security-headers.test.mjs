import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const routesManifest = JSON.parse(read('../.next/routes-manifest.json'));
const vercel = JSON.parse(read('../vercel.json'));
const isPreview = process.env.VERCEL_ENV === 'preview';
const previewScriptSources = isPreview ? ['https://vercel.live'] : [];

function headersFor(path) {
  return routesManifest.headers
    .filter(({ regex }) => new RegExp(regex).test(path))
    .flatMap(({ headers }) => headers);
}

function enforcedPolicy(path) {
  const headers = headersFor(path);
  const policies = headers.filter(({ key }) => key.toLowerCase() === 'content-security-policy');
  assert.equal(policies.length, 1, path);
  assert.ok(!headers.some(({ key }) => key.toLowerCase() === 'content-security-policy-report-only'), path);
  const directives = new Map();
  for (const directive of policies[0].value.split(';')) {
    const [name, ...values] = directive.trim().split(/\s+/);
    if (!name) continue;
    assert.ok(!directives.has(name), `Duplicate ${name} on ${path}`);
    directives.set(name, values);
  }
  assert.deepEqual(directives.get('default-src'), ["'self'"], path);
  assert.deepEqual(directives.get('base-uri'), ["'none'"], path);
  assert.deepEqual(directives.get('object-src'), ["'none'"], path);
  assert.deepEqual(directives.get('frame-ancestors'), ["'none'"], path);
  assert.deepEqual(directives.get('form-action'), ["'self'"], path);
  return directives;
}

test('Vercel applies protective response headers to all routes', () => {
  const required = {
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  };
  for (const [name, value] of Object.entries(required)) {
    const rules = vercel.headers.flatMap(({ source, headers }) => headers
      .filter(({ key }) => key.toLowerCase() === name)
      .map((header) => [source, header.value]));
    assert.deepEqual(rules, [['/(.*)', value]], name);
  }
});

test('application routes retain the enforced application policy', () => {
  for (const path of ['/', '/innovation-grants', '/feed.xml', '/api/newsletter']) {
    const policy = enforcedPolicy(path);
    assert.deepEqual(policy.get('script-src'), [
      "'self'", "'unsafe-inline'", 'https://challenges.cloudflare.com', ...previewScriptSources,
    ], path);
    assert.deepEqual(policy.get('script-src-attr'), ["'none'"], path);
    assert.deepEqual(policy.get('worker-src'), ["'self'"], path);
    assert.deepEqual(policy.get('connect-src'), [
      "'self'", 'https://challenges.cloudflare.com',
      ...(isPreview ? ['https://vercel.live', 'wss://ws-us3.pusher.com'] : []),
    ], path);
  }
});

const pdfLibrary = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const pdfScripts = [pdfLibrary + 'pdf.min.js', pdfLibrary + 'pdf.worker.min.js'];
const tools = [
  ['Does-It-Fit', ['/Does-It-Fit'], pdfScripts, 'blob:'],
  ['cor-checker', [], pdfScripts, 'blob:'],
  ['QTI-quiz-builder', [], ['https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'], "'none'"],
  ['AVCFT-Redesign', ['/AVCFT-Redesign'], [], "'none'"],
  ['Normas-AVC-Document-Navigator-4000', ['/Normas-AVC-Document-Navigator-4000'], [], "'none'"],
];

test('standalone tools retain hashed scripts and their route-level policies', () => {
  for (const [name, aliases, sources, workerSource] of tools) {
    const html = read(`../public/${name}.html`).replace(/\r\n?/g, '\n');
    const scripts = Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi), ([, body]) => body)
      .filter((body) => body.trim());
    const hashes = scripts.map((body) => `'sha256-${createHash('sha256').update(body).digest('base64')}'`);
    const attributeSource = name === 'Normas-AVC-Document-Navigator-4000' ? "'none'" : "'unsafe-inline'";
    for (const path of [`/${name}.html`, ...aliases]) {
      const policy = enforcedPolicy(path);
      assert.deepEqual(policy.get('script-src'), ["'self'", ...hashes, ...sources, ...previewScriptSources], path);
      assert.deepEqual(policy.get('script-src-attr'), [attributeSource], path);
      assert.deepEqual(policy.get('worker-src'), [workerSource], path);
      assert.deepEqual(policy.get('frame-src'), isPreview ? previewScriptSources : ["'none'"], path);
    }
  }
});
