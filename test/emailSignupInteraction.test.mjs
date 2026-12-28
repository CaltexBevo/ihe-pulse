import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import { handleNewsletterPost, handleNewsletterReadiness } from '../lib/newsletterSecurity.ts';
import * as client from '../lib/newsletterClient.ts';
import * as review from '../lib/emailSignupReview.ts';
import * as shared from '../lib/innovation-grants-shared.ts';
import * as directory from '../lib/innovation-grants-directory.ts';

const require = createRequire(import.meta.url);
const compiled = ts.transpileModule(readFileSync(new URL('../components/EmailSignup.tsx', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

// Execute the actual component's event handlers without a browser or provider.
// This models hook state, not DOM validity/label activation; those need browser QA.
async function mount({ readiness = false, hostname = 'www.innovatinghighered.com', holdPost = false, success = false, placement = 'homepage', schema, useServer = false, memberExists = false } = {}) {
  const slots = [];
  let index = 0;
  let effects = [];
  let tree;
  let posts = 0;
  let consumed = 0;
  const payloads = [];
  const analytics = [];
  const providers = [];
  const serverOrigin = 'http://localhost:3000';
  const serverEnvironment = {
    NODE_ENV: 'test', TURNSTILE_SECRET_KEY: 'mock-turnstile', MAILCHIMP_API_KEY: 'mock-mailchimp',
    MAILCHIMP_AUDIENCE_ID: 'mock123', MAILCHIMP_SERVER_PREFIX: 'us16', MAILCHIMP_PREFERENCES_SCHEMA: schema,
  };
  const mockProvider = async (url, init) => {
    providers.push({ url, body: init.body });
    if (url.includes('siteverify')) {
      return Response.json({ success: true, hostname: 'localhost', action: 'newsletter_signup' });
    }
    return memberExists ? Response.json({ title: 'Member Exists' }, { status: 400 }) : Response.json({ id: 'fixture' });
  };
  let releasePost;
  const hooks = {
    useState(initial) {
      const slot = index++;
      if (!(slot in slots)) slots[slot] = initial;
      return [slots[slot], (value) => { slots[slot] = typeof value === 'function' ? value(slots[slot]) : value; }];
    },
    useRef(initial) {
      const slot = index++;
      if (!(slot in slots)) slots[slot] = { current: initial };
      return slots[slot];
    },
    useId() { return 'signup-test'; },
    useEffect(effect, dependencies) {
      const slot = index++;
      const previous = slots[slot];
      if (!previous || dependencies.some((value, i) => value !== previous[i])) effects.push(effect);
      slots[slot] = dependencies;
    },
  };
  const modules = {
    react: hooks,
    'react-dom': { createPortal: (node) => node },
    '@/lib/emailSignupReview': review,
    'react/jsx-runtime': require('react/jsx-runtime'),
    'next/link': { default: 'a' },
    'lucide-react': Object.fromEntries(['ArrowLeft', 'ArrowRight', 'Check', 'ChevronDown', 'HandCoins', 'Mail', 'X'].map((name) => [name, 'svg'])),
    '@/lib/innovation-grants-directory': directory,
    '@/lib/innovation-grants-shared': shared,
    '@/lib/newsletterClient': {
      ...client,
      readPulseSignupReadiness: () => client.readPulseSignupReadiness(async () => {
        if (readiness === 'unavailable') throw new Error('offline');
        if (useServer) return handleNewsletterReadiness(new Request(serverOrigin + '/api/newsletter'), serverEnvironment);
        return Response.json({ pulseReady: readiness });
      }),
      consumeChallengeToken(token) { consumed++; return client.consumeChallengeToken(token); },
      postNewsletter: async (payload) => {
        payloads.push(payload);
        posts++;
        if (useServer) return client.postNewsletter(payload, async (url, init) => handleNewsletterPost(
          new Request(serverOrigin + url, { ...init, headers: { ...init.headers, Origin: serverOrigin } }),
          { env: serverEnvironment, fetch: mockProvider },
        ));
        if (holdPost) await new Promise((resolve) => { releasePost = resolve; });
        return { response: { ok: success }, data: success ? { success: true } : { error: 'Offline provider fixture' } };
      },
    },
    './EngagementAnalytics': { trackEvent: (...args) => analytics.push(args) },
    './TurnstileChallenge': { default: 'challenge-fixture' },
    './EmailSignup.module.css': { default: new Proxy({}, { get: (_target, key) => String(key) }) },
  };
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, require: (name) => { assert.ok(name in modules, name); return modules[name]; },
    document: { body: { style: {} } },
    window: { location: { hostname, hash: '' } }, process: { env: { NODE_ENV: 'production' } },
  });
  function render() {
    index = 0;
    effects = [];
    tree = exports.default({ id: 'email-signup', variant: placement === 'grant-portal' ? 'portal' : 'compact', placement });
    for (const effect of effects) effect();
    return tree;
  }
  function all(node = tree) {
    if (!node || typeof node !== 'object') return [];
    if (node.type?.name === 'EmailChoices') return all(node.type(node.props));
    return [node, ...[node.props?.children].flat(Infinity).filter((child) => child != null).flatMap((child) => all(child))];
  }
  const find = (predicate) => {
    const node = all().find(predicate);
    assert.ok(node, 'Expected rendered control');
    return node;
  };
  function change(name, value) {
    find((node) => node.type === 'input' && node.props.name === name).props.onChange({ target: { value } });
    render();
  }
  function choice(position, checked) {
    const node = all().filter((item) => item.type === 'input' && item.props.type === 'checkbox')[position];
    assert.ok(!node.props.disabled);
    node.props.onChange({ target: { checked } });
    render();
  }
  async function submit() {
    const promise = find((node) => node.type === 'form').props.onSubmit({ preventDefault() {} });
    render();
    if (!holdPost || posts === 0) { await promise; render(); }
    return promise;
  }
  render();
  await new Promise((resolve) => setImmediate(resolve));
  render();
  return { all, find, render, change, choice, submit, analytics, payloads, providers,
    click(label) { find((node) => node.type === 'button' && [node.props.children].flat().includes(label)).props.onClick(); render(); },
    open() { find((node) => node.type === 'button' && node.props['data-analytics-action'] === 'newsletter_open').props.onClick({ currentTarget: { focus() {} } }); render(); },
    identity() { change('firstName', 'Test'); change('lastName', 'Reader'); change('email', 'reader@example.invalid'); },
    token() {
      find((node) => node.type === 'challenge-fixture').props.onTokenChange('offline-token'); render();
    },
    counts: () => ({ posts, consumed }), release: () => releasePost?.(),
  };
}


for (const readiness of [false, 'unavailable', true]) {
  test(`grant draft remains interactive but cannot enroll with readiness ${readiness}`, async () => {
    const view = await mount({ readiness });
    view.choice(1, true); view.open();
    assert.equal(view.all().some((node) => node.type === 'form' || node.props?.name === 'email'), false);
    const fields = view.all().filter((node) => node.type?.name === 'Checklist');
    assert.equal(fields.length, 4);
    fields[0].props.onChange(['faculty-researcher']); view.render();
    assert.deepEqual(view.find((node) => node.type?.name === 'Checklist' && node.props.field.key === 'roles').props.value, ['faculty-researcher']);
    const final = view.find((node) => node.type === 'button' && node.props.children === 'Start my weekly matches');
    assert.equal(final.props.disabled, true);
    assert.equal(final.props.onClick, undefined);
    assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
    assert.deepEqual(view.analytics, []);
    view.find((node) => node.type === 'button' && node.props.children === 'Back').props.onClick(); view.render();
    assert.equal(view.all().some((node) => node.props?.name === 'firstName'), false);
    view.click('Preview grant criteria');
    assert.deepEqual(view.find((node) => node.type?.name === 'Checklist' && node.props.field.key === 'roles').props.value, ['faculty-researcher']);
  });
}
for (const readiness of [false, 'unavailable']) {
  test(`Pulse fails closed with readiness ${readiness}`, async () => {
    const view = await mount({ readiness });
    view.choice(0, true); view.open(); view.identity();
    assert.equal(view.find((node) => node.props.type === 'submit').props.disabled, true);
    await view.submit();
    assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
    assert.equal(view.all().some((node) => node.type === 'challenge-fixture'), false);
  });
}

test('ready requires challenge; loopback never sends or claims success', async () => {
  const view = await mount({ readiness: true, hostname: '127.0.0.1' });
  view.choice(0, true); view.open(); view.identity();
  await view.submit(); assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
  view.token(); await view.submit();
  assert.match(view.find((node) => node.props?.role === 'alert').props.children, /local preview/);
  assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
});

test('Pulse single submission uses supported schema, locks controls and consumes challenge once', async () => {
  const view = await mount({ readiness: true, holdPost: true });
  view.choice(0, true); view.open(); view.identity(); view.token();
  const handler = view.find((node) => node.type === 'form').props.onSubmit;
  const pending = handler({ preventDefault() {} });
  await handler({ preventDefault() {} }); // Same render duplicate is also blocked by the ref latch.
  view.render();
  assert.deepEqual(view.counts(), { posts: 1, consumed: 1 });
  assert.equal(view.all().filter((node) => node.type === 'input' && node.props.name !== '_gotcha').every((node) => node.props.disabled), true);
  assert.equal(view.find((node) => node.props.type === 'submit').props.disabled, true);
  assert.deepEqual(JSON.parse(JSON.stringify(view.payloads[0])), {
    email: 'reader@example.invalid', firstName: 'Test', lastName: 'Reader', _gotcha: '', turnstileToken: 'offline-token',
  });
  view.release(); await pending; view.render();
  assert.equal(view.find((node) => node.props.name === 'email').props.disabled, false);
  assert.equal(view.find((node) => node.type === 'challenge-fixture').props.resetSignal, 1);
  await view.submit(); assert.deepEqual(view.counts(), { posts: 1, consumed: 1 });
});

test('honeypot prevents enrollment; preferences use secure production route', async () => {
  const view = await mount({ readiness: true });
  assert.equal(view.find((node) => node.props.href === '/email-preferences').props.href, '/email-preferences');
  view.choice(0, true); view.open(); view.identity(); view.token(); view.change('_gotcha', 'bot');
  await view.submit(); assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
});

test('only confirmed API success reaches confirmation and clears identity', async () => {
  const view = await mount({ readiness: true, success: true });
  view.choice(0, true); view.open(); view.identity(); view.token(); await view.submit();
  assert.equal(view.all().some((node) => node.type === 'form'), false);
  assert.ok(view.find((node) => node.type === 'p' && /If this is a new subscription/.test(node.props.children)));
  view.click('Done'); view.open();
  assert.equal(view.find((node) => node.props?.name === 'email').props.value, '');
  assert.deepEqual(view.counts(), { posts: 1, consumed: 1 });
});

for (const placement of ['homepage', 'grant-portal']) {
  for (const schema of [undefined, 'v1']) {
    for (const combined of [false, true]) {
      test(`${placement} ${combined ? 'combined' : 'Pulse only'} confirms a Pulse-only request with ${schema ?? 'legacy'} schema`, async () => {
        const existing = schema === 'v1';
        const view = await mount({ placement, schema, useServer: true, memberExists: existing });
        view.choice(0, true);
        if (combined) view.choice(1, true);
        view.open();
        if (combined) {
          assert.match(view.find((node) => node.props?.id === 'signup-test-dialog-description').props.children, /Grant Matches signup is unavailable/);
          const action = view.find((node) => node.props?.children === 'Continue with Innovation Pulse only');
          assert.equal(action.props.type, 'button');
          assert.equal(action.props.disabled, false);
          assert.equal(view.all().some((node) => node.props?.name === 'email' || node.type === 'challenge-fixture'), false);
          await view.submit(); // An implicit submit cannot accept the fallback.
          assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
          view.click('Continue with Innovation Pulse only');
          assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
          const checks = view.all().filter((node) => node.props?.type === 'checkbox');
          assert.deepEqual(checks.map((node) => node.props.checked), [true, false, true, false]);
        }
        view.identity(); view.token(); await view.submit();
        assert.deepEqual(view.counts(), { posts: 1, consumed: 1 });
        assert.deepEqual(JSON.parse(JSON.stringify(view.payloads[0])), {
          email: 'reader@example.invalid', firstName: 'Test', lastName: 'Reader',
          _gotcha: '', turnstileToken: 'offline-token',
        });
        assert.equal(view.providers.length, 2);
        assert.match(view.providers[0].url, /siteverify$/);
        const providerBody = JSON.parse(view.providers[1].body);
        assert.deepEqual(providerBody.tags, ['Innovation Pulse', 'Website Signup']);
        assert.equal(providerBody.status, 'pending');
        if (schema === 'v1') {
          const { IHESTART, ...mergeFields } = providerBody.merge_fields;
          assert.ok(Number.isFinite(Date.parse(IHESTART)));
          assert.deepEqual(mergeFields, { FNAME: 'Test', LNAME: 'Reader', IHEPULSE: 'YES', IHEGRANTS: 'NO', IHEAUD: '', IHELOC: '', IHEAREA: '', IHEMIN: '' });
        } else {
          assert.deepEqual(providerBody.merge_fields, { FNAME: 'Test', LNAME: 'Reader' });
        }
        assert.ok(view.find((node) => node.type === 'p' && /If this is a new subscription/.test(node.props.children)));
        assert.deepEqual(view.analytics.map(([name]) => name), ['newsletter_signup_attempt', 'newsletter_signup_success']);
      });
    }
  }

  test(`${placement} combined signup describes unavailable service and never submits`, async () => {
    const view = await mount({ placement, readiness: false });
    view.choice(0, true); view.choice(1, true); view.open();
    assert.equal(view.find((node) => node.props?.children === 'Continue with Innovation Pulse only').props.disabled, true);
    assert.ok(view.find((node) => node.props?.children === 'Innovation Pulse signup is temporarily unavailable.'));
    await view.submit();
    assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
  });

  test(`${placement} empty selection cannot reach the signup form`, async () => {
    const view = await mount({ placement, readiness: true });
    view.open();
    assert.match(view.find((node) => node.props?.role === 'alert').props.children, /Select Innovation Pulse/);
    assert.equal(view.all().some((node) => node.type === 'form' || node.type === 'dialog'), false);
    assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
  });
}

test('changing away from Pulse clears the challenge before explicit fallback', async () => {
  const view = await mount({ readiness: true });
  view.choice(0, true); view.open(); view.identity(); view.token();
  view.choice(3, true);
  await view.submit();
  view.click('Continue with Innovation Pulse only');
  assert.equal(view.find((node) => node.props?.name === 'email').props.value, 'reader@example.invalid');
  await view.submit();
  assert.deepEqual(view.counts(), { posts: 0, consumed: 0 });
  assert.match(view.find((node) => node.props?.role === 'alert').props.children, /security check/);
});

test('a combined Pulse-only request recovers from provider failure without claiming success', async () => {
  const view = await mount({ placement: 'grant-portal', readiness: true });
  view.choice(0, true); view.choice(1, true); view.open();
  view.click('Continue with Innovation Pulse only');
  view.identity(); view.token(); await view.submit();
  assert.match(view.find((node) => node.props?.role === 'alert').props.children, /Offline provider fixture/);
  assert.equal(view.find((node) => node.props?.name === 'email').props.value, 'reader@example.invalid');
  assert.equal(view.find((node) => node.type === 'challenge-fixture').props.resetSignal, 1);
  assert.equal(view.find((node) => node.props?.type === 'submit').props.disabled, true);
  assert.deepEqual(view.counts(), { posts: 1, consumed: 1 });
  assert.deepEqual(view.analytics.map(([name]) => name), ['newsletter_signup_attempt', 'newsletter_signup_error']);
});
