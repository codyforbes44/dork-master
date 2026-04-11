import { useState } from 'react';
import { Radar, Crosshair, Download, Search, ExternalLink, Loader2, FolderOpen } from 'lucide-react';
import { useWorkspaceStore } from '@/hooks/useWorkspace';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { useTargetStore } from '@/hooks/useTarget';

interface CrtShResult {
  issuer_ca_id: number;
  issuer_name: string;
  common_name: string;
  name_value: string;
  not_before: string;
  not_after: string;
  serial_number: string;
}

export default function SubdomainFinder() {
  const { target, setTarget, addRecentTarget } = useTargetStore();
  const [results, setResults] = useState<CrtShResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const findSubdomains = async () => {
    if (!target.trim()) {
      toast({ title: 'No target set', description: 'Enter a domain first', variant: 'destructive' });
      return;
    }
    addRecentTarget(target.trim());
    setLoading(true);
    setSearched(true);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const fnUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/crtsh-proxy?domain=${encodeURIComponent(target.trim())}`;
      const res = await fetch(fnUrl, {
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) {
        const errText = await res.text().catch(() => 'Unknown error');
        throw new Error(`Request failed (${res.status}): ${errText}`);
      }
      const data: CrtShResult[] = await res.json();
      const seen = new Set<string>();
      const unique = data.filter(r => {
        const key = r.name_value.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      setResults(unique.sort((a, b) => a.name_value.localeCompare(b.name_value)));
      toast({ title: 'Scan complete', description: `Found ${unique.length} unique subdomains` });
    } catch (err) {
      const message = err instanceof DOMException && err.name === 'AbortError'
        ? 'Request timed out after 15 seconds. Try again.'
        : 'Failed to query crt.sh. Try again.';
      toast({ title: 'Error', description: message, variant: 'destructive' });
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const header = 'subdomain,discovered_at\n';
    const rows = results.map(r => `"${r.name_value}","${r.not_before}"`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subdomains_${target}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const dorkSubdomain = (subdomain: string) => {
    const q = encodeURIComponent(`site:${subdomain}`);
    window.open(`https://www.google.com/search?q=${q}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Radar className="h-6 w-6 text-warning" />
          Subdomain Finder
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Discover subdomains via Certificate Transparency logs (crt.sh).</p>
      </div>

      <Card className="border-warning/20">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Crosshair className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-warning" />
              <Input
                className="pl-10 bg-secondary/50 border-border font-mono text-sm"
                placeholder="Enter target domain (e.g., example.com)"
                value={target}
                onChange={e => setTarget(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && findSubdomains()}
              />
            </div>
            <Button onClick={findSubdomains} disabled={loading} className="bg-warning text-warning-foreground hover:bg-warning/90">
              {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Radar className="h-4 w-4 mr-2" />}
              {loading ? 'Scanning...' : 'Find Subdomains'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {searched && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs">
              {results.length} subdomains found
            </Badge>
            {results.length > 0 && (
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={exportCSV}>
                <Download className="h-3 w-3 mr-1" /> Export CSV
              </Button>
            )}
          </div>

          {results.length > 0 && (
            <Card>
              <div className="max-h-[600px] overflow-auto scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Subdomain</TableHead>
                      <TableHead className="text-xs">Issuer</TableHead>
                      <TableHead className="text-xs">Valid From</TableHead>
                      <TableHead className="text-xs">Valid To</TableHead>
                      <TableHead className="text-xs w-20">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((r, i) => (
                      <TableRow key={i} className="hover:bg-secondary/30">
                        <TableCell className="font-mono text-xs text-accent">{r.name_value}</TableCell>
                        <TableCell className="text-xs text-muted-foreground truncate max-w-[200px]">{r.issuer_name}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.not_before}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.not_after}</TableCell>
                        <TableCell className="flex gap-1">
                          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => dorkSubdomain(r.name_value)} aria-label="Search subdomain">
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-6 w-6" aria-label="Save to workspace" onClick={() => {
                            useWorkspaceStore.getState().addFinding({
                              source: 'subdomain-finder',
                              title: r.name_value,
                              detail: `Subdomain: ${r.name_value}\nIssuer: ${r.issuer_name}\nValid: ${r.not_before} → ${r.not_after}`,
                              target: target,
                              meta: { issuer: r.issuer_name },
                            });
                            toast({ title: 'Saved!', description: 'Subdomain saved to workspace' });
                          }}>
                            <FolderOpen className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}

          {results.length === 0 && !loading && (
            <Card className="border-border">
              <CardContent className="p-12 text-center">
                <Radar className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">No subdomains found for this domain.</p>
                <p className="text-xs text-muted-foreground mt-1">Try a different domain or check the spelling.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
