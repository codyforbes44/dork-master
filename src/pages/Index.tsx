import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Search, Globe, Radar, Wrench, BookOpen, Crosshair, Shield, AlertTriangle, Zap, Target, FolderOpen, History, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTargetStore } from '@/hooks/useTarget';
import { useRunHistoryStore } from '@/hooks/useRunHistory';
import { useWorkspaceStore } from '@/hooks/useWorkspace';
import { dorks, categoryLabels } from '@/data/dorks';
import { platforms } from '@/data/platforms';

const stats = {
  totalDorks: dorks.length,
  categories: Object.keys(categoryLabels).length,
  platforms: platforms.length,
  critical: dorks.filter(d => d.risk === 'critical').length,
  high: dorks.filter(d => d.risk === 'high').length,
};

const quickActions = [
  { title: 'Dork Engine', desc: '150+ curated dorks', icon: Search, href: '/dorks', color: 'text-primary' },
  { title: 'Multi-Platform', desc: `${platforms.length} OSINT platforms`, icon: Globe, href: '/platforms', color: 'text-accent' },
  { title: 'Subdomain Finder', desc: 'crt.sh enumeration', icon: Radar, href: '/subdomains', color: 'text-warning' },
  { title: 'Dork Builder', desc: 'Custom query builder', icon: Wrench, href: '/builder', color: 'text-primary' },
  { title: 'Favorites', desc: 'Starred dorks', icon: Star, href: '/favorites', color: 'text-yellow-500' },
  { title: 'Workspace', desc: 'Saved findings', icon: FolderOpen, href: '/results', color: 'text-primary' },
  { title: 'Run History', desc: 'Session log', icon: History, href: '/history', color: 'text-accent' },
  { title: 'Cheat Sheet', desc: 'Operator reference', icon: BookOpen, href: '/reference', color: 'text-info' },
];

function AnimatedCounter({ value }: { value: number }) {
  const [displayed, setDisplayed] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const start = prevRef.current;
    const diff = value - start;
    if (diff === 0) return;
    const duration = 400;
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(animate);
      else prevRef.current = value;
    };
    requestAnimationFrame(animate);
  }, [value]);

  return <>{displayed}</>;
}

export default function Dashboard() {
  const { target, setTarget, recentTargets, addRecentTarget } = useTargetStore();
  const runHistory = useRunHistoryStore(s => s.entries);
  const findings = useWorkspaceStore(s => s.findings);

  const handleSubmit = () => {
    if (target.trim()) addRecentTarget(target.trim());
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center py-6 sm:py-8">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center glow-green">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div className="text-left">
            <h1 className="text-2xl sm:text-3xl font-bold text-gradient">DorkMaster</h1>
            <p className="text-xs text-muted-foreground font-mono">RECONNAISSANCE SUITE v1.0</p>
          </div>
        </div>
        <p className="text-muted-foreground text-sm max-w-lg mx-auto px-4">
          Professional-grade OSINT and Google dorking toolkit for bug bounty hunters, pentesters, and security researchers.
        </p>
      </div>

      {/* Target Input */}
      <Card className="border-primary/20 glow-green max-w-2xl mx-auto">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Target className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
              <Input
                className="pl-10 bg-secondary/50 border-border font-mono text-sm h-11"
                placeholder="Enter target domain (e.g., example.com)"
                value={target}
                onChange={e => setTarget(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>
            <Button onClick={handleSubmit} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto">
              <Crosshair className="h-4 w-4 mr-2" /> Lock Target
            </Button>
          </div>
          {target && (
            <div className="mt-3 flex items-center gap-2">
              <Zap className="h-3 w-3 text-primary" />
              <span className="text-xs text-muted-foreground">Target locked:</span>
              <Badge variant="outline" className="font-mono text-xs text-primary border-primary/30">{target}</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Live Session Stats */}
      <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
        <Card className="border-border">
          <CardContent className="p-3 text-center">
            <History className="h-4 w-4 text-accent mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground"><AnimatedCounter value={runHistory.length} /></p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Dorks Run</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-3 text-center">
            <Radar className="h-4 w-4 text-warning mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground"><AnimatedCounter value={findings.filter(f => f.source === 'subdomain-finder').length} /></p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Subdomains</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-3 text-center">
            <FolderOpen className="h-4 w-4 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground"><AnimatedCounter value={findings.length} /></p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Saved</p>
          </CardContent>
        </Card>
      </div>

      {/* Catalog Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-3xl mx-auto">
        {[
          { label: 'Total Dorks', value: stats.totalDorks, icon: Search },
          { label: 'Categories', value: stats.categories, icon: Terminal },
          { label: 'Platforms', value: stats.platforms, icon: Globe },
          { label: 'Critical', value: stats.critical, icon: AlertTriangle },
          { label: 'High Risk', value: stats.high, icon: Shield },
        ].map(s => (
          <Card key={s.label} className="border-border">
            <CardContent className="p-3 text-center">
              <s.icon className="h-4 w-4 text-muted-foreground mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{s.value}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions — all 8 destinations */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
        {quickActions.map(action => (
          <Link key={action.href} to={action.href}>
            <Card className="border-border hover:border-primary/30 hover:bg-secondary/20 transition-all cursor-pointer group h-full">
              <CardContent className="p-4 text-center">
                <action.icon className={`h-8 w-8 mx-auto mb-2 ${action.color} group-hover:scale-110 transition-transform`} />
                <p className="text-sm font-medium text-foreground">{action.title}</p>
                <p className="text-[10px] text-muted-foreground">{action.desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Targets */}
      {recentTargets.length > 0 && (
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Terminal className="h-4 w-4 text-muted-foreground" />
              Recent Targets
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-wrap gap-2">
              {recentTargets.slice(0, 10).map(t => (
                <Badge
                  key={t}
                  variant="outline"
                  className="font-mono text-xs cursor-pointer hover:bg-primary/10 hover:border-primary/30 transition-colors"
                  onClick={() => setTarget(t)}
                >
                  {t}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
