import { useState, useEffect, useRef, useCallback } from 'react';
import { Shield, Search, Download, AlertTriangle, CheckCircle, Info, XCircle, ArrowLeft, Lock, ChevronDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useIsMobile } from '@/hooks/use-mobile';

interface Finding {
  category: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  description: string;
  recommendation: string;
}

interface AuditResult {
  url: string;
  domain: string;
  grade: string;
  score: number;
  findings: Finding[];
  timestamp: string;
}

const severityConfig = {
  critical: { color: 'bg-destructive text-destructive-foreground', icon: XCircle, order: 0 },
  high: { color: 'bg-destructive/80 text-destructive-foreground', icon: AlertTriangle, order: 1 },
  medium: { color: 'bg-warning text-warning-foreground', icon: AlertTriangle, order: 2 },
  low: { color: 'bg-muted text-muted-foreground', icon: Info, order: 3 },
  info: { color: 'bg-primary/20 text-primary', icon: CheckCircle, order: 4 },
};

const gradeColorMap: Record<string, string> = {
  A: 'bg-green-500',
  B: 'bg-emerald-500',
  C: 'bg-amber-500',
  D: 'bg-orange-500',
  F: 'bg-destructive',
};

const gradeProgressColor: Record<string, string> = {
  A: '[&>div]:bg-green-500',
  B: '[&>div]:bg-emerald-500',
  C: '[&>div]:bg-amber-500',
  D: '[&>div]:bg-orange-500',
  F: '[&>div]:bg-destructive',
};

const EXAMPLE_DOMAINS = ['google.com', 'github.com', 'cloudflare.com', 'stripe.com'];

const FEATURE_CARDS = [
  { icon: Shield, title: 'Header Security', desc: 'Verifies 6 critical HTTP headers including HSTS, CSP, X-Frame-Options, and Referrer-Policy' },
  { icon: Lock, title: 'SSL & Cookies', desc: 'Checks certificate validity, HTTPS enforcement, and Secure/HttpOnly/SameSite cookie flags' },
  { icon: Search, title: 'Subdomain Discovery', desc: 'Enumerates public subdomains via certificate transparency logs — fully passive, no active probing' },
];

