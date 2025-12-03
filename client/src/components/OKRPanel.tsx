import React from 'react';
import { useSession } from '@/context/SessionContext';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function OKRPanel() {
  const { okrs, updateOKR, currentUser } = useSession();
  const isManager = currentUser?.role === 'Manager';

  return (
    <div className="space-y-6">
      {okrs.map((okr) => (
        <Card key={okr.id} className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1">
                <CardTitle className="text-base font-heading">{okr.title}</CardTitle>
                <p className="text-sm text-muted-foreground">{okr.description}</p>
              </div>
              {okr.needsReview && (
                <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200 gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Needs Review
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase">Employee Rating</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      disabled={currentUser?.role !== 'Employee'}
                      onClick={() => updateOKR(okr.id, { employeeRating: rating })}
                      className={cn(
                        "h-8 w-8 rounded-md flex items-center justify-center text-sm font-medium transition-colors border",
                        okr.employeeRating === rating 
                          ? "bg-primary text-primary-foreground border-primary" 
                          : "bg-background text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase">Manager Rating</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      disabled={!isManager}
                      onClick={() => updateOKR(okr.id, { managerRating: rating })}
                      className={cn(
                        "h-8 w-8 rounded-md flex items-center justify-center text-sm font-medium transition-colors border",
                        okr.managerRating === rating 
                          ? "bg-primary text-primary-foreground border-primary" 
                          : "bg-background text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {Math.abs(okr.employeeRating - okr.managerRating) >= 2 && (
              <div className="bg-red-50 border border-red-100 rounded-md p-3 text-xs text-red-800 flex gap-2 items-start">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p>Significant discrepancy detected ({okr.employeeRating} vs {okr.managerRating}). Please discuss the evidence for this rating.</p>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs">Evidence & Notes</Label>
              <Textarea 
                placeholder="Add links to dashboards, specific examples..." 
                value={okr.evidence}
                onChange={(e) => updateOKR(okr.id, { evidence: e.target.value })}
                className="min-h-[80px] text-sm resize-none bg-muted/20"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t">
              <div className="flex items-center space-x-2">
                <Switch 
                  id={`review-${okr.id}`} 
                  checked={okr.needsReview}
                  onCheckedChange={(checked) => updateOKR(okr.id, { needsReview: checked })}
                />
                <Label htmlFor={`review-${okr.id}`} className="text-sm text-muted-foreground">Flag for further review</Label>
              </div>
              {okr.employeeRating === okr.managerRating && (
                <div className="flex items-center text-green-600 text-xs font-medium">
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Aligned
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
