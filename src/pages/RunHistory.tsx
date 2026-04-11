import { History, ExternalLink, Trash2, Search, Radar, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { useRunHistoryStore } from '@/hooks/useRunHistory';

const sourceIcons: Record<string, typeof Search> = {
  'dork-engine': Search,
  'multi-platform': Globe,
  'subdomain-finder': Radar,
  'dork-builder': Search,
};

export default function RunHistory() {
  const { entries, clearHistory } = useRunHistoryStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <History className="h-6 w-6 text-accent" />
          Run History
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Last 50 dork queries opened this session. History resets on page refresh.</p>
      </div>

      <div className="flex items-center justify-between">
        <Badge variant="outline" className="text-xs">{entries.length} runs</Badge>
        <Button size="sm" variant="outline" className="h-8 text-xs text-destructive hover:text-destructive" onClick={() => { clearHistory(); toast({ title: 'Cleared' }); }} disabled={entries.length === 0}>
          <Trash2 className="h-3 w-3 mr-1" /> Clear History
        </Button>
      </div>

      {entries.length === 0 ? (
        <Card className="border-border">
          <CardContent className="p-12 text-center">
            <History className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No runs yet</h3>
            <p className="text-sm text-muted-foreground">No dorks run yet this session.</p>
            <p className="text-xs text-muted-foreground mt-1">Open a dork from the Dork Engine or Multi-Platform page to see it here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {entries.map(e => {
            const Icon = sourceIcons[e.source] || Search;
            return (
              <Card key={e.id} className="border-border hover:border-primary/20 transition-all">
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="text-xs text-muted-foreground capitalize">{e.source.replace(/-/g, ' ')}</span>
                        <Badge variant="outline" className="text-[10px] font-mono">{e.target}</Badge>
                        <span className="text-[10px] text-muted-foreground ml-auto shrink-0">{new Date(e.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <code className="text-xs font-mono text-accent bg-secondary/50 rounded px-2 py-1 block overflow-x-auto scrollbar-thin">
                        {e.query}
                      </code>
                    </div>
                    <Button size="sm" variant="outline" className="h-7 text-xs shrink-0" onClick={() => window.open(e.url, '_blank', 'noopener,noreferrer')} aria-label="Re-run dork">
                      <ExternalLink className="h-3 w-3 mr-1" /> Re-run
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
