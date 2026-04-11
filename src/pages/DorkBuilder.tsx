import { useState } from 'react';
import { Wrench, Plus, Trash2, Copy, ExternalLink, Download, Upload, Save, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useTargetStore } from '@/hooks/useTarget';
import { useFavoritesStore } from '@/hooks/useFavorites';
import { useRunHistoryStore } from '@/hooks/useRunHistory';

interface CustomDork {
  id: string;
  name: string;
  query: string;
  createdAt: number;
}

const operators = [
  { op: 'site:', desc: 'Restrict to domain' },
  { op: 'inurl:', desc: 'Search in URL' },
  { op: 'intitle:', desc: 'Search in title' },
  { op: 'intext:', desc: 'Search in body' },
  { op: 'filetype:', desc: 'File extension' },
  { op: 'ext:', desc: 'File extension (alt)' },
  { op: 'cache:', desc: 'Cached version' },
  { op: 'before:', desc: 'Results before date' },
  { op: 'after:', desc: 'Results after date' },
  { op: 'related:', desc: 'Related sites' },
  { op: 'link:', desc: 'Pages linking to' },
  { op: '""', desc: 'Exact phrase' },
  { op: '-', desc: 'Exclude term' },
  { op: '|', desc: 'OR operator' },
  { op: '*', desc: 'Wildcard' },
];

type Platform = 'google' | 'bing' | 'github' | 'shodan' | 'censys';

const platformConfig: Record<Platform, { label: string; buildUrl: (q: string) => string }> = {
  google: {
    label: 'Google',
    buildUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  },
  bing: {
    label: 'Bing',
    buildUrl: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
  },
  github: {
    label: 'GitHub',
    buildUrl: (q) => `https://github.com/search?q=${encodeURIComponent(q)}&type=code`,
  },
  shodan: {
    label: 'Shodan',
    buildUrl: (q) => `https://www.shodan.io/search?query=${encodeURIComponent(q)}`,
  },
  censys: {
    label: 'Censys',
    buildUrl: (q) => `https://search.censys.io/search?resource=hosts&sort=RELEVANCE&per_page=25&virtual_hosts=EXCLUDE&q=${encodeURIComponent(q)}`,
  },
};

export default function DorkBuilder() {
  const { target } = useTargetStore();
  const [query, setQuery] = useState('');
  const [dorkName, setDorkName] = useState('');
  const [platform, setPlatform] = useState<Platform>('google');
  const [savedDorks, setSavedDorks] = useLocalStorage<CustomDork[]>('customDorks', []);

  const addOperator = (op: string) => {
    if (op === '""') {
      setQuery(prev => prev + '""');
    } else {
      setQuery(prev => prev + op);
    }
  };

  const saveDork = () => {
    if (!query.trim()) {
      toast({ title: 'Empty query', description: 'Enter a dork query first', variant: 'destructive' });
      return;
    }
    const name = dorkName.trim() || `Custom Dork ${savedDorks.length + 1}`;
    setSavedDorks(prev => [...prev, { id: crypto.randomUUID(), name, query: query.trim(), createdAt: Date.now() }]);
    setDorkName('');
    toast({ title: 'Saved!', description: `"${name}" added to collection` });
  };

  const deleteDork = (id: string) => {
    setSavedDorks(prev => prev.filter(d => d.id !== id));
    toast({ title: 'Deleted', description: 'Dork removed from collection' });
  };

  const copyDork = (q: string) => {
    navigator.clipboard.writeText(q);
    toast({ title: 'Copied!', description: 'Query copied to clipboard' });
  };

  const runDork = (q: string) => {
    const finalQuery = target ? q.replace(/\{target\}/g, target) : q;
    const url = platformConfig[platform].buildUrl(finalQuery);
    useRunHistoryStore.getState().addEntry({ query: finalQuery, target: target || '', url, source: 'dork-builder' });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const exportDorks = () => {
    const blob = new Blob([JSON.stringify(savedDorks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `custom_dorks_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importDorks = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text) as CustomDork[];
        if (!Array.isArray(data)) throw new Error();
        setSavedDorks(prev => [...prev, ...data]);
        toast({ title: 'Imported!', description: `${data.length} dorks imported` });
      } catch {
        toast({ title: 'Invalid file', description: 'Could not parse JSON', variant: 'destructive' });
      }
    };
    input.click();
  };

  const previewQuery = target ? query.replace(/\{target\}/g, target) : query;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Wrench className="h-6 w-6 text-primary" />
          Custom Dork Builder
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Build, save, and manage your own dork queries. Use <code className="font-mono text-accent">{'{target}'}</code> as a placeholder.</p>
      </div>

      {/* Builder */}
      <Card className="border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Query Builder</CardTitle>
          <CardDescription className="text-xs">Click operators to add them, then customize. Select a platform to run your query.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {operators.map(o => (
              <Button key={o.op} size="sm" variant="outline" className="h-7 text-xs font-mono hover:bg-primary/10 hover:border-primary/30" onClick={() => addOperator(o.op)}>
                {o.op} <span className="text-muted-foreground ml-1 font-sans">{o.desc}</span>
              </Button>
            ))}
          </div>

          <div className="flex gap-2 items-center">
            <span className="text-xs text-muted-foreground shrink-0">Platform:</span>
            <Select value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
              <SelectTrigger className="w-40 h-8 text-xs bg-secondary/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(platformConfig).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Textarea
            className="font-mono text-sm bg-secondary/50 min-h-[100px]"
            placeholder='Build your dork query here... e.g., site:{target} inurl:"/admin" filetype:php'
            value={query}
            onChange={e => setQuery(e.target.value)}
          />

          {previewQuery && (
            <div className="bg-secondary/30 rounded-md p-3 border border-border">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Live Preview ({platformConfig[platform].label})</p>
              <code className="text-xs font-mono text-accent break-all">{previewQuery}</code>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Input
              className="flex-1 min-w-[150px] text-sm bg-secondary/50"
              placeholder="Dork name (optional)"
              value={dorkName}
              onChange={e => setDorkName(e.target.value)}
            />
            <Button onClick={saveDork} className="bg-primary text-primary-foreground">
              <Save className="h-4 w-4 mr-2" /> Save
            </Button>
            <Button variant="outline" onClick={() => runDork(query)} disabled={!query.trim()}>
              <ExternalLink className="h-4 w-4 mr-2" /> Run Query
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Saved Collection */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Saved Collection</h2>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="h-8 text-xs" onClick={importDorks}>
              <Upload className="h-3 w-3 mr-1" /> Import
            </Button>
            <Button size="sm" variant="outline" className="h-8 text-xs" onClick={exportDorks} disabled={savedDorks.length === 0}>
              <Download className="h-3 w-3 mr-1" /> Export
            </Button>
          </div>
        </div>

        {savedDorks.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Wrench className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No saved dorks yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Build and save your first custom dork above!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {savedDorks.map(d => (
              <Card key={d.id} className="border-border hover:border-primary/20 transition-all">
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-foreground">{d.name}</span>
                      <code className="text-xs font-mono text-accent block mt-1 break-all">{d.query}</code>
                      <span className="text-[10px] text-muted-foreground mt-1 block">
                        {new Date(d.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => copyDork(d.query)} aria-label="Copy dork">
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => runDork(d.query)} aria-label="Run dork">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteDork(d.id)} aria-label="Delete dork">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
