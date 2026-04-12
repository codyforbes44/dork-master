const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface Finding {
  category: string
  title: string
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info'
  description: string
  recommendation: string
}

const VALID_REFERRER_POLICIES = new Set([
  'no-referrer', 'no-referrer-when-downgrade', 'origin', 'origin-when-cross-origin',
  'same-origin', 'strict-origin', 'strict-origin-when-cross-origin', 'unsafe-url',
]);

const CSP_DIRECTIVES = [
  'default-src', 'script-src', 'style-src', 'img-src', 'connect-src', 'font-src',
  'object-src', 'media-src', 'frame-src', 'child-src', 'worker-src', 'base-uri',
  'form-action', 'frame-ancestors', 'sandbox', 'report-uri', 'report-to',
];

function parseDomain(urlStr: string): string {
  const u = new URL(urlStr)
  return u.hostname
}

async function mergeHeaders(url: string): Promise<{ merged: Headers; ok: boolean; errorMsg?: string }> {
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  const merged = new Headers();

  try {
    // Fetch 1: redirect: manual — captures initial HTTPS response (HSTS lives here)
    const directRes = await fetch(url, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': ua } });
    console.log(`[mergeHeaders] directRes status=${directRes.status} type=${directRes.type}`);
    const directHeaders: string[] = [];
    directRes.headers.forEach((v, k) => { directHeaders.push(`${k}: ${v.substring(0,80)}`); if (!merged.has(k)) merged.set(k, v); });
    console.log(`[mergeHeaders] directRes headers: ${directHeaders.join(' | ')}`);

    // Fetch 2: redirect: follow — captures final destination headers
    const followRes = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': ua } });
    console.log(`[mergeHeaders] followRes status=${followRes.status} url=${followRes.url}`);
    const followHeaders: string[] = [];
    followRes.headers.forEach((v, k) => { followHeaders.push(`${k}: ${v.substring(0,80)}`); if (!merged.has(k)) merged.set(k, v); });
    console.log(`[mergeHeaders] followRes headers: ${followHeaders.join(' | ')}`);

    return { merged, ok: true };
  } catch (e) {
    return { merged, ok: false, errorMsg: (e as Error).message };
  }
}

function validateHeaderValue(header: string, value: string): { valid: boolean; issue?: string } {
  const v = value.trim().toLowerCase();
  switch (header) {
    case 'strict-transport-security': {
      const match = v.match(/max-age=(\d+)/);
      if (!match || parseInt(match[1]) <= 0) return { valid: false, issue: 'max-age missing or 0' };
      return { valid: true };
    }
    case 'content-security-policy': {
      const hasDirective = CSP_DIRECTIVES.some(d => v.includes(d));
      if (!hasDirective) return { valid: false, issue: 'No recognized CSP directive found' };
      return { valid: true };
    }
    case 'x-frame-options': {
      if (v !== 'deny' && v !== 'sameorigin') return { valid: false, issue: `Expected DENY or SAMEORIGIN, got "${value.trim()}"` };
      return { valid: true };
    }
    case 'x-content-type-options': {
      if (v !== 'nosniff') return { valid: false, issue: `Expected nosniff, got "${value.trim()}"` };
      return { valid: true };
    }
    case 'referrer-policy': {
      // May contain comma-separated fallbacks
      const policies = v.split(',').map(p => p.trim());
      const allValid = policies.every(p => VALID_REFERRER_POLICIES.has(p));
      if (!allValid) return { valid: false, issue: `Unrecognized policy value: "${value.trim()}"` };
      return { valid: true };
    }
    case 'permissions-policy':
      return { valid: value.trim().length > 0 };
    default:
      return { valid: true };
  }
}

async function checkHeaders(url: string): Promise<Finding[]> {
  const findings: Finding[] = []
  const { merged: headers, ok, errorMsg } = await mergeHeaders(url);

  if (!ok) {
    findings.push({ category: 'HTTP Headers', title: 'Failed to fetch URL', severity: 'high', description: `Could not connect: ${errorMsg}`, recommendation: 'Verify the URL is accessible.' });
    return findings;
  }

  const securityHeaders: Record<string, { severity: 'high' | 'medium' | 'low'; rec: string }> = {
    'strict-transport-security': { severity: 'high', rec: 'Add Strict-Transport-Security header with max-age of at least 31536000' },
    'content-security-policy': { severity: 'high', rec: 'Implement a Content-Security-Policy to prevent XSS and data injection attacks' },
    'x-frame-options': { severity: 'medium', rec: 'Add X-Frame-Options: DENY or SAMEORIGIN to prevent clickjacking' },
    'x-content-type-options': { severity: 'medium', rec: 'Add X-Content-Type-Options: nosniff to prevent MIME-type sniffing' },
    'referrer-policy': { severity: 'low', rec: 'Add Referrer-Policy header to control referrer information' },
    'permissions-policy': { severity: 'low', rec: 'Add Permissions-Policy to restrict browser features' },
  }

  for (const [header, info] of Object.entries(securityHeaders)) {
    const value = headers.get(header)
    if (!value) {
      findings.push({
        category: 'HTTP Headers',
        title: `Missing ${header}`,
        severity: info.severity,
        description: `The ${header} header is not set.`,
        recommendation: info.rec,
      })
    } else {
      // Validate value
      const validation = validateHeaderValue(header, value);
      if (validation.valid) {
        findings.push({
          category: 'HTTP Headers',
          title: `${header} present`,
          severity: 'info',
          description: `Value: ${value.substring(0, 200)}`,
          recommendation: 'No action needed.',
        })
      } else {
        findings.push({
          category: 'HTTP Headers',
          title: `${header} misconfigured`,
          severity: 'medium',
          description: `Header present but invalid: ${validation.issue}. Value: ${value.substring(0, 200)}`,
          recommendation: info.rec,
        })
      }
    }
  }

  // Cookie security
  const setCookie = headers.get('set-cookie')
  if (setCookie) {
    if (!setCookie.toLowerCase().includes('httponly')) {
      findings.push({ category: 'Cookies', title: 'Missing HttpOnly flag', severity: 'medium', description: 'Cookies are set without HttpOnly flag.', recommendation: 'Add HttpOnly flag to sensitive cookies.' })
    }
    if (!setCookie.toLowerCase().includes('secure')) {
      findings.push({ category: 'Cookies', title: 'Missing Secure flag', severity: 'medium', description: 'Cookies are set without Secure flag.', recommendation: 'Add Secure flag to all cookies.' })
    }
    if (!setCookie.toLowerCase().includes('samesite')) {
      findings.push({ category: 'Cookies', title: 'Missing SameSite flag', severity: 'low', description: 'Cookies are set without SameSite attribute.', recommendation: 'Add SameSite=Strict or SameSite=Lax.' })
    }
  }

  // Technology detection
  const server = headers.get('server')
  if (server) {
    findings.push({ category: 'Technology', title: 'Server header exposed', severity: 'low', description: `Server: ${server}`, recommendation: 'Consider removing the Server header to reduce information exposure.' })
  }
  const poweredBy = headers.get('x-powered-by')
  if (poweredBy) {
    findings.push({ category: 'Technology', title: 'X-Powered-By header exposed', severity: 'low', description: `X-Powered-By: ${poweredBy}`, recommendation: 'Remove X-Powered-By header to reduce fingerprinting.' })
  }

  return findings
}

async function checkDNS(domain: string): Promise<Finding[]> {
  const findings: Finding[] = []
  try {
    const mxRes = await fetch(`https://dns.google/resolve?name=${domain}&type=MX`)
    const mxData = await mxRes.json()
    if (!mxData.Answer || mxData.Answer.length === 0) {
      findings.push({ category: 'DNS', title: 'No MX records', severity: 'info', description: 'No MX records found for this domain.', recommendation: 'Add MX records if email is expected.' })
    }

    const txtRes = await fetch(`https://dns.google/resolve?name=${domain}&type=TXT`)
    const txtData = await txtRes.json()
    const txtRecords = (txtData.Answer || []).map((a: any) => a.data).join(' ')

    if (!txtRecords.includes('v=spf1')) {
      findings.push({ category: 'DNS', title: 'No SPF record', severity: 'medium', description: 'SPF record not found.', recommendation: 'Add an SPF TXT record to prevent email spoofing.' })
    } else {
      findings.push({ category: 'DNS', title: 'SPF record found', severity: 'info', description: 'SPF record is configured.', recommendation: 'No action needed.' })
    }

    const dmarcRes = await fetch(`https://dns.google/resolve?name=_dmarc.${domain}&type=TXT`)
    const dmarcData = await dmarcRes.json()
    const dmarcRecords = (dmarcData.Answer || []).map((a: any) => a.data).join(' ')

    if (!dmarcRecords.includes('v=DMARC1')) {
      findings.push({ category: 'DNS', title: 'No DMARC record', severity: 'medium', description: 'DMARC record not found.', recommendation: 'Add a DMARC TXT record for email authentication.' })
    } else {
      findings.push({ category: 'DNS', title: 'DMARC record found', severity: 'info', description: 'DMARC record is configured.', recommendation: 'No action needed.' })
    }
  } catch {
    findings.push({ category: 'DNS', title: 'DNS lookup failed', severity: 'low', description: 'Could not perform DNS lookups.', recommendation: 'Check domain validity.' })
  }
  return findings
}

async function checkExposedPaths(baseUrl: string): Promise<Finding[]> {
  const findings: Finding[] = []
  const paths = [
    { path: '/.git/config', severity: 'critical' as const, title: 'Git config exposed' },
    { path: '/.env', severity: 'critical' as const, title: '.env file exposed' },
    { path: '/.git/HEAD', severity: 'critical' as const, title: 'Git HEAD exposed' },
    { path: '/wp-admin/', severity: 'medium' as const, title: 'WordPress admin found' },
    { path: '/wp-login.php', severity: 'medium' as const, title: 'WordPress login found' },
    { path: '/.htaccess', severity: 'high' as const, title: '.htaccess exposed' },
    { path: '/phpinfo.php', severity: 'high' as const, title: 'phpinfo exposed' },
    { path: '/server-status', severity: 'high' as const, title: 'Server status exposed' },
    { path: '/.DS_Store', severity: 'medium' as const, title: '.DS_Store exposed' },
    { path: '/backup.sql', severity: 'critical' as const, title: 'SQL backup exposed' },
    { path: '/robots.txt', severity: 'info' as const, title: 'robots.txt found' },
  ]

  const checks = paths.map(async ({ path, severity, title }) => {
    try {
      const targetUrl = `${baseUrl}${path}`
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 5000)
      const res = await fetch(targetUrl, {
        method: 'GET',
        signal: controller.signal,
        redirect: 'follow',
      })
      clearTimeout(timeout)

      if (!res.ok) return

      // Detect redirects
      const finalUrl = res.url
      if (finalUrl && finalUrl !== targetUrl) return

      const contentType = (res.headers.get('content-type') || '').toLowerCase()
      const isHtmlResponse = contentType.includes('text/html')

      if (severity !== 'info' && isHtmlResponse) {
        const body = await res.text()
        if (body.includes('<!DOCTYPE') || body.includes('<html') || body.includes('<head')) {
          return
        }
      }

      findings.push({
        category: 'Exposed Paths',
        title,
        severity: severity === 'info' ? 'info' : severity,
        description: `${path} is accessible (HTTP ${res.status}).`,
        recommendation: severity === 'info' ? 'Review contents for sensitive disallow rules.' : `Remove or restrict access to ${path} immediately.`,
      })
    } catch {
      // timeout or error — path not accessible, which is good
    }
  })

  await Promise.all(checks)
  return findings
}

