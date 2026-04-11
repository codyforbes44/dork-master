import { BookOpen, Copy } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { googleOperators, shodanFilters, fileExtensions } from '@/data/operators';

function CopyButton({ text }: { text: string }) {
  return (
    <Button
      size="icon"
      variant="ghost"
      className="h-6 w-6"
      onClick={() => {
        navigator.clipboard.writeText(text);
        toast({ title: 'Copied!', description: 'Copied to clipboard' });
      }}
    >
      <Copy className="h-3 w-3" />
    </Button>
  );
}

export default function CheatSheet() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-info" />
          Cheat Sheet & Reference
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Quick reference for dorking operators, Shodan filters, and file types.</p>
      </div>

      <Tabs defaultValue="google" className="w-full">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="google">Google Operators</TabsTrigger>
          <TabsTrigger value="shodan">Shodan Filters</TabsTrigger>
          <TabsTrigger value="files">File Extensions</TabsTrigger>
          <TabsTrigger value="tips">Recon Tips</TabsTrigger>
        </TabsList>

        <TabsContent value="google">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Google Search Operators</CardTitle>
              <CardDescription className="text-xs">Advanced operators for Google dorking queries</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs w-36">Operator</TableHead>
                    <TableHead className="text-xs">Description</TableHead>
                    <TableHead className="text-xs">Example</TableHead>
                    <TableHead className="text-xs w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {googleOperators.map(op => (
                    <TableRow key={op.operator}>
                      <TableCell className="font-mono text-xs text-primary font-medium">{op.operator}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{op.description}</TableCell>
                      <TableCell className="font-mono text-xs text-accent">{op.example}</TableCell>
                      <TableCell><CopyButton text={op.example} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shodan">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Shodan Search Filters</CardTitle>
              <CardDescription className="text-xs">Filters for Shodan internet device search</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs w-48">Filter</TableHead>
                    <TableHead className="text-xs">Description</TableHead>
                    <TableHead className="text-xs">Example</TableHead>
                    <TableHead className="text-xs w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shodanFilters.map(op => (
                    <TableRow key={op.operator}>
                      <TableCell className="font-mono text-xs text-risk-critical font-medium">{op.operator}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{op.description}</TableCell>
                      <TableCell className="font-mono text-xs text-accent">{op.example}</TableCell>
                      <TableCell><CopyButton text={op.example} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">File Extensions Reference</CardTitle>
              <CardDescription className="text-xs">Common file types to target during recon</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs w-32">Extension</TableHead>
                    <TableHead className="text-xs">Type</TableHead>
                    <TableHead className="text-xs">Why It Matters</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fileExtensions.map(f => (
                    <TableRow key={f.ext}>
                      <TableCell className="font-mono text-xs text-warning font-medium">.{f.ext}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{f.desc}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{f.risk}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tips">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-primary">🎯 Effective Dorking Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>• <strong className="text-foreground">Start broad, narrow down.</strong> Begin with <code className="font-mono text-accent">site:target.com</code> to see what's indexed, then add specific operators.</p>
                <p>• <strong className="text-foreground">Combine operators.</strong> Chain multiple operators: <code className="font-mono text-accent">site:target.com inurl:admin filetype:php</code></p>
                <p>• <strong className="text-foreground">Use exclusions.</strong> Remove noise with <code className="font-mono text-accent">-www -blog -support</code></p>
                <p>• <strong className="text-foreground">Check subdomains separately.</strong> Each subdomain may have different security posture.</p>
                <p>• <strong className="text-foreground">Look for dev/staging.</strong> Often less secured: <code className="font-mono text-accent">site:*.target.com inurl:dev | staging | test</code></p>
                <p>• <strong className="text-foreground">Time-based filtering.</strong> Use <code className="font-mono text-accent">before:</code> and <code className="font-mono text-accent">after:</code> to find recently indexed pages.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-accent">🔒 Responsible Disclosure</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>• <strong className="text-foreground">Always get authorization.</strong> Only test systems you have permission to assess.</p>
                <p>• <strong className="text-foreground">Document everything.</strong> Keep detailed logs of what you find and how.</p>
                <p>• <strong className="text-foreground">Report responsibly.</strong> Use the target's bug bounty program or security contact.</p>
                <p>• <strong className="text-foreground">Don't exploit.</strong> Finding a vulnerability doesn't mean you should exploit it.</p>
                <p>• <strong className="text-foreground">Protect data.</strong> If you find exposed PII, report it immediately and don't download/share it.</p>
                <p>• <strong className="text-foreground">Know the law.</strong> Familiarize yourself with local computer security laws (CFAA, CMA, etc.).</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-warning">⚡ Recon Methodology</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p><strong className="text-foreground">1. Passive Recon:</strong> Google dorks, certificate transparency, DNS records, WHOIS</p>
                <p><strong className="text-foreground">2. Subdomain Enum:</strong> crt.sh, DNS brute force, web archives</p>
                <p><strong className="text-foreground">3. Tech Fingerprint:</strong> Identify frameworks, servers, and versions</p>
                <p><strong className="text-foreground">4. Content Discovery:</strong> Hidden dirs, backup files, config files</p>
                <p><strong className="text-foreground">5. Vulnerability Check:</strong> Known CVEs, misconfigurations, exposed data</p>
                <p><strong className="text-foreground">6. Reporting:</strong> Document findings with evidence and recommendations</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-risk-critical">🛡️ Common Misconfigurations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>• <strong className="text-foreground">Directory listing enabled</strong> — Exposes file structure</p>
                <p>• <strong className="text-foreground">.git exposed</strong> — Full source code download</p>
                <p>• <strong className="text-foreground">.env files public</strong> — Database credentials, API keys</p>
                <p>• <strong className="text-foreground">phpinfo() accessible</strong> — Server configuration details</p>
                <p>• <strong className="text-foreground">Debug mode in production</strong> — Stack traces, internal paths</p>
                <p>• <strong className="text-foreground">Default credentials</strong> — Admin panels with default passwords</p>
                <p>• <strong className="text-foreground">Backup files in webroot</strong> — .bak, .old, .zip containing source</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
