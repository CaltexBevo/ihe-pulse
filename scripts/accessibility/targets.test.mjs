import assert from 'node:assert/strict';
import test from 'node:test';
import { deploymentOrigin, isVercelSignIn, localOrigin, verifyDocument } from './targets.mjs';

const sha = '0'.repeat(40);
const origin = 'https://ihe-pulse-example-brents-projects-eaca52c7.vercel.app';
const vercel = { login: 'vercel[bot]' };
const event = {
  deployment: { sha, creator: vercel },
  deployment_status: { state: 'success', creator: vercel, environment_url: origin },
};
const html = { 'content-type': 'text/html; charset=utf-8' };

test('local checks only accept a loopback port', () => {
  assert.equal(localOrigin(), 'http://127.0.0.1:3922');
  assert.equal(localOrigin('3743'), 'http://127.0.0.1:3743');
  for (const port of ['0', '65536', '20.5', 'https://example.com']) {
    assert.throws(() => localOrigin(port), /numeric local server port/);
  }
});

test('accepts a successful exact Vercel deployment for the checked-out commit', () => {
  assert.equal(deploymentOrigin(event, sha), origin);
});

test('rejects a stale SHA and events from another deployment integration', () => {
  assert.throws(() => deploymentOrigin(event, '1'.repeat(40)), /checked-out revision/);
  assert.throws(() => deploymentOrigin({
    ...event, deployment: { sha, creator: { login: 'other[bot]' } },
  }, sha), /checked-out revision/);
  assert.throws(() => deploymentOrigin({
    ...event, deployment_status: { ...event.deployment_status, state: 'failure' },
  }, sha), /checked-out revision/);
});

test('rejects canonical, mutable, unrelated, and token-bearing URLs', () => {
  for (const environment_url of [
    'https://www.innovatinghighered.com',
    'https://ihe-pulse-brents-projects-eaca52c7.vercel.app',
    'https://other-project-example-brents-projects-eaca52c7.vercel.app',
    origin.replace('https:', 'http:'),
    origin + ':8080',
    origin + '?token=unexpected',
    origin.replace('https://', 'https://user@'),
  ]) {
    assert.throws(() => deploymentOrigin({
      ...event, deployment_status: { ...event.deployment_status, environment_url },
    }, sha), /does not match/);
  }
});

test('recognizes the exact Vercel SSO redirect only', () => {
  const target = `https://vercel.com/sso-api?url=${encodeURIComponent(origin + '/')}`;
  assert.ok(isVercelSignIn(new Response(null, { status: 302, headers: { location: target } }), origin));
  for (const [status, location, mitigated] of [
    [302, target, 'challenge'],
    [429, target, 'challenge'],
    [302, 'https://vercel.com/sso-api?url=https%3A%2F%2Fexample.org%2F', null],
    [302, target.replace('vercel.com', 'example.org'), null],
    [302, '/login', null],
  ]) {
    const headers = mitigated ? { location, 'x-vercel-mitigated': mitigated } : { location };
    assert.equal(isVercelSignIn(new Response(null, { status, headers }), origin), false);
  }
});

test('rejects challenge, security response, error, and non-HTML documents', () => {
  const url = origin + '/about';
  const expected = new URL(url);
  verifyDocument({ status: 200, headers: html, url }, expected);
  for (const status of [401, 403, 429, 500]) {
    assert.throws(() => verifyDocument({ status, headers: html, url }, expected), /Expected a site HTML document/);
  }
  assert.throws(() => verifyDocument({
    status: 200, headers: { ...html, 'x-vercel-mitigated': 'challenge' }, url,
  }, expected), /Expected a site HTML document/);
  assert.throws(() => verifyDocument({
    status: 200, headers: { 'content-type': 'application/json' }, url,
  }, expected), /Expected a site HTML document/);
});

test('rejects navigation that lands on an unexpected route or origin', () => {
  const expected = new URL(origin + '/about');
  for (const url of [origin + '/', origin + '/about?next=1', 'https://example.org/about']) {
    assert.throws(() => verifyDocument({ status: 200, headers: html, url }, expected), /different page/);
  }
});
