export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';

export type DorkCategory =
  | 'sql-injection'
  | 'xss'
  | 'lfi-rfi'
  | 'login-panels'
  | 'config-files'
  | 'database-dumps'
  | 'backup-files'
  | 'log-files'
  | 'sensitive-dirs'
  | 'api-keys'
  | 'git-exposure'
  | 'open-redirects'
  | 'ssrf'
  | 'iot-cameras'
  | 'document-leaks'
  | 'email-harvest'
  | 'cloud-storage'
  | 'wordpress'
  | 'technology-detect';

export interface Dork {
  id: string;
  name: string;
  template: string;
  category: DorkCategory;
  risk: RiskLevel;
  description: string;
  platform: 'google' | 'shodan' | 'github';
}

export const categoryLabels: Record<DorkCategory, string> = {
  'sql-injection': 'SQL Injection',
  'xss': 'XSS / Cross-Site Scripting',
  'lfi-rfi': 'LFI / RFI',
  'login-panels': 'Login Panels & Admin',
  'config-files': 'Configuration Files',
  'database-dumps': 'Database Dumps',
  'backup-files': 'Backup Files',
  'log-files': 'Log Files',
  'sensitive-dirs': 'Sensitive Directories',
  'api-keys': 'API Keys & Tokens',
  'git-exposure': 'Git / Source Exposure',
  'open-redirects': 'Open Redirects',
  'ssrf': 'SSRF Targets',
  'iot-cameras': 'IoT / Cameras',
  'document-leaks': 'Document Leaks',
  'email-harvest': 'Email Harvesting',
  'cloud-storage': 'Cloud Storage',
  'wordpress': 'WordPress',
  'technology-detect': 'Technology Detection',
};

export const riskColors: Record<RiskLevel, string> = {
  critical: 'risk-critical',
  high: 'risk-high',
  medium: 'risk-medium',
  low: 'risk-low',
};

