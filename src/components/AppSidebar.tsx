import { Search, Crosshair, Globe, Radar, Wrench, BookOpen, Terminal, Shield, Star, FolderOpen, Target, History, AlertTriangle, LogOut, ShieldCheck } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useLocation } from 'react-router-dom';
import { useTargetStore } from '@/hooks/useTarget';
import { useAuth } from '@/hooks/useAuth';
import { useAdmin } from '@/hooks/useAdmin';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';

const navItems = [
  { title: 'Dashboard', url: '/dashboard', icon: Terminal },
  { title: 'Dork Engine', url: '/dorks', icon: Search },
  { title: 'Multi-Platform', url: '/platforms', icon: Globe },
  { title: 'Subdomain Finder', url: '/subdomains', icon: Radar },
  { title: 'Dork Builder', url: '/builder', icon: Wrench },
  { title: 'Favorites', url: '/favorites', icon: Star },
  { title: 'Workspace', url: '/results', icon: FolderOpen },
  { title: 'Run History', url: '/history', icon: History },
  { title: 'Cheat Sheet', url: '/reference', icon: BookOpen },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const { target } = useTargetStore();
  const { user, signOut } = useAuth();
  const { isAdmin } = useAdmin();

  const avatarUrl = user?.user_metadata?.avatar_url;
  const displayName = user?.user_metadata?.full_name || user?.email || '';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 border border-primary/20 shrink-0">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-gradient">DorkMaster</h1>
              <p className="text-[10px] text-muted-foreground">Recon Suite v1.0</p>
            </div>
          )}
        </div>

        {target && !collapsed && (
          <div className="rounded-md bg-primary/10 p-2.5 border border-primary/20">
            <div className="flex items-center gap-2 mb-1">
              <Target className="h-3 w-3 text-primary" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Active Target</span>
            </div>
            <Badge variant="outline" className="font-mono text-xs text-primary border-primary/30 w-full justify-center truncate">
              {target}
            </Badge>
          </div>
        )}
        {target && collapsed && (
          <div className="flex justify-center" title={`Target: ${target}`}>
            <Target className="h-4 w-4 text-primary animate-pulse-glow" />
          </div>
        )}
        {!target && !collapsed && (
          <div className="rounded-md bg-secondary/50 p-2.5 border border-border">
            <div className="flex items-center gap-2">
              <Crosshair className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">No target set</span>
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-muted-foreground/60">
            {!collapsed && 'Reconnaissance'}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {[...navItems, ...(isAdmin ? [{ title: 'Admin', url: '/admin', icon: ShieldCheck }] : [])].map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === '/'}
                        className={`transition-all duration-200 ${isActive ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
                        activeClassName="bg-primary/10 text-primary"
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="text-sm">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 space-y-2">
        {/* User info */}
        {user && !collapsed && (
          <div className="flex items-center gap-2 rounded-md bg-secondary/50 p-2 border border-border">
            <Avatar className="h-6 w-6">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
              <AvatarFallback className="text-[10px] bg-primary/10 text-primary">{initials}</AvatarFallback>
            </Avatar>
            <span className="text-xs text-foreground truncate flex-1 min-w-0">{displayName}</span>
            <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={signOut} aria-label="Sign out">
              <LogOut className="h-3 w-3 text-muted-foreground" />
            </Button>
          </div>
        )}
        {user && collapsed && (
          <div className="flex justify-center">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={signOut} aria-label="Sign out" title="Sign out">
              <LogOut className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </div>
        )}
        {!collapsed && (
          <div className="flex items-center gap-1.5 justify-center text-muted-foreground/50">
            <AlertTriangle className="h-3 w-3" />
            <span className="text-[9px] uppercase tracking-wider">OSINT only — ethical use</span>
          </div>
        )}
        {collapsed && (
          <div className="flex justify-center" title="OSINT only — ethical use">
            <AlertTriangle className="h-3 w-3 text-muted-foreground/50" />
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
