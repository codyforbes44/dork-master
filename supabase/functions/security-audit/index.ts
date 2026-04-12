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

function parseDomain(urlStr: string): string {
  const u = new URL(urlStr)
  return u.hostname
}

async function checkHeaders(url: string): Promise<Finding[]> {
  const findings: Finding[] = []
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'follow' })
    const headers = res.headers

    const securityHeaders: Record<string, { severity: 'high' | 'medium'; rec: string }> = {
      'strict-transport-security': { severity: 'high', rec: 'Add Strict-Transport-Security header with max-age of at least 31536000' },
      'content-security-policy': { severity: 'high', rec: 'Implement a Content-Security-Policy to prevent XSS and data injection attacks' },
      'x-frame-options': { severity: 'medium', rec: 'Add X-Frame-Options: DENY or SAMEORIGIN to prevent clickjacking' },
      'x-content-type-options': { severity: 'medium', rec: 'Add X-Content-Type-Options: nosniff to prevent MIME-type sniffing' },
      'referrer-policy': { severity: 'low' as any, rec: 'Add Referrer-Policy header to control referrer information' },
      'permissions-policy': { severity: 'low' as any, rec: 'Add Permissions-Policy to restrict browser features' },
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
        findings.push({
          category: 'HTTP Headers',
          title: `${header} present`,
          severity: 'info',
          description: `Value: ${value.substring(0, 200)}`,
          recommendation: 'No action needed.',
        })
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
  } catch (e) {
    findings.push({ category: 'HTTP Headers', title: 'Failed to fetch URL', severity: 'high', description: `Could not connect: ${(e as Error).message}`, recommendation: 'Verify the URL is accessible.' })
  }
  return findings
}

async function checkDNS(domain: string): Promise<Finding[]> {
  const findings: Finding[] = []
  try {
    // Check MX
    const mxRes = await fetch(`https://dns.google/resolve?name=${domain}&type=MX`)
    const mxData = await mxRes.json()
    if (!mxData.Answer || mxData.Answer.length === 0) {
      findings.push({ category: 'DNS', title: 'No MX records', severity: 'info', description: 'No MX records found for this domain.', recommendation: 'Add MX records if email is expected.' })
    }

    // Check TXT for SPF/DMARC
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

      // Detect redirects: if final URL differs from requested URL, it's a soft 404 / redirect
      const finalUrl = res.url
      if (finalUrl && finalUrl !== targetUrl) {
        // The server redirected away — not a real exposed file
        return
      }

      // Content-type sanity check: sensitive files should not return HTML
      const contentType = (res.headers.get('content-type') || '').toLowerCase()
      const isHtmlResponse = contentType.includes('text/html')

      // For non-info paths, an HTML response likely means a custom error/redirect page
      if (severity !== 'info' && isHtmlResponse) {
        // Check content length — a real .env or .git/config is typically small and not HTML
        const body = await res.text()
        // If it looks like a full HTML page, skip it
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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    if (!supabaseUrl) return findings

    const crtUrl = `https://crt.sh/?q=%25.${encodeURIComponent(domain)}&output=json`
    const res = await fetch(crtUrl, { headers: { 'User-Agent': 'Dorks.me/1.0' } })

    if (res.ok) {
      const data = await res.json()
      const subdomains = new Set<string>()
      for (const entry of data) {
        const names = (entry.name_value || '').split('\n')
        for (const name of names) {
          const clean = name.trim().replace(/^\*\./, '')
          // Skip email addresses and invalid entries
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

function calculateGrade(findings: Finding[]): string {
  let score = 100
  for (const f of findings) {
    if (f.severity === 'critical') score -= 20
    else if (f.severity === 'high') score -= 10
    else if (f.severity === 'medium') score -= 5
    else if (f.severity === 'low') score -= 2
  }
  score = Math.max(0, score)
  if (score >= 90) return 'A'
  if (score >= 80) return 'B'
  if (score >= 65) return 'C'
  if (score >= 50) return 'D'
  return 'F'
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

    let parsedUrl: URL
    try {
      parsedUrl = new URL(url.startsWith('http') ? url : `https://${url}`)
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
    const grade = calculateGrade(findings)

    return new Response(JSON.stringify({ url: baseUrl, domain, grade, findings, timestamp: new Date().toISOString() }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message || 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