export const dorks: Dork[] = [
  // SQL Injection
  { id: 'sql-1', name: 'SQL Error Messages', template: 'site:{target} intext:"sql syntax near" | intext:"syntax error has occurred" | intext:"incorrect syntax near" | intext:"unexpected end of SQL command" | intext:"Warning: mysql_connect()" | intext:"Warning: mysql_query()" | intext:"Warning: pg_connect()"', category: 'sql-injection', risk: 'critical', description: 'Find pages with SQL error messages indicating potential injection points', platform: 'google' },
  { id: 'sql-2', name: 'PHP SQL Parameters', template: 'site:{target} inurl:".php?id=" | inurl:".php?cat=" | inurl:".php?pid=" | inurl:".php?item="', category: 'sql-injection', risk: 'critical', description: 'Find PHP pages with numeric parameters likely vulnerable to SQLi', platform: 'google' },
  { id: 'sql-3', name: 'ASP SQL Parameters', template: 'site:{target} inurl:".asp?id=" | inurl:".aspx?id=" | inurl:".asp?cat="', category: 'sql-injection', risk: 'critical', description: 'Find ASP pages with injectable parameters', platform: 'google' },
  { id: 'sql-4', name: 'MySQL Dump Files', template: 'site:{target} ext:sql | ext:dbf | ext:mdb intext:"INSERT INTO" | intext:"CREATE TABLE"', category: 'sql-injection', risk: 'critical', description: 'Find exposed SQL dump files with database contents', platform: 'google' },
  { id: 'sql-5', name: 'Database Connection Strings', template: 'site:{target} intext:"mysql_connect" | intext:"mysqli_connect" | intext:"pg_connect" | intext:"sqlite_open" ext:php | ext:inc | ext:config', category: 'sql-injection', risk: 'critical', description: 'Find exposed database connection strings', platform: 'google' },
  { id: 'sql-6', name: 'phpMyAdmin Exposed', template: 'site:{target} inurl:"/phpmyadmin/" | inurl:"/phpMyAdmin/" | inurl:"/pma/" intitle:"phpMyAdmin"', category: 'sql-injection', risk: 'critical', description: 'Find exposed phpMyAdmin installations', platform: 'google' },
  { id: 'sql-7', name: 'Adminer Database', template: 'site:{target} inurl:"adminer.php" | intitle:"Adminer" intext:"Login"', category: 'sql-injection', risk: 'critical', description: 'Find exposed Adminer database management', platform: 'google' },
  { id: 'sql-8', name: 'SQL Files on GitHub', template: '"{target}" extension:sql "INSERT INTO" OR "CREATE TABLE" OR "DROP TABLE"', category: 'sql-injection', risk: 'critical', description: 'Find SQL dumps on GitHub for the target', platform: 'github' },

  // XSS
  { id: 'xss-1', name: 'Reflected Parameters', template: 'site:{target} inurl:"search=" | inurl:"q=" | inurl:"query=" | inurl:"s=" | inurl:"keyword="', category: 'xss', risk: 'high', description: 'Find search/query parameters that might reflect user input', platform: 'google' },
  { id: 'xss-2', name: 'Redirect Parameters', template: 'site:{target} inurl:"redirect=" | inurl:"url=" | inurl:"next=" | inurl:"return=" | inurl:"rurl=" | inurl:"dest="', category: 'xss', risk: 'high', description: 'Find redirect parameters susceptible to XSS/open redirect', platform: 'google' },
  { id: 'xss-3', name: 'Error Pages', template: 'site:{target} inurl:"error" | inurl:"404" | inurl:"debug" intext:"<script" | intext:"onerror"', category: 'xss', risk: 'high', description: 'Find error pages that may reflect user input unsanitized', platform: 'google' },
  { id: 'xss-4', name: 'Form Pages', template: 'site:{target} inurl:"contact" | inurl:"feedback" | inurl:"comment" | inurl:"guestbook"', category: 'xss', risk: 'medium', description: 'Find form pages where stored XSS might be possible', platform: 'google' },
  { id: 'xss-5', name: 'File Upload Pages', template: 'site:{target} inurl:"upload" | inurl:"file" | inurl:"attach" | intext:"choose file"', category: 'xss', risk: 'high', description: 'Find file upload endpoints for XSS via SVG/HTML uploads', platform: 'google' },
  { id: 'xss-6', name: 'JSONP Endpoints', template: 'site:{target} inurl:"callback=" | inurl:"jsonp=" | inurl:"cb="', category: 'xss', risk: 'high', description: 'Find JSONP endpoints that may allow XSS', platform: 'google' },
  { id: 'xss-7', name: 'Profile/Bio Pages', template: 'site:{target} inurl:"profile" | inurl:"bio" | inurl:"about" | inurl:"settings"', category: 'xss', risk: 'medium', description: 'Find user profile pages where stored XSS may be possible', platform: 'google' },

  // LFI/RFI
  { id: 'lfi-1', name: 'File Include Parameters', template: 'site:{target} inurl:"file=" | inurl:"page=" | inurl:"include=" | inurl:"path=" | inurl:"doc=" | inurl:"folder=" | inurl:"pg=" | inurl:"view="', category: 'lfi-rfi', risk: 'critical', description: 'Find parameters commonly vulnerable to file inclusion', platform: 'google' },
  { id: 'lfi-2', name: 'Directory Traversal Clues', template: 'site:{target} inurl:".." | intext:"/etc/passwd" | intext:"root:x:" | intext:"boot.ini"', category: 'lfi-rfi', risk: 'critical', description: 'Find indicators of path traversal vulnerabilities', platform: 'google' },
  { id: 'lfi-3', name: 'PHP Wrappers', template: 'site:{target} inurl:"php://filter" | inurl:"php://input" | inurl:"expect://" | inurl:"data://"', category: 'lfi-rfi', risk: 'critical', description: 'Find PHP wrapper usage indicating LFI exploitation', platform: 'google' },
  { id: 'lfi-4', name: 'Template Inclusion', template: 'site:{target} inurl:"template=" | inurl:"tpl=" | inurl:"layout=" | inurl:"theme="', category: 'lfi-rfi', risk: 'high', description: 'Find template parameters that may allow file inclusion', platform: 'google' },
  { id: 'lfi-5', name: 'Download Parameters', template: 'site:{target} inurl:"download=" | inurl:"read=" | inurl:"fetch=" | inurl:"load="', category: 'lfi-rfi', risk: 'high', description: 'Find download/read parameters for arbitrary file access', platform: 'google' },

  // Login Panels
  { id: 'login-1', name: 'Admin Panels', template: 'site:{target} inurl:"/admin" | inurl:"/administrator" | inurl:"/admin/login" | inurl:"/cp" | inurl:"/controlpanel"', category: 'login-panels', risk: 'high', description: 'Find administrative login panels', platform: 'google' },
  { id: 'login-2', name: 'CMS Login Pages', template: 'site:{target} inurl:"/wp-login.php" | inurl:"/wp-admin" | inurl:"/user/login" | inurl:"/admin/login"', category: 'login-panels', risk: 'medium', description: 'Find CMS login pages (WordPress, Drupal, etc.)', platform: 'google' },
  { id: 'login-3', name: 'Web Server Panels', template: 'site:{target} intitle:"Dashboard" | intitle:"Webmin" | intitle:"cPanel" | intitle:"Plesk" | intitle:"DirectAdmin"', category: 'login-panels', risk: 'high', description: 'Find web hosting control panel logins', platform: 'google' },
  { id: 'login-4', name: 'Database Web UIs', template: 'site:{target} intitle:"phpMyAdmin" | intitle:"Adminer" | intitle:"pgAdmin" | intitle:"MongoDB" inurl:"login"', category: 'login-panels', risk: 'critical', description: 'Find database management UI logins', platform: 'google' },
  { id: 'login-5', name: 'Default Credentials', template: 'site:{target} intext:"default password" | intext:"default credentials" | intext:"admin:admin" | intext:"admin:password"', category: 'login-panels', risk: 'critical', description: 'Find pages mentioning default credentials', platform: 'google' },
  { id: 'login-6', name: 'Jenkins/CI Panels', template: 'site:{target} intitle:"Dashboard [Jenkins]" | inurl:"/jenkins/" | intitle:"GitLab" inurl:"users/sign_in"', category: 'login-panels', risk: 'high', description: 'Find CI/CD tool login panels', platform: 'google' },
  { id: 'login-7', name: 'Router/Firewall Panels', template: 'site:{target} intitle:"RouterOS" | intitle:"FortiGate" | intitle:"pfSense" | intitle:"Sophos" inurl:"login"', category: 'login-panels', risk: 'critical', description: 'Find network device management interfaces', platform: 'google' },
  { id: 'login-8', name: 'Monitoring Panels', template: 'site:{target} intitle:"Grafana" | intitle:"Kibana" | intitle:"Nagios" | intitle:"Zabbix"', category: 'login-panels', risk: 'high', description: 'Find monitoring tool dashboards', platform: 'google' },

  // Config Files
  { id: 'config-1', name: 'Environment Files', template: 'site:{target} ext:env | ext:cfg | ext:ini | ext:conf intext:"DB_PASSWORD" | intext:"API_KEY" | intext:"SECRET"', category: 'config-files', risk: 'critical', description: 'Find exposed environment and config files with secrets', platform: 'google' },
  { id: 'config-2', name: 'Web Server Configs', template: 'site:{target} ext:conf | ext:cnf intext:"server {" | intext:"<VirtualHost" | intext:"DocumentRoot"', category: 'config-files', risk: 'high', description: 'Find exposed web server configuration files', platform: 'google' },
  { id: 'config-3', name: 'Docker Files', template: 'site:{target} ext:yml | ext:yaml intext:"docker" | intext:"compose" | intext:"services:" | filename:Dockerfile', category: 'config-files', risk: 'high', description: 'Find exposed Docker configuration files', platform: 'google' },
  { id: 'config-4', name: 'SSH & SSL Keys', template: 'site:{target} ext:pem | ext:key | ext:ppk | ext:pub intext:"PRIVATE KEY" | intext:"RSA"', category: 'config-files', risk: 'critical', description: 'Find exposed private keys and certificates', platform: 'google' },
  { id: 'config-5', name: 'AWS Configuration', template: 'site:{target} ext:json | ext:yml intext:"aws_access_key_id" | intext:"aws_secret_access_key"', category: 'config-files', risk: 'critical', description: 'Find exposed AWS credentials', platform: 'google' },
  { id: 'config-6', name: 'Firebase Config', template: 'site:{target} intext:"firebaseConfig" | intext:"apiKey" intext:"authDomain" ext:js | ext:json', category: 'config-files', risk: 'high', description: 'Find exposed Firebase configuration', platform: 'google' },
  { id: 'config-7', name: 'wp-config.php', template: 'site:{target} inurl:"wp-config" | inurl:"wp-config.php" | inurl:"wp-config.bak" | inurl:"wp-config.txt"', category: 'config-files', risk: 'critical', description: 'Find exposed WordPress configuration files', platform: 'google' },
  { id: 'config-8', name: '.env on GitHub', template: '"{target}" filename:.env "DB_PASSWORD" OR "API_KEY" OR "SECRET_KEY" OR "AWS_SECRET"', category: 'config-files', risk: 'critical', description: 'Find .env files with secrets on GitHub', platform: 'github' },
  { id: 'config-9', name: 'Kubernetes Configs', template: '"{target}" filename:kubeconfig OR filename:kube/config extension:yml OR extension:yaml', category: 'config-files', risk: 'critical', description: 'Find Kubernetes config files on GitHub', platform: 'github' },

  // Database Dumps
  { id: 'db-1', name: 'SQL Dumps', template: 'site:{target} ext:sql intext:"INSERT INTO" | intext:"CREATE TABLE" | intext:"DROP TABLE"', category: 'database-dumps', risk: 'critical', description: 'Find exposed SQL database dump files', platform: 'google' },
  { id: 'db-2', name: 'CSV Data Exports', template: 'site:{target} ext:csv intext:"email" | intext:"password" | intext:"username" | intext:"phone"', category: 'database-dumps', risk: 'high', description: 'Find exported CSV files with sensitive data', platform: 'google' },
  { id: 'db-3', name: 'JSON Data Files', template: 'site:{target} ext:json intext:"password" | intext:"token" | intext:"secret" | intext:"credentials"', category: 'database-dumps', risk: 'high', description: 'Find JSON files containing sensitive data', platform: 'google' },
  { id: 'db-4', name: 'XML Data Exports', template: 'site:{target} ext:xml intext:"<password" | intext:"<user" | intext:"<email" | intext:"<credentials"', category: 'database-dumps', risk: 'high', description: 'Find XML files with sensitive data', platform: 'google' },
  { id: 'db-5', name: 'Redis/Mongo Dumps', template: 'site:{target} ext:rdb | ext:bson | ext:dump inurl:"backup" | inurl:"dump"', category: 'database-dumps', risk: 'critical', description: 'Find Redis/MongoDB dump files', platform: 'google' },

  // Backup Files
  { id: 'backup-1', name: 'Archive Backups', template: 'site:{target} ext:bak | ext:old | ext:backup | ext:zip | ext:tar | ext:gz | ext:rar inurl:"backup" | inurl:"bak" | inurl:"old"', category: 'backup-files', risk: 'high', description: 'Find backup archive files', platform: 'google' },
  { id: 'backup-2', name: 'Source Code Backups', template: 'site:{target} ext:tar.gz | ext:zip inurl:"www" | inurl:"html" | inurl:"htdocs" | inurl:"src"', category: 'backup-files', risk: 'critical', description: 'Find compressed source code backups', platform: 'google' },
  { id: 'backup-3', name: 'Database Backups', template: 'site:{target} ext:sql.gz | ext:sql.bz2 | ext:sql.zip | ext:bak intext:"mysql" | intext:"database"', category: 'backup-files', risk: 'critical', description: 'Find compressed database backup files', platform: 'google' },
  { id: 'backup-4', name: 'Config Backups', template: 'site:{target} ext:bak | ext:old | ext:orig | ext:save | ext:swp | ext:swo inurl:"config" | inurl:"settings"', category: 'backup-files', risk: 'high', description: 'Find backup copies of configuration files', platform: 'google' },
  { id: 'backup-5', name: 'Editor Swap Files', template: 'site:{target} ext:swp | ext:swo | ext:~ | inurl:".bak" | inurl:".old"', category: 'backup-files', risk: 'medium', description: 'Find editor swap/temp files with source code', platform: 'google' },

  // Log Files
  { id: 'log-1', name: 'Application Logs', template: 'site:{target} ext:log | ext:logs intext:"error" | intext:"warning" | intext:"fatal" | intext:"exception"', category: 'log-files', risk: 'high', description: 'Find exposed application log files', platform: 'google' },
  { id: 'log-2', name: 'Access Logs', template: 'site:{target} ext:log intext:"GET /" | intext:"POST /" | intext:"200 OK" | intext:"404"', category: 'log-files', risk: 'medium', description: 'Find exposed web server access logs', platform: 'google' },
  { id: 'log-3', name: 'Debug Output', template: 'site:{target} intext:"Stack Trace" | intext:"Traceback" | intext:"Debug Mode" | intext:"SQLSTATE"', category: 'log-files', risk: 'high', description: 'Find debug output and stack traces', platform: 'google' },
  { id: 'log-4', name: 'Error Logs', template: 'site:{target} inurl:"error_log" | inurl:"error.log" | inurl:"debug.log" | inurl:"laravel.log"', category: 'log-files', risk: 'high', description: 'Find specific error log files', platform: 'google' },
  { id: 'log-5', name: 'Email Logs', template: 'site:{target} ext:log intext:"SMTP" | intext:"mail" | intext:"@" intext:"password" | intext:"auth"', category: 'log-files', risk: 'high', description: 'Find email/SMTP log files with credentials', platform: 'google' },

  // Sensitive Directories
  { id: 'dir-1', name: 'Directory Listing', template: 'site:{target} intitle:"Index of /" | intitle:"Directory listing for /"', category: 'sensitive-dirs', risk: 'medium', description: 'Find open directory listings', platform: 'google' },
  { id: 'dir-2', name: 'Backup Directories', template: 'site:{target} intitle:"Index of" inurl:"/backup" | inurl:"/bak" | inurl:"/old" | inurl:"/archive"', category: 'sensitive-dirs', risk: 'high', description: 'Find directory listings of backup folders', platform: 'google' },
  { id: 'dir-3', name: 'Hidden Files', template: 'site:{target} inurl:"/.htaccess" | inurl:"/.htpasswd" | inurl:"/.DS_Store" | inurl:"/.npmrc"', category: 'sensitive-dirs', risk: 'high', description: 'Find exposed hidden/dot files', platform: 'google' },
  { id: 'dir-4', name: 'Upload Directories', template: 'site:{target} intitle:"Index of" inurl:"/uploads" | inurl:"/files" | inurl:"/documents" | inurl:"/images"', category: 'sensitive-dirs', risk: 'medium', description: 'Find open upload directories', platform: 'google' },
  { id: 'dir-5', name: 'Temp Directories', template: 'site:{target} intitle:"Index of" inurl:"/tmp" | inurl:"/temp" | inurl:"/cache" | inurl:"/private"', category: 'sensitive-dirs', risk: 'high', description: 'Find temporary and cache directories', platform: 'google' },
  { id: 'dir-6', name: 'CGI-BIN', template: 'site:{target} inurl:"/cgi-bin/" | intitle:"Index of" "/cgi-bin"', category: 'sensitive-dirs', risk: 'medium', description: 'Find CGI-BIN directories (Shellshock potential)', platform: 'google' },
  { id: 'dir-7', name: 'Development Paths', template: 'site:{target} inurl:"/dev" | inurl:"/staging" | inurl:"/test" | inurl:"/debug" | inurl:"/beta"', category: 'sensitive-dirs', risk: 'high', description: 'Find development/staging environments', platform: 'google' },

  // API Keys & Tokens
  { id: 'api-1', name: 'API Keys in JS', template: 'site:{target} ext:js intext:"apiKey" | intext:"api_key" | intext:"apiSecret" | intext:"client_secret"', category: 'api-keys', risk: 'critical', description: 'Find API keys exposed in JavaScript files', platform: 'google' },
  { id: 'api-2', name: 'AWS Keys', template: 'site:{target} intext:"AKIA" | intext:"aws_access_key_id" | intext:"aws_secret_access_key"', category: 'api-keys', risk: 'critical', description: 'Find exposed AWS access keys', platform: 'google' },
  { id: 'api-3', name: 'OAuth Tokens', template: 'site:{target} intext:"access_token" | intext:"bearer" | intext:"oauth_token" | intext:"refresh_token" ext:json | ext:js | ext:log', category: 'api-keys', risk: 'critical', description: 'Find exposed OAuth/bearer tokens', platform: 'google' },
  { id: 'api-4', name: 'Stripe Keys', template: 'site:{target} intext:"sk_live_" | intext:"pk_live_" | intext:"sk_test_" | intext:"rk_live_"', category: 'api-keys', risk: 'critical', description: 'Find exposed Stripe API keys', platform: 'google' },
  { id: 'api-5', name: 'JWT Tokens', template: 'site:{target} intext:"eyJ" intext:"." ext:json | ext:log | ext:txt', category: 'api-keys', risk: 'high', description: 'Find exposed JWT tokens', platform: 'google' },
  { id: 'api-6', name: 'GitHub Tokens', template: '"{target}" "ghp_" OR "gho_" OR "github_pat_" OR "GITHUB_TOKEN"', category: 'api-keys', risk: 'critical', description: 'Find GitHub personal access tokens', platform: 'github' },
  { id: 'api-7', name: 'Slack Tokens', template: '"{target}" "xoxb-" OR "xoxp-" OR "xapp-" OR "xoxa-"', category: 'api-keys', risk: 'critical', description: 'Find exposed Slack tokens', platform: 'github' },
  { id: 'api-8', name: 'Google API Keys', template: '"{target}" "AIza" filename:.env OR filename:.js OR filename:.json', category: 'api-keys', risk: 'high', description: 'Find exposed Google API keys', platform: 'github' },

  // Git Exposure
  { id: 'git-1', name: '.git Directory', template: 'site:{target} inurl:"/.git" | inurl:"/.git/config" | inurl:"/.git/HEAD"', category: 'git-exposure', risk: 'critical', description: 'Find exposed .git directories allowing source code download', platform: 'google' },
  { id: 'git-2', name: '.gitignore Files', template: 'site:{target} inurl:".gitignore" | ext:gitignore', category: 'git-exposure', risk: 'medium', description: 'Find .gitignore files revealing project structure', platform: 'google' },
  { id: 'git-3', name: '.svn Exposure', template: 'site:{target} inurl:"/.svn" | inurl:"/.svn/entries" | inurl:"/.svn/wc.db"', category: 'git-exposure', risk: 'critical', description: 'Find exposed SVN repository data', platform: 'google' },
  { id: 'git-4', name: 'Source Maps', template: 'site:{target} ext:map | inurl:".js.map" | inurl:".css.map"', category: 'git-exposure', risk: 'medium', description: 'Find JavaScript/CSS source maps revealing original source', platform: 'google' },
  { id: 'git-5', name: 'Composer/NPM Files', template: 'site:{target} inurl:"composer.json" | inurl:"package.json" | inurl:"Gemfile" | inurl:"requirements.txt"', category: 'git-exposure', risk: 'low', description: 'Find dependency files revealing tech stack', platform: 'google' },
  { id: 'git-6', name: 'Private Repos Code', template: '"{target}" password OR secret OR token filename:.env OR filename:.yml OR filename:.config', category: 'git-exposure', risk: 'critical', description: 'Search for accidentally committed secrets on GitHub', platform: 'github' },

  // Open Redirects
  { id: 'redir-1', name: 'Redirect Parameters', template: 'site:{target} inurl:"redirect=" | inurl:"url=" | inurl:"next=" | inurl:"return=" | inurl:"returnUrl=" | inurl:"goto="', category: 'open-redirects', risk: 'medium', description: 'Find URL redirect parameters for open redirect testing', platform: 'google' },
  { id: 'redir-2', name: 'Login Redirects', template: 'site:{target} inurl:"login" inurl:"redirect" | inurl:"return" | inurl:"next" | inurl:"continue"', category: 'open-redirects', risk: 'medium', description: 'Find login pages with redirect parameters', platform: 'google' },
  { id: 'redir-3', name: 'OAuth Redirects', template: 'site:{target} inurl:"redirect_uri=" | inurl:"callback=" | inurl:"oauth"', category: 'open-redirects', risk: 'high', description: 'Find OAuth callback endpoints for redirect manipulation', platform: 'google' },
  { id: 'redir-4', name: 'Link Shorteners', template: 'site:{target} inurl:"/go/" | inurl:"/out/" | inurl:"/link/" | inurl:"/click/" | inurl:"/r/"', category: 'open-redirects', risk: 'medium', description: 'Find internal link redirect endpoints', platform: 'google' },

  // SSRF
  { id: 'ssrf-1', name: 'URL Fetch Parameters', template: 'site:{target} inurl:"url=" | inurl:"uri=" | inurl:"src=" | inurl:"source=" | inurl:"link=" | inurl:"href="', category: 'ssrf', risk: 'high', description: 'Find URL parameters that may fetch external resources', platform: 'google' },
  { id: 'ssrf-2', name: 'Proxy/Fetch Pages', template: 'site:{target} inurl:"proxy" | inurl:"fetch" | inurl:"request" | inurl:"curl" | inurl:"wget"', category: 'ssrf', risk: 'high', description: 'Find proxy or URL fetching endpoints', platform: 'google' },
  { id: 'ssrf-3', name: 'PDF/Image Generators', template: 'site:{target} inurl:"pdf" inurl:"url=" | inurl:"generate" inurl:"url=" | inurl:"screenshot" inurl:"url="', category: 'ssrf', risk: 'high', description: 'Find PDF/image generators that accept URLs (SSRF targets)', platform: 'google' },
  { id: 'ssrf-4', name: 'Webhook Endpoints', template: 'site:{target} inurl:"webhook" | inurl:"callback" | inurl:"notify" | inurl:"ping"', category: 'ssrf', risk: 'medium', description: 'Find webhook endpoints for SSRF testing', platform: 'google' },

  // IoT / Cameras
  { id: 'iot-1', name: 'IP Cameras', template: 'site:{target} inurl:"/view/view.shtml" | intitle:"Live View / - AXIS" | inurl:"/mjpg/video.mjpg" | intitle:"Network Camera"', category: 'iot-cameras', risk: 'high', description: 'Find exposed IP cameras', platform: 'google' },
  { id: 'iot-2', name: 'Webcam Panels', template: 'site:{target} intitle:"webcamXP" | intitle:"Yawcam" | intitle:"webcam 7" | inurl:"/view/index.shtml"', category: 'iot-cameras', risk: 'high', description: 'Find webcam software panels', platform: 'google' },
  { id: 'iot-3', name: 'IoT Dashboards', template: 'site:{target} intitle:"IoT" | intitle:"Smart Home" | intitle:"Home Assistant" | intitle:"OpenHAB"', category: 'iot-cameras', risk: 'medium', description: 'Find IoT management dashboards', platform: 'google' },
  { id: 'iot-4', name: 'Shodan IoT Search', template: 'hostname:{target} port:554,8080,8443,80 has_screenshot:true', category: 'iot-cameras', risk: 'high', description: 'Find IoT devices with screenshots via Shodan', platform: 'shodan' },
  { id: 'iot-5', name: 'Printer Panels', template: 'site:{target} intitle:"HP" inurl:"hp/device/" | intitle:"Printer" inurl:"status" | intitle:"RICOH"', category: 'iot-cameras', risk: 'medium', description: 'Find exposed printer management panels', platform: 'google' },

  // Document Leaks
  { id: 'doc-1', name: 'Confidential Documents', template: 'site:{target} ext:pdf | ext:doc | ext:docx intext:"confidential" | intext:"internal use only" | intext:"not for distribution"', category: 'document-leaks', risk: 'high', description: 'Find confidential documents', platform: 'google' },
  { id: 'doc-2', name: 'Financial Documents', template: 'site:{target} ext:pdf | ext:xls | ext:xlsx intext:"financial" | intext:"budget" | intext:"salary" | intext:"invoice"', category: 'document-leaks', risk: 'high', description: 'Find financial documents and spreadsheets', platform: 'google' },
  { id: 'doc-3', name: 'Employee Lists', template: 'site:{target} ext:xls | ext:xlsx | ext:csv intext:"employee" | intext:"staff" | intext:"personnel" | intext:"SSN"', category: 'document-leaks', risk: 'critical', description: 'Find employee lists and PII', platform: 'google' },
  { id: 'doc-4', name: 'Network Documentation', template: 'site:{target} ext:pdf | ext:doc | ext:xlsx intext:"network diagram" | intext:"topology" | intext:"infrastructure" | intext:"IP range"', category: 'document-leaks', risk: 'high', description: 'Find network documentation and diagrams', platform: 'google' },
  { id: 'doc-5', name: 'Presentations', template: 'site:{target} ext:ppt | ext:pptx | ext:odp intext:"confidential" | intext:"internal" | intext:"roadmap" | intext:"strategy"', category: 'document-leaks', risk: 'medium', description: 'Find internal presentations and strategy docs', platform: 'google' },
  { id: 'doc-6', name: 'Resumes/CVs', template: 'site:{target} ext:pdf | ext:doc intext:"resume" | intext:"curriculum vitae" | intext:"CV"', category: 'document-leaks', risk: 'medium', description: 'Find resumes revealing employee info and tech skills', platform: 'google' },

  // Email Harvesting
  { id: 'email-1', name: 'Email Addresses', template: 'site:{target} intext:"@{target}" ext:txt | ext:csv | ext:xls', category: 'email-harvest', risk: 'medium', description: 'Find files containing email addresses', platform: 'google' },
  { id: 'email-2', name: 'Contact Pages', template: 'site:{target} inurl:"contact" | inurl:"staff" | inurl:"team" | inurl:"about" intext:"@{target}"', category: 'email-harvest', risk: 'low', description: 'Find contact pages with email addresses', platform: 'google' },
  { id: 'email-3', name: 'Mailing Lists', template: 'site:{target} inurl:"mailman/listinfo" | inurl:"lists" | intext:"mailing list" | intext:"subscribe"', category: 'email-harvest', risk: 'low', description: 'Find mailing list archives with email addresses', platform: 'google' },
  { id: 'email-4', name: 'Email in Documents', template: 'site:{target} ext:pdf | ext:doc intext:"@{target}" intext:"phone" | intext:"tel"', category: 'email-harvest', risk: 'medium', description: 'Find documents with email addresses and phone numbers', platform: 'google' },

  // Cloud Storage
  { id: 'cloud-1', name: 'AWS S3 Buckets', template: 'site:s3.amazonaws.com "{target}" | site:s3.amazonaws.com inurl:"{target}"', category: 'cloud-storage', risk: 'high', description: 'Find AWS S3 buckets associated with target', platform: 'google' },
  { id: 'cloud-2', name: 'Azure Blob Storage', template: 'site:blob.core.windows.net "{target}" | site:blob.core.windows.net inurl:"{target}"', category: 'cloud-storage', risk: 'high', description: 'Find Azure Blob storage containers', platform: 'google' },
  { id: 'cloud-3', name: 'GCP Storage', template: 'site:storage.googleapis.com "{target}" | site:storage.cloud.google.com "{target}"', category: 'cloud-storage', risk: 'high', description: 'Find Google Cloud Storage buckets', platform: 'google' },
  { id: 'cloud-4', name: 'Firebase Databases', template: 'site:firebaseio.com "{target}" | site:firebaseio.com inurl:"{target}"', category: 'cloud-storage', risk: 'critical', description: 'Find Firebase databases associated with target', platform: 'google' },
  { id: 'cloud-5', name: 'DigitalOcean Spaces', template: 'site:digitaloceanspaces.com "{target}" | inurl:"{target}.digitaloceanspaces.com"', category: 'cloud-storage', risk: 'high', description: 'Find DigitalOcean Spaces storage', platform: 'google' },

  // WordPress
  { id: 'wp-1', name: 'WP Config', template: 'site:{target} inurl:"wp-config" | inurl:"wp-config.php.bak" | inurl:"wp-config.txt"', category: 'wordpress', risk: 'critical', description: 'Find exposed WordPress configuration', platform: 'google' },
  { id: 'wp-2', name: 'WP Debug Mode', template: 'site:{target} inurl:"wp-content/debug.log" | intext:"WordPress database error"', category: 'wordpress', risk: 'high', description: 'Find WordPress debug logs and errors', platform: 'google' },
  { id: 'wp-3', name: 'WP User Enumeration', template: 'site:{target} inurl:"?author=1" | inurl:"/wp-json/wp/v2/users"', category: 'wordpress', risk: 'medium', description: 'Find WordPress user enumeration endpoints', platform: 'google' },
  { id: 'wp-4', name: 'WP Plugin Files', template: 'site:{target} inurl:"/wp-content/plugins/" ext:php | ext:txt | ext:md', category: 'wordpress', risk: 'medium', description: 'Find WordPress plugin files and readmes', platform: 'google' },
  { id: 'wp-5', name: 'WP Upload Dir', template: 'site:{target} intitle:"Index of" inurl:"/wp-content/uploads/"', category: 'wordpress', risk: 'medium', description: 'Find open WordPress upload directories', platform: 'google' },
  { id: 'wp-6', name: 'WP XML-RPC', template: 'site:{target} inurl:"xmlrpc.php" intitle:"XML-RPC"', category: 'wordpress', risk: 'high', description: 'Find WordPress XML-RPC endpoints (brute force target)', platform: 'google' },

  // Technology Detection
  { id: 'tech-1', name: 'PHP Info Pages', template: 'site:{target} inurl:"phpinfo.php" | intitle:"phpinfo()" | ext:php intext:"PHP Version"', category: 'technology-detect', risk: 'medium', description: 'Find PHP info pages revealing server details', platform: 'google' },
  { id: 'tech-2', name: 'Server Status', template: 'site:{target} inurl:"/server-status" | inurl:"/server-info" | intitle:"Apache Status"', category: 'technology-detect', risk: 'high', description: 'Find Apache server status pages', platform: 'google' },
  { id: 'tech-3', name: 'Swagger/API Docs', template: 'site:{target} inurl:"/swagger" | inurl:"/api-docs" | inurl:"/openapi" | intitle:"Swagger UI"', category: 'technology-detect', risk: 'medium', description: 'Find API documentation endpoints', platform: 'google' },
  { id: 'tech-4', name: 'GraphQL Endpoints', template: 'site:{target} inurl:"/graphql" | inurl:"/graphiql" | inurl:"/playground"', category: 'technology-detect', risk: 'medium', description: 'Find GraphQL introspection endpoints', platform: 'google' },
  { id: 'tech-5', name: 'Version Control', template: 'site:{target} inurl:"CHANGELOG" | inurl:"VERSION" | inurl:"RELEASE" ext:md | ext:txt', category: 'technology-detect', risk: 'low', description: 'Find changelog/version files revealing software versions', platform: 'google' },
  { id: 'tech-6', name: 'Robots.txt Secrets', template: 'site:{target} inurl:"robots.txt" intext:"Disallow:" intext:"/admin" | intext:"/secret" | intext:"/private"', category: 'technology-detect', risk: 'low', description: 'Find robots.txt revealing hidden paths', platform: 'google' },
  { id: 'tech-7', name: 'Shodan Host Info', template: 'hostname:{target}', category: 'technology-detect', risk: 'medium', description: 'Discover services and open ports on target', platform: 'shodan' },
  { id: 'tech-8', name: 'Shodan SSL Certs', template: 'ssl.cert.subject.cn:"{target}"', category: 'technology-detect', risk: 'low', description: 'Find hosts with SSL certificates for target domain', platform: 'shodan' },
  { id: 'tech-9', name: 'Shodan Vuln Scan', template: 'hostname:{target} vuln:CVE-', category: 'technology-detect', risk: 'critical', description: 'Find hosts with known vulnerabilities via Shodan', platform: 'shodan' },
];

export const getDorksByCategory = (category: DorkCategory) =>
  dorks.filter(d => d.category === category);

export const getDorksByRisk = (risk: RiskLevel) =>
  dorks.filter(d => d.risk === risk);

export const getDorksByPlatform = (platform: 'google' | 'shodan' | 'github') =>
  dorks.filter(d => d.platform === platform);

export const generateDorkQuery = (dork: Dork, target: string): string =>
  dork.template.replace(/\{target\}/g, target);

export const getDorkSearchUrl = (dork: Dork, target: string): string => {
  const query = generateDorkQuery(dork, target);
  switch (dork.platform) {
    case 'google':
      return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    case 'shodan':
      return `https://www.shodan.io/search?query=${encodeURIComponent(query)}`;
    case 'github':
      return `https://github.com/search?q=${encodeURIComponent(query)}&type=code`;
  }
};
