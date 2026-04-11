import { useEffect, useRef, useCallback } from 'react';
import { Shield, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useDisclaimerStore } from '@/hooks/useDisclaimer';

export function DisclaimerModal() {
  const { acknowledged, acknowledge } = useDisclaimerStore();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Focus trap: auto-focus button on open
  useEffect(() => {
    if (!acknowledged) {
      const timer = setTimeout(() => buttonRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [acknowledged]);

  // Close on Escape
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      acknowledge();
    }
  }, [acknowledge]);

  return (
    <Dialog open={!acknowledged}>
      <DialogContent
        className="sm:max-w-md border-primary/20"
        onPointerDownOutside={e => e.preventDefault()}
        onEscapeKeyDown={acknowledge}
      >
        <DialogHeader className="text-center sm:text-center">
          <div className="flex justify-center mb-3">
            <div className="h-14 w-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Shield className="h-7 w-7 text-primary" />
            </div>
          </div>
          <DialogTitle className="text-xl">Ethical Use Disclaimer</DialogTitle>
          <DialogDescription className="text-sm pt-2 space-y-3">
            <p>
              DorkMaster is designed exclusively for <strong className="text-foreground">authorized security research</strong>, bug bounty programs, and OSINT investigations.
            </p>
            <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/20 rounded-md p-3 text-left">
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              <span className="text-xs text-destructive">
                Unauthorized access to computer systems is illegal. Only test systems you have explicit permission to assess.
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              By continuing, you acknowledge that you will use this tool responsibly and in compliance with all applicable laws.
            </p>
          </DialogDescription>
        </DialogHeader>
        <Button ref={buttonRef} onClick={acknowledge} className="w-full mt-2 bg-primary text-primary-foreground hover:bg-primary/90">
          I Understand — Continue
        </Button>
      </DialogContent>
    </Dialog>
  );
}
