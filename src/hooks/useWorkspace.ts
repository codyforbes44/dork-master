import { create } from 'zustand';

export type FindingSource = 'dork-engine' | 'subdomain-finder' | 'multi-platform';

export interface WorkspaceFinding {
  id: string;
  source: FindingSource;
  title: string;
  detail: string;
  target: string;
  timestamp: number;
  meta?: Record<string, string>;
}

interface WorkspaceStore {
  findings: WorkspaceFinding[];
  addFinding: (finding: Omit<WorkspaceFinding, 'id' | 'timestamp'>) => void;
  removeFinding: (id: string) => void;
  clearFindings: () => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
  findings: JSON.parse(localStorage.getItem('workspace_findings') || '[]'),
  addFinding: (finding) => {
    const newFinding: WorkspaceFinding = {
      ...finding,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    const updated = [newFinding, ...get().findings];
    set({ findings: updated });
    localStorage.setItem('workspace_findings', JSON.stringify(updated));
  },
  removeFinding: (id) => {
    const updated = get().findings.filter(f => f.id !== id);
    set({ findings: updated });
    localStorage.setItem('workspace_findings', JSON.stringify(updated));
  },
  clearFindings: () => {
    set({ findings: [] });
    localStorage.setItem('workspace_findings', '[]');
  },
}));
