import { useState } from 'react';
import { Shield, Search, Download, AlertTriangle, CheckCircle, Info, XCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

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

const gradeColors: Record<string, string> = {
  A: 'text-primary',
  B: 'text-primary/80',
  C: 'text-warning',
  D: 'text-destructive/80',
  F: 'text-destructive',
};

function generatePDF(result: AuditResult) {
  import('jspdf').then(({ jsPDF }) => {
    import('jspdf-autotable').then(({ default: autoTable }) => {
      const doc = new jsPDF();
      const pageW = doc.internal.pageSize.getWidth();

      // Cover page
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageW, 297, 'F');

      doc.setTextColor(34, 197, 94);
      doc.setFontSize(36);
      doc.text('DorkMaster', pageW / 2, 80, { align: 'center' });

      doc.setTextColor(148, 163, 184);
      doc.setFontSize(14);
      doc.text('Security Audit Report', pageW / 2, 95, { align: 'center' });

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.text(`Target: ${result.url}`, pageW / 2, 130, { align: 'center' });
      doc.text(`Date: ${new Date(result.timestamp).toLocaleDateString()}`, pageW / 2, 142, { align: 'center' });

      doc.setFontSize(72);
      const gradeColor = result.grade === 'A' || result.grade === 'B' ? [34, 197, 94] : result.grade === 'C' ? [245, 158, 11] : [239, 68, 68];
      doc.setTextColor(gradeColor[0], gradeColor[1], gradeColor[2]);
      doc.text(result.grade, pageW / 2, 200, { align: 'center' });

      doc.setTextColor(148, 163, 184);
      doc.setFontSize(16);
      doc.text('Overall Grade', pageW / 2, 215, { align: 'center' });

      // Summary page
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

      // Findings table
      const sorted = [...result.findings].sort((a, b) => severityConfig[a.severity].order - severityConfig[b.severity].order);

      autoTable(doc, {
        startY: 70,
        head: [['Severity', 'Category', 'Finding', 'Recommendation']],
        body: sorted.map(f => [f.severity.toUpperCase(), f.category, `${f.title}\n${f.description}`, f.recommendation]),
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [15, 23, 42], textColor: [34, 197, 94] },
        columnStyles: {
          0: { cellWidth: 22 },
          1: { cellWidth: 28 },
          2: { cellWidth: 70 },
          3: { cellWidth: 60 },
        },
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
    });
  });
}

export default function PublicAudit() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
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
    } catch (err: any) {
      setError(err.message || 'Audit failed');
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
    }
  };

  const categories = result
    ? Array.from(new Set(result.findings.map(f => f.category)))
    : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">DorkMaster</span>
          </div>
          <Link to="/login">
            <Button variant="ghost" size="sm" className="gap-1">
              <ArrowLeft className="h-4 w-4" /> Sign In
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Free <span className="text-primary">Security Audit</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Enter any URL for an instant, non-intrusive security assessment. Get a professional PDF report — no account needed.
          </p>

          <form onSubmit={handleSubmit} className="flex gap-2 max-w-xl mx-auto">
            <Input
              type="text"
              placeholder="https://example.com"
              value={url}
              onChange={e => setUrl(e.target.value)}
              disabled={loading}
              className="h-12 text-base bg-card border-border"
            />
            <Button type="submit" disabled={loading || !url.trim()} className="h-12 px-6 gap-2">
              <Search className="h-4 w-4" />
              {loading ? 'Scanning…' : 'Audit'}
            </Button>
          </form>

          {loading && (
            <div className="max-w-xl mx-auto space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-sm text-muted-foreground">Running security checks…</p>
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3 max-w-xl mx-auto">
              {error}
            </p>
          )}
        </div>
      </section>

      {/* Results */}
      {result && (
        <section className="pb-20 px-4">
          <div className="max-w-5xl mx-auto space-y-8">
            {/* Grade + Download */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 rounded-lg border border-border bg-card">
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className={`text-6xl font-black ${gradeColors[result.grade] || 'text-foreground'}`}>
                    {result.grade}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Security Grade</p>
                </div>
                <div>
                  <p className="font-medium">{result.domain}</p>
                  <p className="text-sm text-muted-foreground">{result.findings.length} findings • {new Date(result.timestamp).toLocaleString()}</p>
                </div>
              </div>
              <Button onClick={() => generatePDF(result)} className="gap-2">
                <Download className="h-4 w-4" /> Download PDF Report
              </Button>
            </div>

            {/* Severity summary */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(['critical', 'high', 'medium', 'low', 'info'] as const).map(sev => {
                const count = result.findings.filter(f => f.severity === sev).length;
                return (
                  <div key={sev} className="rounded-lg border border-border bg-card p-3 text-center">
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-xs text-muted-foreground capitalize">{sev}</p>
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
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{cat}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {catFindings.map((f, i) => {
                      const Icon = severityConfig[f.severity].icon;
                      return (
                        <div key={i} className="flex gap-3 p-3 rounded-md bg-secondary/30">
                          <Icon className="h-5 w-5 mt-0.5 shrink-0" />
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-sm">{f.title}</span>
                              <Badge className={`text-[10px] ${severityConfig[f.severity].color}`}>
                                {f.severity}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground break-all">{f.description}</p>
                            <p className="text-xs text-primary/80">💡 {f.recommendation}</p>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-border/40 py-6 px-4 text-center text-xs text-muted-foreground">
        DorkMaster — For authorized security research only. All scans are passive and non-intrusive.
      </footer>
    </div>
  );
}