async function checkSubdomains(domain: string): Promise<Finding[]> {
  const findings: Finding[] = []
  try {
    const crtUrl = `https://crt.sh/?q=%25.${encodeURIComponent(domain)}&output=json`
    const res = await fetch(crtUrl, { headers: { 'User-Agent': 'Dorks.me/1.0' } })

    if (res.ok) {
      const data = await res.json()
      const subdomains = new Set<string>()
      for (const entry of data) {
        const names = (entry.name_value || '').split('\n')
        for (const name of names) {
          const clean = name.trim().replace(/^\*\./, '')
          if (clean && clean !== domain && clean.endsWith(domain) && !clean.includes('@')) {
            subdomains.add(clean)
          }
        }
      }

      const count = subdomains.size
      if (count > 0) {
        const list = Array.from(subdomains).slice(0, 20).join(', ')
        findings.push({
          category: 'Subdomains',
          title: `${count} subdomain(s) discovered`,
          severity: count > 20 ? 'medium' : 'info',
          description: `Found: ${list}${count > 20 ? ` ... and ${count - 20} more` : ''}`,
          recommendation: 'Review all subdomains for unused or staging environments that may be vulnerable.',
        })
      } else {
        findings.push({ category: 'Subdomains', title: 'No subdomains found', severity: 'info', description: 'No subdomains discovered via Certificate Transparency logs.', recommendation: 'No action needed.' })
      }
    }
  } catch {
    findings.push({ category: 'Subdomains', title: 'Subdomain scan failed', severity: 'info', description: 'Could not query crt.sh.', recommendation: 'Try again later.' })
  }
  return findings
}