function useCountUp(target: number, duration = 300) {
  const [val, setVal] = useState(0);
  const rafRef = useRef<number>();

  useEffect(() => {
    if (target <= 0) { setVal(0); return; }
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      setVal(Math.round(progress * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);

  return val;
}

function generatePDF(result: AuditResult) {
  import('jspdf').then(({ jsPDF }) => {
    import('jspdf-autotable').then(({ default: autoTable }) => {
      const doc = new jsPDF();
      const pageW = doc.internal.pageSize.getWidth();

      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageW, 297, 'F');

      doc.setTextColor(34, 197, 94);
      doc.setFontSize(36);
      doc.text('Dorks.me', pageW / 2, 80, { align: 'center' });

      doc.setTextColor(148, 163, 184);
      doc.setFontSize(14);
      doc.text('Security Audit Report', pageW / 2, 95, { align: 'center' });

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.text(`Target: ${result.url}`, pageW / 2, 130, { align: 'center' });
      doc.text(`Date: ${new Date(result.timestamp).toLocaleDateString()}`, pageW / 2, 142, { align: 'center' });
      doc.text(`Score: ${result.score}/100`, pageW / 2, 154, { align: 'center' });

      doc.setFontSize(72);
      const gradeColor = result.grade === 'A' || result.grade === 'B' ? [34, 197, 94] : result.grade === 'C' ? [245, 158, 11] : [239, 68, 68];
      doc.setTextColor(gradeColor[0], gradeColor[1], gradeColor[2]);
      doc.text(result.grade, pageW / 2, 210, { align: 'center' });

      doc.setTextColor(148, 163, 184);
      doc.setFontSize(16);
      doc.text('Overall Grade', pageW / 2, 225, { align: 'center' });

      doc.addPage();
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(20);
      doc.text('Executive Summary', 14, 25);

      const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
      result.findings.forEach(f => counts[f.severity]++);

      doc.setFontSize(11);
      doc.text(`Domain: ${result.domain}`, 14, 40);
      doc.text(`Total findings: ${result.findings.length}`, 14, 48);
      doc.text(`Critical: ${counts.critical}  |  High: ${counts.high}  |  Medium: ${counts.medium}  |  Low: ${counts.low}  |  Info: ${counts.info}`, 14, 56);

      const sorted = [...result.findings].sort((a, b) => severityConfig[a.severity].order - severityConfig[b.severity].order);

      autoTable(doc, {
        startY: 70,
        head: [['Severity', 'Category', 'Finding', 'Recommendation']],
        body: sorted.map(f => [f.severity.toUpperCase(), f.category, `${f.title}\n${f.description}`, f.recommendation]),
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [15, 23, 42], textColor: [34, 197, 94] },
        columnStyles: { 0: { cellWidth: 22 }, 1: { cellWidth: 28 }, 2: { cellWidth: 70 }, 3: { cellWidth: 60 } },
        didParseCell: (data: any) => {
          if (data.section === 'body' && data.column.index === 0) {
            const sev = data.cell.raw?.toString().toLowerCase();
            if (sev === 'critical') data.cell.styles.textColor = [239, 68, 68];
            else if (sev === 'high') data.cell.styles.textColor = [220, 38, 38];
            else if (sev === 'medium') data.cell.styles.textColor = [245, 158, 11];
            else if (sev === 'low') data.cell.styles.textColor = [148, 163, 184];
            else data.cell.styles.textColor = [34, 197, 94];
          }
        },
      });

      doc.save(`security-audit-${result.domain}.pdf`);

      try {
        const blob = doc.output('blob');
        const ts = new Date().toISOString().replace(/[:.]/g, '-');
        const path = `${result.domain}/${ts}.pdf`;
        supabase.storage.from('audit-reports').upload(path, blob, { contentType: 'application/pdf', upsert: false });
      } catch {
        // silent
      }
    });
  });
}

function FindingCard({ finding, defaultOpen }: { finding: Finding; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const Icon = severityConfig[finding.severity].icon;

  return (
    <div className="p-2 sm:p-3 rounded-md bg-secondary/30">
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex gap-2 sm:gap-3">
          <Icon className="h-4 w-4 sm:h-5 sm:w-5 mt-0.5 shrink-0" />
          <div className="space-y-1 min-w-0 flex-1">
            <CollapsibleTrigger className="flex items-center gap-1.5 sm:gap-2 w-full text-left min-h-[44px] sm:min-h-0">
              <span className="font-medium text-xs sm:text-sm">{finding.title}</span>
              <Badge className={`text-[9px] sm:text-[10px] shrink-0 ${severityConfig[finding.severity].color}`}>
                {finding.severity}
              </Badge>
              <ChevronDown className={`h-3.5 w-3.5 shrink-0 ml-auto transition-transform ${open ? 'rotate-180' : ''}`} />
            </CollapsibleTrigger>
            <p className="text-[11px] sm:text-xs text-muted-foreground break-all">{finding.description}</p>
            <CollapsibleContent className="transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden">
              <p className="text-[11px] sm:text-xs text-primary/80 pt-1">💡 {finding.recommendation}</p>
            </CollapsibleContent>
          </div>
        </div>
      </Collapsible>
    </div>
  );
}

export default function PublicAudit() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const inputRef = useRef<HTMLInputElement>(null);
  const animatedScore = useCountUp(result?.score ?? 0);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setProgress(10);

    const progressInterval = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 15, 90));
    }, 800);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('security-audit', {
        body: { url: url.trim() },
      });

      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);

      setResult(data as AuditResult);
      setProgress(100);

      try {
        await supabase.from('audit_leads').insert({
          url: url.trim(),
          domain: (data as AuditResult).domain,
          grade: (data as AuditResult).grade,
        });
      } catch {
        // silent
      }
    } catch (err: any) {
      setError(err.message || 'Audit failed');
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
    }
  }, [url]);

  const fillDomain = (domain: string) => {
    setUrl(domain);
    inputRef.current?.focus();
  };

  const categories = result
    ? Array.from(new Set(result.findings.map(f => f.category)))
    : [];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            <span className="font-bold text-base sm:text-lg">Dorks.me</span>
          </div>
          <Link to="/login">
            <Button variant="ghost" size="sm" className="gap-1 text-xs sm:text-sm min-h-[44px] min-w-[44px]" aria-label="Sign in">
              <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Sign In
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="py-12 px-4 md:py-20 flex-1">
        <div className="max-w-2xl mx-auto text-center space-y-4 sm:space-y-6">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            Free <span className="text-primary">Security Audit</span>
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-xl mx-auto">
            Enter any URL for an instant, non-intrusive security assessment. Get a professional PDF report — no account needed.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-xl mx-auto">
            <Input
              ref={inputRef}
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="example.com"
              value={url}
              onChange={e => setUrl(e.target.value)}
              disabled={loading}
              className="h-11 sm:h-12 text-sm sm:text-base bg-card border-border"
              aria-label="Enter domain to audit"
            />
            <Button
              type="submit"
              disabled={loading || !url.trim()}
              className="h-11 sm:h-12 px-6 gap-2 shrink-0 min-h-[44px]"
              aria-label={loading ? 'Scanning in progress' : 'Start audit'}
            >
              {loading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Scanning…</>
              ) : (
                <><Search className="h-4 w-4" /> Audit</>
              )}
            </Button>
          </form>

          {loading && (
            <div className="max-w-xl mx-auto space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-xs sm:text-sm text-muted-foreground">Running security checks…</p>
            </div>
          )}

          {error && (
            <p className="text-xs sm:text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3 max-w-xl mx-auto" role="alert">
              {error}
            </p>
          )}
        </div>

        {/* Pre-result: Feature cards + example pills */}
        {!result && !loading && (
          <div className="max-w-4xl mx-auto mt-10 sm:mt-14 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {FEATURE_CARDS.map(({ icon: FIcon, title, desc }) => (
                <Card key={title} className="border-border bg-card">
                  <CardContent className="pt-5 pb-4 px-4 sm:px-5 space-y-2">
                    <div className="flex items-center gap-2">
                      <FIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="font-medium text-sm">{title}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center space-y-2">
              <p className="text-xs text-muted-foreground">Try an example</p>
              <div className="flex flex-wrap justify-center gap-2">
                {EXAMPLE_DOMAINS.map(d => (
                  <Button
                    key={d}
                    variant="outline"
                    size="sm"
                    className="text-xs rounded-full h-8 px-3 min-h-[44px]"
                    onClick={() => fillDomain(d)}
                  >
                    {d}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Results */}
      {result && (
        <section className="pb-12 md:pb-20 px-4" role="status" aria-live="polite">
          <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
            {/* Grade + Score + Download */}
            <div className="flex flex-col items-center gap-4 p-4 sm:p-6 rounded-lg border border-border bg-card">
              <div className="flex flex-col items-center gap-3">
                {/* Grade circle */}
                <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center ${gradeColorMap[result.grade] || 'bg-muted'}`}>
                  <span className="text-4xl sm:text-5xl font-black text-white">{result.grade}</span>
                </div>
                {/* Numeric score */}
                <div className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold">{animatedScore}<span className="text-muted-foreground text-base sm:text-lg">/100</span></p>
                  <Progress value={animatedScore} className={`h-2 w-40 sm:w-48 mt-2 ${gradeProgressColor[result.grade] || ''}`} />
                </div>
                <div className="text-center">
                  <p className="font-medium text-sm sm:text-base">{result.domain}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">{result.findings.length} findings • {new Date(result.timestamp).toLocaleString()}</p>
                </div>
              </div>
              <Button onClick={() => generatePDF(result)} className="gap-2 w-full sm:w-auto min-h-[44px]" aria-label="Download PDF report">
                <Download className="h-4 w-4" /> Download PDF
              </Button>
            </div>

            {/* Severity summary */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3">
              {(['critical', 'high', 'medium', 'low', 'info'] as const).map(sev => {
                const count = result.findings.filter(f => f.severity === sev).length;
                return (
                  <div key={sev} className="rounded-lg border border-border bg-card p-2 sm:p-3 text-center">
                    <p className="text-xl sm:text-2xl font-bold">{count}</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground capitalize">{sev}</p>
                  </div>
                );
              })}
            </div>

            {/* Findings by category */}
            {categories.map(cat => {
              const catFindings = result.findings
                .filter(f => f.category === cat)
                .sort((a, b) => severityConfig[a.severity].order - severityConfig[b.severity].order);

              return (
                <Card key={cat} className="bg-card border-border">
                  <CardHeader className="pb-2 sm:pb-3 px-4 sm:px-6">
                    <CardTitle className="text-base sm:text-lg">{cat}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 sm:space-y-3 px-4 sm:px-6">
                    {catFindings.map((f, i) => (
                      <FindingCard key={i} finding={f} defaultOpen={!isMobile} />
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-border/40 py-4 sm:py-6 px-4 text-center text-[10px] sm:text-xs text-muted-foreground mt-auto">
        Dorks.me — Passive, non-intrusive security assessment. For authorized and educational use only.
      </footer>
    </div>
  );
}
