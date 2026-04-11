import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Crosshair, Copy, ExternalLink, Filter, ChevronDown, ChevronRight, AlertTriangle, Shield, Star, FolderOpen } from 'lucide-react';
import { useFavoritesStore } from '@/hooks/useFavorites';
import { useWorkspaceStore } from '@/hooks/useWorkspace';
import { useRunHistoryStore } from '@/hooks/useRunHistory';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { useTargetStore } from '@/hooks/useTarget';
import { dorks, categoryLabels, getDorkSearchUrl, generateDorkQuery, type DorkCategory, type RiskLevel, type Dork } from '@/data/dorks';

const riskBadgeClass: Record<RiskLevel, string> = {
  critical: 'bg-risk-critical/20 text-risk-critical border-risk-critical/30',
  high: 'bg-risk-high/20 text-risk-high border-risk-high/30',
  medium: 'bg-risk-medium/20 text-risk-medium border-risk-medium/30',
  low: 'bg-risk-low/20 text-risk-low border-risk-low/30',
};

const platformBadgeClass: Record<string, string> = {
  google: 'bg-primary/10 text-primary border-primary/20',
  shodan: 'bg-risk-critical/10 text-risk-critical border-risk-critical/20',
  github: 'bg-muted-foreground/10 text-muted-foreground border-muted-foreground/20',
};

