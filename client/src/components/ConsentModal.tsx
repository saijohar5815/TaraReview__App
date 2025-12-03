import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldCheck, AlertTriangle, Mic } from "lucide-react";
import { useSession } from '@/context/SessionContext';

interface ConsentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ConsentModal({ isOpen, onClose }: ConsentModalProps) {
  const { grantConsent, hasConsented, currentUser } = useSession();
  const [isCapturing, setIsCapturing] = React.useState(false);

  const handleConsent = async () => {
    setIsCapturing(true);
    await grantConsent();
    setIsCapturing(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-4">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl font-heading">Session Consent Required</DialogTitle>
          <DialogDescription className="text-center pt-2">
            To proceed with this performance review, all participants must consent to audio recording and processing for the purpose of generating transcripts and bias analysis.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-muted/50 p-4 rounded-lg text-sm space-y-2 my-4 border border-border/50">
          <h4 className="font-semibold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Data Privacy & Retention
          </h4>
          <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
            <li>Audio is retained for 30 days for dispute resolution.</li>
            <li>Transcripts are anonymized for training after 90 days.</li>
            <li>You may revoke consent at any time during the session.</li>
          </ul>
        </div>

        <DialogFooter className="sm:justify-center gap-3 flex-col sm:flex-row">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            I do not consent
          </Button>
          <Button 
            onClick={handleConsent} 
            disabled={isCapturing || hasConsented}
            className="w-full sm:w-auto gap-2"
          >
            {isCapturing ? (
              <>
                <Mic className="h-4 w-4 animate-pulse" />
                Capturing Voice...
              </>
            ) : (
              "I Consent & Start"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
