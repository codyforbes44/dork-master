export interface PlatformSearch {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  baseUrl: string;
  queries: {
    name: string;
    template: string;
    description: string;
  }[];
}

export const platforms: PlatformSearch[] = [
  {
    id: 'google',
    name: 'Google',
    icon: 'Search',
    color: 'hsl(142, 71%, 45%)',
    description: 'Google dorking — advanced search operators',
    baseUrl: 'https://www.google.com/search?q=',
    queries: [
      { name: 'Full site index', template: 'site:{target}', description: 'Find all indexed pages' },
      { name: 'Subdomains', template: 'site:*.{target} -www', description: 'Discover subdomains via Google' },
      { name: 'Cached pages', template: 'cache:{target}', description: 'View Google cached version' },
      { name: 'Related sites', template: 'related:{target}', description: 'Find related websites' },
      { name: 'File types', template: 'site:{target} ext:pdf | ext:doc | ext:xls | ext:ppt', description: 'Find hosted documents' },
    ],
  },
  {
    id: 'shodan',
    name: 'Shodan',
    icon: 'Monitor',
    color: 'hsl(0, 84%, 60%)',
    description: 'Internet-connected device search engine',
    baseUrl: 'https://www.shodan.io/search?query=',
    queries: [
      { name: 'Host search', template: 'hostname:{target}', description: 'Find all services on target' },
      { name: 'Open ports', template: 'hostname:{target} port:21,22,23,25,80,443,3306,3389,5432,8080', description: 'Find common open ports' },
      { name: 'SSL certificates', template: 'ssl.cert.subject.cn:"{target}"', description: 'Find hosts by SSL cert' },
      { name: 'Vulnerabilities', template: 'hostname:{target} vuln:CVE-', description: 'Find known vulnerabilities' },
      { name: 'HTTP headers', template: 'hostname:{target} "Server:"', description: 'Identify web server software' },
      { name: 'Screenshots', template: 'hostname:{target} has_screenshot:true', description: 'Find devices with screenshots' },
    ],
  },
  {
    id: 'github',
    name: 'GitHub',
    icon: 'Github',
    color: 'hsl(210, 14%, 80%)',
    description: 'Search code repositories for secrets and exposure',
    baseUrl: 'https://github.com/search?type=code&q=',
    queries: [
      { name: 'Passwords in .env', template: '"{target}" password filename:.env', description: 'Find passwords in .env files' },
      { name: 'API keys', template: '"{target}" "api_key" OR "apiKey" OR "API_SECRET"', description: 'Find exposed API keys' },
      { name: 'AWS access keys', template: '"{target}" "AKIA" OR "aws_secret_access_key"', description: 'Find AWS credentials' },
      { name: 'Private keys', template: '"{target}" "BEGIN RSA PRIVATE KEY" OR "BEGIN OPENSSH PRIVATE KEY"', description: 'Find leaked private keys' },
      { name: 'Database URLs', template: '"{target}" "mongodb://" OR "postgres://" OR "mysql://"', description: 'Find database connection strings' },
      { name: 'Slack/Discord tokens', template: '"{target}" "xoxb-" OR "xoxp-" OR "discord" "token"', description: 'Find messaging tokens' },
      { name: 'JWT secrets', template: '"{target}" "JWT_SECRET" OR "jwt_secret" OR "jsonwebtoken"', description: 'Find JWT signing secrets' },
      { name: 'OAuth credentials', template: '"{target}" "client_secret" OR "CLIENT_SECRET" filename:.env OR filename:.yml', description: 'Find OAuth client secrets' },
      { name: 'Firebase config', template: '"{target}" "firebaseConfig" OR "firebase_api_key"', description: 'Find Firebase configuration' },
      { name: 'Stripe keys', template: '"{target}" "sk_live_" OR "rk_live_"', description: 'Find Stripe secret keys' },
      { name: 'Mailgun/SendGrid', template: '"{target}" "MAILGUN_API_KEY" OR "SENDGRID_API_KEY"', description: 'Find email service keys' },
      { name: 'Twilio credentials', template: '"{target}" "TWILIO_ACCOUNT_SID" OR "TWILIO_AUTH_TOKEN"', description: 'Find Twilio credentials' },
      { name: 'Google API keys', template: '"{target}" "AIza" filename:.env OR filename:.json', description: 'Find Google API keys' },
      { name: 'Docker configs', template: '"{target}" filename:docker-compose.yml password OR secret', description: 'Find secrets in Docker configs' },
      { name: '.npmrc tokens', template: '"{target}" filename:.npmrc "_authToken"', description: 'Find npm auth tokens' },
      { name: 'Terraform secrets', template: '"{target}" filename:.tf "secret_key" OR "access_key"', description: 'Find secrets in Terraform' },
      { name: 'GitHub tokens', template: '"{target}" "ghp_" OR "gho_" OR "github_pat_"', description: 'Find GitHub personal access tokens' },
    ],
  },
  {
    id: 'censys',
    name: 'Censys',
    icon: 'Globe',
    color: 'hsl(187, 80%, 45%)',
    description: 'Internet-wide scanning for hosts and certificates',
    baseUrl: 'https://search.censys.io/search?resource=hosts&q=',
    queries: [
      { name: 'Host search', template: '{target}', description: 'Find hosts associated with target' },
      { name: 'Certificate search', template: 'parsed.names: {target}', description: 'Find SSL certificates' },
      { name: 'Services', template: 'services.http.response.html_title: "{target}"', description: 'Find by HTML title' },
    ],
  },
  {
    id: 'crtsh',
    name: 'crt.sh',
    icon: 'Shield',
    color: 'hsl(38, 92%, 50%)',
    description: 'Certificate Transparency log search',
    baseUrl: 'https://crt.sh/?q=',
    queries: [
      { name: 'Subdomains', template: '%.{target}', description: 'Find subdomains via CT logs' },
      { name: 'Exact domain', template: '{target}', description: 'Find certificates for exact domain' },
      { name: 'Organization', template: 'O={target}', description: 'Find certs by organization name' },
    ],
  },
  {
    id: 'wayback',
    name: 'Wayback Machine',
    icon: 'History',
    color: 'hsl(215, 20%, 55%)',
    description: 'Internet Archive — historical website snapshots',
    baseUrl: 'https://web.archive.org/web/*/',
    queries: [
      { name: 'All snapshots', template: '{target}', description: 'View all historical snapshots' },
      { name: 'Recent year', template: '{target}', description: 'View snapshots from recent year' },
    ],
  },
  {
    id: 'virustotal',
    name: 'VirusTotal',
    icon: 'Bug',
    color: 'hsl(210, 60%, 55%)',
    description: 'Domain reputation and malware analysis',
    baseUrl: 'https://www.virustotal.com/gui/domain/',
    queries: [
      { name: 'Domain report', template: '{target}', description: 'View domain reputation report' },
    ],
  },
  {
    id: 'dnsdumpster',
    name: 'DNSDumpster',
    icon: 'Database',
    color: 'hsl(25, 95%, 53%)',
    description: 'DNS recon & research — find host records',
    baseUrl: 'https://dnsdumpster.com/',
    queries: [
      { name: 'DNS records', template: '{target}', description: 'Find DNS records and subdomains' },
    ],
  },
];

export const getPlatformSearchUrl = (platform: PlatformSearch, queryTemplate: string, target: string): string => {
  const query = queryTemplate.replace(/\{target\}/g, target);
  if (platform.id === 'virustotal') {
    return `${platform.baseUrl}${encodeURIComponent(target)}`;
  }
  if (platform.id === 'wayback') {
    return `${platform.baseUrl}${target}`;
  }
  if (platform.id === 'dnsdumpster') {
    return platform.baseUrl;
  }
  return `${platform.baseUrl}${encodeURIComponent(query)}`;
};