function calculateGrade(findings: Finding[]): { grade: string; score: number } {
  let score = 100
  for (const f of findings) {
    if (f.severity === 'critical') score -= 30
    else if (f.severity === 'high') score -= 15
    else if (f.severity === 'medium') score -= 8
    else if (f.severity === 'low') score -= 3
    // info = 0
  }
  score = Math.max(0, score)
  let grade: string
  if (score >= 90) grade = 'A'
  else if (score >= 80) grade = 'B'
  else if (score >= 65) grade = 'C'
  else if (score >= 50) grade = 'D'
  else grade = 'F'
  return { grade, score }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }

  try {
    const body = await req.json()
    const { url } = body

    if (!url || typeof url !== 'string') {
      return new Response(JSON.stringify({ error: 'URL is required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Normalize: strip protocol, always use https://
    const cleaned = url.trim().replace(/^https?:\/\//i, '')
    let parsedUrl: URL
    try {
      parsedUrl = new URL(`https://${cleaned}`)
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid URL format' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const domain = parsedUrl.hostname
    const baseUrl = parsedUrl.origin

    const [headerFindings, dnsFindings, pathFindings, subdomainFindings] = await Promise.all([
      checkHeaders(baseUrl),
      checkDNS(domain),
      checkExposedPaths(baseUrl),
      checkSubdomains(domain),
    ])

    const findings = [...headerFindings, ...dnsFindings, ...pathFindings, ...subdomainFindings]
    const { grade, score } = calculateGrade(findings)

    return new Response(JSON.stringify({ url: baseUrl, domain, grade, score, findings, timestamp: new Date().toISOString() }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message || 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
