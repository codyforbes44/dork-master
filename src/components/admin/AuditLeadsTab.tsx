import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Globe, Search, CalendarIcon, X } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface AuditLead {
  id: string;
  url: string;
  domain: string | null;
  grade: string | null;
  email: string | null;
  created_at: string;
}

export default function AuditLeadsTab() {
  const [leads, setLeads] = useState<AuditLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('audit_leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);
    if (!error && data) {
      setLeads(data as AuditLead[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      const q = search.toLowerCase();
      if (q && !l.url.toLowerCase().includes(q) && !(l.domain || '').toLowerCase().includes(q) && !(l.email || '').toLowerCase().includes(q)) {
        return false;
      }
      if (gradeFilter !== 'all' && l.grade !== gradeFilter) return false;
      const ts = new Date(l.created_at);
      if (dateFrom && ts < dateFrom) return false;
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        if (ts > end) return false;
      }
      return true;
    });
  }, [leads, search, gradeFilter, dateFrom, dateTo]);

  const uniqueGrades = useMemo(() => {
    const grades = new Set(leads.map((l) => l.grade).filter(Boolean) as string[]);
    return Array.from(grades).sort();
  }, [leads]);

  const clearFilters = () => {
    setSearch('');
    setGradeFilter('all');
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const hasFilters = search || gradeFilter !== 'all' || dateFrom || dateTo;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit Leads</CardTitle>
        <CardDescription>All URLs submitted for security audits ({filtered.length} of {leads.length})</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters — stack on mobile, row on desktop */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="relative w-full sm:flex-1 sm:min-w-[200px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search URL, domain, or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>

          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger className="w-full sm:w-[120px] h-9">
              <SelectValue placeholder="Grade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Grades</SelectItem>
              {uniqueGrades.map((g) => (
                <SelectItem key={g} value={g}>Grade {g}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("h-9 justify-start text-left font-normal flex-1 sm:flex-none sm:w-[140px]", !dateFrom && "text-muted-foreground")}>
                  <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                  {dateFrom ? format(dateFrom, 'MMM d, yyyy') : 'From date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus className={cn("p-3 pointer-events-auto")} />
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("h-9 justify-start text-left font-normal flex-1 sm:flex-none sm:w-[140px]", !dateTo && "text-muted-foreground")}>
                  <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                  {dateTo ? format(dateTo, 'MMM d, yyyy') : 'To date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus className={cn("p-3 pointer-events-auto")} />
              </PopoverContent>
            </Popover>
          </div>

          {hasFilters && (
            <Button variant="ghost" size="sm" className="h-9 self-start sm:self-auto" onClick={clearFilters}>
              <X className="h-3.5 w-3.5 mr-1" /> Clear
            </Button>
          )}
        </div>

        {/* Table with horizontal scroll on mobile */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">
            {leads.length === 0 ? 'No audit submissions yet.' : 'No results match your filters.'}
          </p>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="min-w-[600px] px-4 sm:px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>URL</TableHead>
                    <TableHead>Domain</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead className="hidden sm:table-cell">Email</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-sm font-medium text-foreground truncate max-w-[180px] sm:max-w-[250px]" title={l.url}>{l.url}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{l.domain || '—'}</TableCell>
                      <TableCell>
                        {l.grade ? (
                          <Badge variant={l.grade === 'A' || l.grade === 'B' ? 'default' : 'destructive'} className="text-xs">
                            {l.grade}
                          </Badge>
                        ) : '—'}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono hidden sm:table-cell">{l.email || '—'}</TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(l.created_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
