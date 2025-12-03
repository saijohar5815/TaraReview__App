import React from 'react';
import { useSession } from '@/context/SessionContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function CompetencyPanel() {
  const { competencies, currentUser } = useSession();
  const isManager = currentUser?.role === 'Manager';

  return (
    <div className="space-y-6">
      {competencies.map((comp) => (
        <Card key={comp.id} className="border-l-4 border-l-indigo-500 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-heading">{comp.name}</CardTitle>
            <CardDescription>{comp.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="employee" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="employee">Employee Example</TabsTrigger>
                <TabsTrigger value="manager">Manager Example</TabsTrigger>
              </TabsList>
              
              <TabsContent value="employee" className="space-y-2">
                 <Label className="text-xs text-muted-foreground uppercase">STAR Format (Situation, Task, Action, Result)</Label>
                 <Textarea 
                   placeholder="Describe a specific situation where you demonstrated this competency..."
                   className="min-h-[120px] bg-blue-50/30 border-blue-100 focus-visible:ring-blue-500/20"
                   defaultValue={comp.employeeExample}
                   disabled={currentUser?.role !== 'Employee'}
                 />
                 {currentUser?.role === 'Employee' && (
                   <p className="text-[10px] text-muted-foreground text-right">Only you can edit this.</p>
                 )}
              </TabsContent>
              
              <TabsContent value="manager" className="space-y-2">
                 <Label className="text-xs text-muted-foreground uppercase">STAR Format (Situation, Task, Action, Result)</Label>
                 <Textarea 
                   placeholder="Manager's observation of this competency..."
                   className="min-h-[120px] bg-purple-50/30 border-purple-100 focus-visible:ring-purple-500/20"
                   defaultValue={comp.managerExample}
                   disabled={!isManager}
                 />
                 {isManager && (
                   <p className="text-[10px] text-muted-foreground text-right">Only managers can edit this.</p>
                 )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
