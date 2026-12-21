export function localOrigin(port = '3922') {
  if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error('Expected a numeric local server port between 1 and 65535.');
  }
  return 'http://127.0.0.1:' + Number(port);
}

const deploymentHost = /^ihe-pulse-[a-z0-9]+-brents-projects-eaca52c7\.vercel\.app$/;

export function deploymentOrigin(event, expectedSha) {
  const { deployment, deployment_status: status } = event;
  if (
    !/^[a-f0-9]{40}$/.test(expectedSha) ||
    deployment?.sha !== expectedSha ||
    deployment?.creator?.login !== 'vercel[bot]' ||
    status?.creator?.login !== 'vercel[bot]' ||
    status?.state !== 'success'
  ) {
    throw new Error('Expected a successful Vercel deployment event for the checked-out revision.');
  }

  const url = new URL(status.environment_url);
  if (
    url.protocol !== 'https:' ||
    !deploymentHost.test(url.hostname) ||
    url.port || url.username || url.password ||
    url.pathname !== '/' || url.search || url.hash
  ) {
    throw new Error('Deployment URL does not match an exact Innovating Higher Ed Vercel deployment.');
  }

  return url.origin;
}

export function isVercelSignIn(response, origin) {
  const location = response.headers.get('location');
  if (response.status !== 302 || !location || response.headers.has('x-vercel-mitigated')) {
    return false;
  }

  const target = new URL(location, origin);
  return target.origin === 'https://vercel.com' &&
    target.pathname === '/sso-api' &&
    target.searchParams.get('url') === origin + '/';
}

export function verifyDocument({ status, headers, url }, intendedUrl) {
  const reached = new URL(url);
  if (
    reached.origin !== intendedUrl.origin ||
    reached.pathname !== intendedUrl.pathname ||
    reached.search !== intendedUrl.search
  ) {
    throw new Error('Browser reached a different page than the requested template.');
  }

  if (status !== 200 || headers['x-vercel-mitigated'] ||
      !/^text\/html(?:;|$)/i.test(headers['content-type'] || '')) {
    throw new Error(`Expected a site HTML document, received HTTP ${status}.`);
  }
}
