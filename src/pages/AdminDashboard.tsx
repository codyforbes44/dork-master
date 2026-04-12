import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Shield, Activity, Trash2, UserPlus, UserMinus, FileText, Download } from 'lucide-react';
import AuditLeadsTab from '@/components/admin/AuditLeadsTab';
import { toast } from 'sonner';

interface AdminUser {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  display_name: string;
  avatar_url: string;
  roles: string[];
}

interface AuditReport {
  name: string;
  created_at: string;
  metadata: { size: number } | null;
  folder: string;
}

interface AuditLead {
  id: string;
  url: string;
  domain: string | null;
  grade: string | null;
  email: string | null;
  created_at: string;
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [reports, setReports] = useState<AuditReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [leads, setLeads] = useState<AuditLead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke('admin-users', {
      body: { action: 'list_users' },
    });
    if (error) {
      toast.error('Failed to load users');
    } else {
      setUsers(data.users || []);
      setTotal(data.total || 0);
    }
    setLoading(false);
  }, []);

  const fetchReports = useCallback(async () => {
    setReportsLoading(true);
    const { data: folders } = await supabase.storage.from('audit-reports').list('', { limit: 200 });
    const allReports: AuditReport[] = [];
    if (folders) {
      for (const folder of folders) {
        if (folder.id === null || folder.name === '.emptyFolderPlaceholder') continue;
        const { data: files } = await supabase.storage.from('audit-reports').list(folder.name, { limit: 200 });
        if (files) {
          files.forEach((f) => {
            if (f.name !== '.emptyFolderPlaceholder') {
              allReports.push({ name: f.name, created_at: f.created_at || '', metadata: f.metadata as any, folder: folder.name });
            }
          });
        }
      }
    }
    allReports.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setReports(allReports);
    setReportsLoading(false);
  }, []);

  const fetchLeads = useCallback(async () => {
    setLeadsLoading(true);
    const { data, error } = await supabase
      .from('audit_leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (!error && data) {
      setLeads(data as AuditLead[]);
    }
    setLeadsLoading(false);
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchReports();
    fetchLeads();
  }, [fetchUsers, fetchReports, fetchLeads]);

  const assignRole = async (userId: string, role: string) => {
    setActionLoading(userId);
    const { error } = await supabase.functions.invoke('admin-users', {
      body: { action: 'assign_role', userId, role },
    });
    if (error) {
      toast.error('Failed to assign role');
    } else {
      toast.success(`Role "${role}" assigned`);
      fetchUsers();
    }
    setActionLoading(null);
  };

  const removeRole = async (userId: string, role: string) => {
    setActionLoading(userId);
    const { error } = await supabase.functions.invoke('admin-users', {
      body: { action: 'remove_role', userId, role },
    });
    if (error) {
      toast.error('Failed to remove role');
    } else {
      toast.success(`Role "${role}" removed`);
      fetchUsers();
    }
    setActionLoading(null);
  };

  const deleteUser = async (userId: string, email: string) => {
    if (!confirm(`Delete user ${email}? This cannot be undone.`)) return;
    setActionLoading(userId);
    const { error } = await supabase.functions.invoke('admin-users', {
      body: { action: 'delete_user', userId },
    });
    if (error) {
      toast.error('Failed to delete user');
    } else {
      toast.success('User deleted');
      fetchUsers();
    }
    setActionLoading(null);
  };

  const downloadReport = async (folder: string, name: string) => {
    const { data, error } = await supabase.storage.from('audit-reports').createSignedUrl(`${folder}/${name}`, 3600);
    if (error || !data?.signedUrl) {
      toast.error('Failed to get download link');
      return;
    }
    window.open(data.signedUrl, '_blank');
  };

  const recentSignups = users
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const activeToday = users.filter(
    (u) => u.last_sign_in_at && new Date(u.last_sign_in_at).toDateString() === new Date().toDateString()
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm">Manage users, roles, and monitor app activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Admins</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {users.filter((u) => u.roles.includes('admin')).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Today</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{activeToday}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="recent">Recent Signups</TabsTrigger>
          <TabsTrigger value="leads">Audit Leads</TabsTrigger>
          <TabsTrigger value="reports">Audit Reports</TabsTrigger>
          <TabsTrigger value="system">System Info</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
              <CardDescription>Manage user accounts and role assignments</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Roles</TableHead>
                      <TableHead>Last Sign In</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              {u.avatar_url && <AvatarImage src={u.avatar_url} />}
                              <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                                {(u.display_name || u.email || '??').slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-foreground">{u.display_name || '—'}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{u.email}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {u.roles.length === 0 && (
                              <Badge variant="outline" className="text-xs text-muted-foreground">none</Badge>
                            )}
                            {u.roles.map((r) => (
                              <Badge
                                key={r}
                                variant={r === 'admin' ? 'default' : 'secondary'}
                                className="text-xs cursor-pointer"
                                onClick={() => removeRole(u.id, r)}
                                title={`Click to remove ${r} role`}
                              >
                                {r} <UserMinus className="h-3 w-3 ml-1" />
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {u.last_sign_in_at
                            ? new Date(u.last_sign_in_at).toLocaleDateString()
                            : 'Never'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Select
                              onValueChange={(role) => assignRole(u.id, role)}
                              disabled={actionLoading === u.id}
                            >
                              <SelectTrigger className="h-7 w-28 text-xs">
                                <SelectValue placeholder="Add role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="moderator">Moderator</SelectItem>
                                <SelectItem value="user">User</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => deleteUser(u.id, u.email || '')}
                              disabled={actionLoading === u.id}
                              title="Delete user"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent">
          <Card>
            <CardHeader>
              <CardTitle>Recent Signups</CardTitle>
              <CardDescription>Latest 5 users who signed up</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentSignups.map((u) => (
                  <div key={u.id} className="flex items-center justify-between rounded-md bg-secondary/50 p-3 border border-border">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        {u.avatar_url && <AvatarImage src={u.avatar_url} />}
                        <AvatarFallback className="text-xs bg-primary/10 text-primary">
                          {(u.display_name || u.email || '??').slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-foreground">{u.display_name || u.email}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle>System Information</CardTitle>
              <CardDescription>App environment and configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  ['App Name', 'DorkMaster'],
                  ['Version', 'v1.0.0'],
                  ['Auth Provider', 'Google OAuth (Lovable Cloud)'],
                  ['Total Registered Users', String(total)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <span className="text-sm text-muted-foreground">{label}</span>
                    <span className="text-sm font-medium text-foreground">{value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Audit Reports</CardTitle>
              <CardDescription>PDF reports generated by all users</CardDescription>
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : reports.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No reports generated yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Domain</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((r) => (
                      <TableRow key={`${r.folder}/${r.name}`}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium text-foreground">{r.folder}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {r.created_at ? new Date(r.created_at).toLocaleString() : '—'}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {r.metadata?.size ? `${(r.metadata.size / 1024).toFixed(1)} KB` : '—'}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => downloadReport(r.folder, r.name)} title="Download report">
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="leads">
          <Card>
            <CardHeader>
              <CardTitle>Audit Leads</CardTitle>
              <CardDescription>All URLs submitted for security audits</CardDescription>
            </CardHeader>
            <CardContent>
              {leadsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : leads.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No audit submissions yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>URL</TableHead>
                      <TableHead>Domain</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads.map((l) => (
                      <TableRow key={l.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-sm font-medium text-foreground truncate max-w-[250px]" title={l.url}>{l.url}</span>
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
                        <TableCell className="text-xs text-muted-foreground font-mono">{l.email || '—'}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(l.created_at).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
