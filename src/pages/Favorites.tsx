import { Star, Copy, ExternalLink, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { useFavoritesStore } from '@/hooks/useFavorites';
import { useTargetStore } from '@/hooks/useTarget';
import { dorks, categoryLabels, getDorkSearchUrl, generateDorkQuery, type DorkCategory, type RiskLevel } from '@/data/dorks';
import { useState } from 'react';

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

export default function Favorites() {
  const { favoriteIds, toggleFavorite, clearAll } = useFavoritesStore();
  const { target } = useTargetStore();
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteDorks = dorks.filter(d => favoriteIds.has(d.id));

  const filtered = favoriteDorks.filter(d => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q);
  });

  const copyAll = () => {
    const allQueries = filtered.map(d => target ? generateDorkQuery(d, target) : d.template).join('\n');
    navigator.clipboard.writeText(allQueries);
    toast({ title: 'Copied!', description: `${filtered.length} favorite dork queries copied` });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
          Favorites
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {favoriteDorks.length} starred dork{favoriteDorks.length !== 1 ? 's' : ''} for quick access.
        </p>
      </div>

      {favoriteDorks.length === 0 ? (
        <Card className="border-border">
          <CardContent className="p-12 text-center">
            <Star className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No favorites yet</h3>
            <p className="text-sm text-muted-foreground">
              Star dorks from the Dork Engine to save them here for quick access.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 items-center">
            <Input
              className="w-64 h-8 text-xs bg-secondary/50"
              placeholder="Search favorites..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <div className="ml-auto flex gap-2">
              <Badge variant="outline" className="text-xs bg-secondary/50 text-foreground">
                {filtered.length} dorks
              </Badge>
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={copyAll}>
                <Copy className="h-3 w-3 mr-1" /> Copy All
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs text-risk-critical hover:text-risk-critical" onClick={() => {
                clearAll();
                toast({ title: 'Cleared', description: 'All favorites removed' });
              }}>
                <Trash2 className="h-3 w-3 mr-1" /> Clear All
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {filtered.map(dork => {
              const query = target ? generateDorkQuery(dork, target) : dork.template;
              const url = target ? getDorkSearchUrl(dork, target) : '';

              return (
                <div key={dork.id} className="group border border-border rounded-md p-3 hover:border-primary/30 hover:bg-secondary/30 transition-all">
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
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                          {categoryLabels[dork.category as DorkCategory] || dork.category}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{dork.description}</p>
                      <code className="text-xs font-mono text-accent bg-secondary/50 rounded px-2 py-1 block overflow-x-auto scrollbar-thin">
                        {query}
                      </code>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-yellow-500" aria-label="Remove from favorites" onClick={() => {
                        toggleFavorite(dork.id);
                        toast({ title: 'Removed', description: 'Dork removed from favorites' });
                      }}>
                        <Star className="h-3 w-3 fill-current" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Copy query" onClick={() => {
                        navigator.clipboard.writeText(query);
                        toast({ title: 'Copied!', description: 'Dork query copied to clipboard' });
                      }}>
                        <Copy className="h-3 w-3" />
                      </Button>
                      {target && (
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Run dork" onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}>
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
