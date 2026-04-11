import { useState } from 'react';
import { ExternalLink, Globe, Search, Monitor, Shield, History, Bug, Database, Crosshair, Copy, FolderOpen } from 'lucide-react';
import { useWorkspaceStore } from '@/hooks/useWorkspace';
import { useRunHistoryStore } from '@/hooks/useRunHistory';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { useTargetStore } from '@/hooks/useTarget';
import { platforms, getPlatformSearchUrl } from '@/data/platforms';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Search, Monitor, Globe, Shield, History, Bug, Database, Github: Globe,
};

export default function MultiPlatform() {
  const { target, setTarget, addRecentTarget } = useTargetStore();

  const handleTargetSubmit = () => {
    if (target.trim()) addRecentTarget(target.trim());
  };

  const openSearch = (platform: typeof platforms[0], queryTemplate: string) => {
    if (!target.trim()) {
      toast({ title: 'No target set', description: 'Enter a target domain first', variant: 'destructive' });
      return;
    }
    const query = queryTemplate.replace(/\{target\}/g, target);
    const url = getPlatformSearchUrl(platform, queryTemplate, target);
    useRunHistoryStore.getState().addEntry({ query, target, url, source: 'multi-platform' });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Globe className="h-6 w-6 text-accent" />
          Multi-Platform Search
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Launch targeted searches across {platforms.length} platforms with one click.</p>
      </div>

      <Card className="border-accent/20 glow-cyan">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Crosshair className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
              <Input
                className="pl-10 bg-secondary/50 border-border font-mono text-sm"
                placeholder="Enter target domain (e.g., example.com)"
                value={target}
                onChange={e => setTarget(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleTargetSubmit()}
              />
            </div>
            <Button onClick={handleTargetSubmit} className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Crosshair className="h-4 w-4 mr-2" /> Lock Target
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {platforms.map(platform => {
          const Icon = iconMap[platform.icon] || Globe;
          return (
            <Card key={platform.id} className="border-border hover:border-primary/20 transition-all group">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-md flex items-center justify-center" style={{ backgroundColor: `${platform.color}15`, border: `1px solid ${platform.color}30` }}>
                    <Icon className="h-4 w-4" style={{ color: platform.color }} />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{platform.name}</CardTitle>
                    <CardDescription className="text-xs">{platform.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {platform.queries.map((q, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <button
                      className="flex-1 flex items-center justify-between p-2 rounded-md bg-secondary/30 hover:bg-secondary/60 transition-colors text-left group/item"
                      onClick={() => openSearch(platform, q.template)}
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-medium text-foreground">{q.name}</span>
                        <p className="text-[10px] text-muted-foreground truncate">{q.description}</p>
                      </div>
                      <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover/item:opacity-100 transition-opacity shrink-0 ml-2" />
                    </button>
                    <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label="Save to workspace" onClick={() => {
                      if (!target.trim()) { toast({ title: 'No target', variant: 'destructive' }); return; }
                      useWorkspaceStore.getState().addFinding({
                        source: 'multi-platform',
                        title: `${platform.name}: ${q.name}`,
                        detail: q.template.replace('{target}', target),
                        target: target,
                        meta: { platform: platform.name },
                      });
                      toast({ title: 'Saved!', description: 'Query saved to workspace' });
                    }}>
                      <FolderOpen className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
