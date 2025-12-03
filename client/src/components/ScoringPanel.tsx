import React from 'react';
import { useSession } from '@/context/SessionContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Share2, Loader2 } from "lucide-react";
import { audioAdapter } from '@/services/audioAdapter';
import { useToast } from "@/hooks/use-toast";

export function ScoringPanel() {
  const { okrs, transcript } = useSession();
  const { toast } = useToast();
  const [isExporting, setIsExporting] = React.useState(false);

  const calculateScore = (ratings: number[]) => {
    if (ratings.length === 0) return 0;
    return ratings.reduce((a, b) => a + b, 0) / ratings.length;
  };

  const employeeAvg = calculateScore(okrs.map(o => o.employeeRating));
  const managerAvg = calculateScore(okrs.map(o => o.managerRating));
  
  // Simple weighted score (could be more complex)
  const provisionalScore = (managerAvg * 0.7) + (employeeAvg * 0.3);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Mock blob creation
      const blob = new Blob([JSON.stringify({ okrs, transcript })], { type: 'application/json' });
      await audioAdapter.uploadArtifact(blob, { type: 'review_summary', date: new Date().toISOString() });
      toast({
        title: "Export Successful",
        description: "Review artifacts have been uploaded to the HR portal.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not upload artifacts.",
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-slate-900 text-slate-50 border-slate-800">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Provisional Score</CardTitle>
          <CardDescription className="text-slate-400">Calculated based on 70/30 manager/employee weight</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-5xl font-bold tracking-tighter">{provisionalScore.toFixed(1)}</span>
            <span className="text-xl text-slate-400 mb-1">/ 5.0</span>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Manager Average</span>
                <span>{managerAvg.toFixed(1)}</span>
              </div>
              <Progress value={managerAvg * 20} className="h-2 bg-slate-800" indicatorClassName="bg-purple-500" />
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Employee Self-Rating</span>
                <span>{employeeAvg.toFixed(1)}</span>
              </div>
              <Progress value={employeeAvg * 20} className="h-2 bg-slate-800" indicatorClassName="bg-blue-500" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h4 className="font-medium text-sm">Export Artifacts</h4>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="justify-start h-auto py-3 px-4">
            <Download className="h-4 w-4 mr-2" />
            <div className="text-left">
              <div className="text-xs font-semibold">PDF Report</div>
              <div className="text-[10px] text-muted-foreground">Full summary</div>
            </div>
          </Button>
          <Button 
            variant="outline" 
            className="justify-start h-auto py-3 px-4"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Share2 className="h-4 w-4 mr-2" />
            )}
            <div className="text-left">
              <div className="text-xs font-semibold">HR Portal</div>
              <div className="text-[10px] text-muted-foreground">Sync data</div>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
}
