export interface DorkOperator {
  operator: string;
  syntax: string;
  description: string;
  example: string;
  platform: 'google' | 'shodan' | 'github';
}

export const googleOperators: DorkOperator[] = [
  { operator: 'site:', syntax: 'site:example.com', description: 'Restrict results to a specific domain', example: 'site:example.com login', platform: 'google' },
  { operator: 'inurl:', syntax: 'inurl:keyword', description: 'Find pages with keyword in the URL', example: 'inurl:admin site:example.com', platform: 'google' },
  { operator: 'intitle:', syntax: 'intitle:keyword', description: 'Find pages with keyword in the title', example: 'intitle:"login" site:example.com', platform: 'google' },
  { operator: 'intext:', syntax: 'intext:keyword', description: 'Find pages with keyword in the body text', example: 'intext:"password" site:example.com', platform: 'google' },
  { operator: 'filetype: / ext:', syntax: 'filetype:pdf', description: 'Find specific file types', example: 'filetype:sql site:example.com', platform: 'google' },
  { operator: 'cache:', syntax: 'cache:example.com', description: 'View Google\'s cached version of a page', example: 'cache:example.com', platform: 'google' },
  { operator: 'related:', syntax: 'related:example.com', description: 'Find websites related to a domain', example: 'related:example.com', platform: 'google' },
  { operator: 'link:', syntax: 'link:example.com', description: 'Find pages linking to a URL', example: 'link:example.com', platform: 'google' },
  { operator: 'allintitle:', syntax: 'allintitle:word1 word2', description: 'All words must appear in title', example: 'allintitle:admin panel login', platform: 'google' },
  { operator: 'allinurl:', syntax: 'allinurl:word1 word2', description: 'All words must appear in URL', example: 'allinurl:admin config', platform: 'google' },
  { operator: 'allintext:', syntax: 'allintext:word1 word2', description: 'All words must appear in body text', example: 'allintext:username password email', platform: 'google' },
  { operator: '"..."', syntax: '"exact phrase"', description: 'Search for an exact phrase', example: '"internal use only" site:example.com', platform: 'google' },
  { operator: '-', syntax: '-keyword', description: 'Exclude results containing keyword', example: 'site:example.com -www', platform: 'google' },
  { operator: '|', syntax: 'word1 | word2', description: 'OR operator — match either term', example: 'site:example.com filetype:pdf | filetype:doc', platform: 'google' },
  { operator: '*', syntax: 'keyword * keyword', description: 'Wildcard — matches any word', example: 'site:example.com "admin * password"', platform: 'google' },
  { operator: 'AROUND(n)', syntax: 'word1 AROUND(5) word2', description: 'Words must be within n words of each other', example: '"password" AROUND(3) "admin"', platform: 'google' },
  { operator: 'before:/after:', syntax: 'before:2023-01-01', description: 'Filter by date range', example: 'site:example.com before:2024-01-01', platform: 'google' },
  { operator: 'define:', syntax: 'define:keyword', description: 'Get definition of a word', example: 'define:XSS', platform: 'google' },
];

export const shodanFilters: DorkOperator[] = [
  { operator: 'hostname:', syntax: 'hostname:example.com', description: 'Search by hostname', example: 'hostname:example.com', platform: 'shodan' },
  { operator: 'port:', syntax: 'port:22', description: 'Search by port number', example: 'hostname:example.com port:22', platform: 'shodan' },
  { operator: 'org:', syntax: 'org:"Example Inc"', description: 'Search by organization', example: 'org:"Google LLC"', platform: 'shodan' },
  { operator: 'net:', syntax: 'net:1.2.3.0/24', description: 'Search by CIDR range', example: 'net:192.168.1.0/24', platform: 'shodan' },
  { operator: 'os:', syntax: 'os:"Windows"', description: 'Search by operating system', example: 'os:"Linux" hostname:example.com', platform: 'shodan' },
  { operator: 'country:', syntax: 'country:US', description: 'Search by country code', example: 'country:US port:22', platform: 'shodan' },
  { operator: 'city:', syntax: 'city:"New York"', description: 'Search by city', example: 'city:"San Francisco" port:80', platform: 'shodan' },
  { operator: 'product:', syntax: 'product:"Apache"', description: 'Search by software product', example: 'product:"Apache" hostname:example.com', platform: 'shodan' },
  { operator: 'version:', syntax: 'version:"2.4.41"', description: 'Search by software version', example: 'product:"Apache" version:"2.4.41"', platform: 'shodan' },
  { operator: 'ssl.cert.subject.cn:', syntax: 'ssl.cert.subject.cn:"example.com"', description: 'Search by SSL certificate CN', example: 'ssl.cert.subject.cn:"example.com"', platform: 'shodan' },
  { operator: 'http.title:', syntax: 'http.title:"Dashboard"', description: 'Search by HTTP page title', example: 'http.title:"Login" hostname:example.com', platform: 'shodan' },
  { operator: 'http.html:', syntax: 'http.html:"keyword"', description: 'Search in HTTP response body', example: 'http.html:"WordPress" hostname:example.com', platform: 'shodan' },
  { operator: 'vuln:', syntax: 'vuln:CVE-2021-44228', description: 'Search by CVE vulnerability', example: 'hostname:example.com vuln:CVE-', platform: 'shodan' },
  { operator: 'has_screenshot:', syntax: 'has_screenshot:true', description: 'Filter to results with screenshots', example: 'hostname:example.com has_screenshot:true', platform: 'shodan' },
];

export const fileExtensions = [
  { ext: 'php', desc: 'PHP Server Pages', risk: 'Application code — may reveal business logic' },
  { ext: 'asp/aspx', desc: 'ASP.NET Pages', risk: 'Application code — often has injectable params' },
  { ext: 'jsp', desc: 'Java Server Pages', risk: 'Application code — potential RCE vectors' },
  { ext: 'sql', desc: 'SQL Database Files', risk: 'May contain full database dumps' },
  { ext: 'env', desc: 'Environment Config', risk: 'Often contains API keys and passwords' },
  { ext: 'log', desc: 'Log Files', risk: 'May contain credentials and system info' },
  { ext: 'bak', desc: 'Backup Files', risk: 'Source code and config backups' },
  { ext: 'conf/cfg/ini', desc: 'Configuration Files', risk: 'Server and app configuration' },
  { ext: 'xml', desc: 'XML Data', risk: 'May contain credentials or sensitive data' },
  { ext: 'json', desc: 'JSON Data', risk: 'API responses, configs, data exports' },
  { ext: 'yml/yaml', desc: 'YAML Config', risk: 'Docker, CI/CD, Kubernetes configs' },
  { ext: 'pem/key/ppk', desc: 'Cryptographic Keys', risk: 'Private keys for SSH/SSL' },
  { ext: 'pdf', desc: 'PDF Documents', risk: 'May contain confidential information' },
  { ext: 'xls/xlsx/csv', desc: 'Spreadsheets', risk: 'Data exports, employee/customer data' },
  { ext: 'doc/docx', desc: 'Word Documents', risk: 'Internal documents, metadata' },
  { ext: 'tar.gz/zip/rar', desc: 'Archives', risk: 'Source code or data backups' },
  { ext: 'swp/swo', desc: 'Editor Swap Files', risk: 'Vim/editor temporary files with code' },
  { ext: 'git', desc: 'Git Repository', risk: 'Full source code and history' },
  { ext: 'DS_Store', desc: 'macOS Directory', risk: 'Reveals directory structure' },
];