function DorkItem({ dork, target }: { dork: Dork; target: string }) {
  const query = target ? generateDorkQuery(dork, target) : dork.template;
  const url = target ? getDorkSearchUrl(dork, target) : '';
  const { isFavorite, toggleFavorite } = useFavoritesStore();
  const { addFinding } = useWorkspaceStore();
  const starred = isFavorite(dork.id);

  const copyQuery = () => {
    navigator.clipboard.writeText(query);
    toast({ title: 'Copied!', description: 'Dork query copied to clipboard' });
  };

  const saveToWorkspace = () => {
    addFinding({
      source: 'dork-engine',
      title: dork.name,
      detail: query,
      target: target || 'no-target',
      meta: { risk: dork.risk, platform: dork.platform, category: dork.category },
    });
    toast({ title: 'Saved!', description: 'Dork saved to workspace' });
  };

  return (
    <div className="group border border-border rounded-md p-3 hover:border-primary/30 hover:bg-secondary/30 transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-medium text-foreground">{dork.name}</span>
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${riskBadgeClass[dork.risk]}`}>
              {dork.risk}
            </Badge>
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${platformBadgeClass[dork.platform]}`}>
              {dork.platform}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-2">{dork.description}</p>
          <code className="text-xs font-mono text-accent bg-secondary/50 rounded px-2 py-1 block overflow-x-auto scrollbar-thin">
            {query}
          </code>
        </div>
        {/* Always visible on mobile, hover on desktop */}
        <div className="flex gap-1 shrink-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
          <Button
            size="icon"
            variant="ghost"
            className={`h-7 w-7 ${starred ? 'text-yellow-500 md:opacity-100' : ''}`}
            onClick={() => toggleFavorite(dork.id)}
            aria-label={starred ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star className={`h-3 w-3 ${starred ? 'fill-current' : ''}`} />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={saveToWorkspace} aria-label="Save to workspace">
            <FolderOpen className="h-3 w-3" />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={copyQuery} aria-label="Copy query">
            <Copy className="h-3 w-3" />
          </Button>
          {target && (
            <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Run dork in browser" onClick={() => {
              useRunHistoryStore.getState().addEntry({ query, target, url, source: 'dork-engine' });
              window.open(url, '_blank', 'noopener,noreferrer');
            }}>
              <ExternalLink className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DorkEngine() {
  const { target, setTarget, addRecentTarget } = useTargetStore();
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Global "/" keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleTargetSubmit = () => {
    if (target.trim()) addRecentTarget(target.trim());
  };

  const filtered = dorks.filter(d => {
    if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
    if (riskFilter !== 'all' && d.risk !== riskFilter) return false;
    if (platformFilter !== 'all' && d.platform !== platformFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q) || d.template.toLowerCase().includes(q);
    }
    return true;
  });

  const grouped = filtered.reduce<Record<string, Dork[]>>((acc, d) => {
    (acc[d.category] = acc[d.category] || []).push(d);
    return acc;
  }, {});

  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  };

  const expandAll = () => setExpandedCategories(new Set(Object.keys(grouped)));
  const collapseAll = () => setExpandedCategories(new Set());

  const copyAll = () => {
    const allQueries = filtered.map(d => target ? generateDorkQuery(d, target) : d.template).join('\n');
    navigator.clipboard.writeText(allQueries);
    toast({ title: 'Copied!', description: `${filtered.length} dork queries copied` });
  };

  const copyCritical = () => {
    const critDorks = filtered.filter(d => d.risk === 'critical');
    if (critDorks.length === 0) {
      toast({ title: 'No critical dorks', description: 'No critical-severity dorks match current filters', variant: 'destructive' });
      return;
    }
    const queries = critDorks.map(d => target ? generateDorkQuery(d, target) : d.template).join('\n');
    navigator.clipboard.writeText(queries);
    toast({ title: 'Copied!', description: `${critDorks.length} critical dork queries copied` });
  };

  const exportJSON = () => {
    const data = filtered.map(d => ({
      name: d.name,
      category: d.category,
      risk: d.risk,
      platform: d.platform,
      query: target ? generateDorkQuery(d, target) : d.template,
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dorks_${target || 'all'}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Search className="h-6 w-6 text-primary" />
          Dork Engine
        </h1>
        <p className="text-sm text-muted-foreground mt-1">150+ curated Google dorks across 19 categories. Enter a target to generate queries.</p>
      </div>

      {/* Target Input */}
      <Card className="border-primary/20 glow-green">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Crosshair className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
              <Input
                className="pl-10 bg-secondary/50 border-border font-mono text-sm"
                placeholder="Enter target domain (e.g., example.com)"
                value={target}
                onChange={e => setTarget(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleTargetSubmit()}
              />
            </div>
            <Button onClick={handleTargetSubmit} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Crosshair className="h-4 w-4 mr-2" />
              Lock Target
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Filters:</span>
        </div>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48 h-8 text-xs bg-secondary/50">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {Object.entries(categoryLabels).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="w-36 h-8 text-xs bg-secondary/50">
            <SelectValue placeholder="Risk" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Risks</SelectItem>
            <SelectItem value="critical">🔴 Critical</SelectItem>
            <SelectItem value="high">🟠 High</SelectItem>
            <SelectItem value="medium">🟡 Medium</SelectItem>
            <SelectItem value="low">🟢 Low</SelectItem>
          </SelectContent>
        </Select>

        <Select value={platformFilter} onValueChange={setPlatformFilter}>
          <SelectTrigger className="w-36 h-8 text-xs bg-secondary/50">
            <SelectValue placeholder="Platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Platforms</SelectItem>
            <SelectItem value="google">Google</SelectItem>
            <SelectItem value="shodan">Shodan</SelectItem>
            <SelectItem value="github">GitHub</SelectItem>
          </SelectContent>
        </Select>

        <Input
          ref={searchInputRef}
          className="w-56 h-8 text-xs bg-secondary/50"
          placeholder="Search dorks... (Press / to focus)"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />

        <div className="ml-auto flex flex-wrap gap-2">
          <Badge variant="outline" className="text-xs bg-secondary/50 text-foreground">
            {filtered.length} dorks
          </Badge>
          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={expandAll}>Expand All</Button>
          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={collapseAll}>Collapse All</Button>
          <Button size="sm" variant="outline" className="h-8 text-xs border-risk-critical/30 text-risk-critical hover:bg-risk-critical/10 hover:text-risk-critical" onClick={copyCritical}>
            <AlertTriangle className="h-3 w-3 mr-1" /> Copy Critical
          </Button>
          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={copyAll}>
            <Copy className="h-3 w-3 mr-1" /> Copy All
          </Button>
          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={exportJSON}>
            Export JSON
          </Button>
        </div>
      </div>

      {/* Grouped Dorks */}
      <div className="space-y-3">
        {Object.entries(grouped).map(([category, categoryDorks]) => {
          const isExpanded = expandedCategories.has(category);
          const critCount = categoryDorks.filter(d => d.risk === 'critical').length;
          const highCount = categoryDorks.filter(d => d.risk === 'high').length;

          return (
            <Card key={category} className="border-border">
              <button
                className="w-full p-4 flex items-center justify-between hover:bg-secondary/20 transition-colors rounded-t-lg"
                onClick={() => toggleCategory(category)}
                aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${categoryLabels[category as DorkCategory] || category}`}
              >
                <div className="flex items-center gap-3 flex-wrap">
                  {isExpanded ? <ChevronDown className="h-4 w-4 text-primary" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                  <span className="font-medium text-sm text-foreground">{categoryLabels[category as DorkCategory] || category}</span>
                  <Badge variant="outline" className="text-[10px]">{categoryDorks.length}</Badge>
                  {critCount > 0 && <Badge variant="outline" className={`text-[10px] ${riskBadgeClass.critical}`}>{critCount} critical</Badge>}
                  {highCount > 0 && <Badge variant="outline" className={`text-[10px] ${riskBadgeClass.high}`}>{highCount} high</Badge>}
                </div>
              </button>
              {isExpanded && (
                <CardContent className="pt-0 pb-4 px-4 space-y-2">
                  {categoryDorks.map(d => (
                    <DorkItem key={d.id} dork={d} target={target} />
                  ))}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
