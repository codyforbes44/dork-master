import { useState } from 'react';
import { FolderOpen, Trash2, Download, Search, Radar, Globe, X, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { useWorkspaceStore, type FindingSource } from '@/hooks/useWorkspace';
import { useTargetStore } from '@/hooks/useTarget';

const sourceConfig: Record<FindingSource, { label: string; icon: typeof Search; color: string }> = {
  'dork-engine': { label: 'Dork Engine', icon: Search, color: 'text-primary' },
  'subdomain-finder': { label: 'Subdomain Finder', icon: Radar, color: 'text-warning' },
  'multi-platform': { label: 'Multi-Platform', icon: Globe, color: 'text-accent' },
};

export default function ResultsWorkspace() {
  const { findings, removeFinding, clearFindings } = useWorkspaceStore();
  const { target } = useTargetStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = findings.filter(f => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return f.title.toLowerCase().includes(q) || f.detail.toLowerCase().includes(q) || f.target.toLowerCase().includes(q);
  });

  const grouped = filtered.reduce<Record<FindingSource, typeof findings>>((acc, f) => {
    (acc[f.source] = acc[f.source] || []).push(f);
    return acc;
  }, {} as Record<FindingSource, typeof findings>);

  const exportMarkdown = () => {
    const t = target || 'Unknown Target';
    const lines = [
      `# Recon Report: ${t}`,
      `**Generated:** ${new Date().toISOString()}`,
      `**Total Findings:** ${findings.length}`,
      '',
    ];

    for (const [source, items] of Object.entries(grouped)) {
      const cfg = sourceConfig[source as FindingSource];
      lines.push(`## ${cfg.label}`, '');
      (items as typeof findings).forEach(f => {
        lines.push(`### ${f.title}`);
        lines.push(`- **Target:** ${f.target}`);
        lines.push(`- **Saved:** ${new Date(f.timestamp).toLocaleString()}`);
        if (f.meta) {
          Object.entries(f.meta).forEach(([k, v]) => lines.push(`- **${k}:** ${v}`));
        }
        lines.push('', '```', f.detail, '```', '');
      });
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recon_report_${t}_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Exported!', description: 'Markdown report downloaded' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <FolderOpen className="h-6 w-6 text-primary" />
          Results Workspace
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Saved findings from all recon tools. Export as a structured report.</p>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <Input
          className="w-64 h-8 text-xs bg-secondary/50"
          placeholder="Search findings..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        <Badge variant="outline" className="text-xs">{filtered.length} findings</Badge>
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={exportMarkdown} disabled={findings.length === 0}>
            <Download className="h-3 w-3 mr-1" /> Export Markdown
          </Button>
          <Button size="sm" variant="outline" className="h-8 text-xs text-destructive hover:text-destructive" onClick={() => { clearFindings(); toast({ title: 'Cleared', description: 'All findings removed' }); }} disabled={findings.length === 0}>
            <Trash2 className="h-3 w-3 mr-1" /> Clear All
          </Button>
        </div>
      </div>

      {findings.length === 0 ? (
        <Card className="border-border">
          <CardContent className="p-12 text-center">
            <FolderOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No findings saved</h3>
            <p className="text-sm text-muted-foreground">No saved findings yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Use the "Save to Workspace" button in Dork Engine, Subdomain Finder, or Multi-Platform.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {(Object.entries(grouped) as [FindingSource, typeof findings][]).map(([source, items]) => {
            const cfg = sourceConfig[source];
            const Icon = cfg.icon;
            return (
              <div key={source} className="space-y-2">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${cfg.color}`} />
                  <span className="text-sm font-semibold text-foreground">{cfg.label}</span>
                  <Badge variant="outline" className="text-[10px]">{items.length}</Badge>
                </div>
                <div className="space-y-2">
                  {items.map(f => (
                    <Card key={f.id} className="border-border hover:border-primary/20 transition-all">
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="text-sm font-medium text-foreground">{f.title}</span>
                              <Badge variant="outline" className="text-[10px] font-mono">{f.target}</Badge>
                            </div>
                            <code className="text-xs font-mono text-accent bg-secondary/50 rounded px-2 py-1 block overflow-x-auto scrollbar-thin">
                              {f.detail}
                            </code>
                            <div className="flex items-center gap-1 mt-2">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span className="text-[10px] text-muted-foreground">{new Date(f.timestamp).toLocaleString()}</span>
                            </div>
                          </div>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0" onClick={() => removeFinding(f.id)} aria-label="Remove finding">
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
