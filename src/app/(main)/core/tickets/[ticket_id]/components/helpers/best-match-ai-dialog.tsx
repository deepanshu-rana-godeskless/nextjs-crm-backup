"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar24 } from "@/components/ui/calendar";

interface BestMatchAgent {
  agent_id: number;
  field_rep_name: string;
  rating?: number;
  skills?: Array<{
    name: string;
    proficiency: string;
  }>;
}

interface BestMatchAiDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Time state
  bestMatchPreferredTime: Date | undefined;
  setBestMatchPreferredTime: (time: Date | undefined) => void;
  // Agent state
  filteredBestMatchAgents: BestMatchAgent[];
  selectedBestMatchAgent: string;
  setSelectedBestMatchAgent: (agent: string) => void;
  // Loading/success states
  bestMatchLoading: boolean;
  bestMatchScheduling: boolean;
  bestMatchScheduled: boolean;
  showNoAgentsFallback: boolean;
  // Config
  preferredTimeLimit: number;
  minRatingFilter: number;
  resetKey: number;
  // Handlers
  onSearch: () => void;
  onAssign: () => void;
  onClose: () => void;
}

export default function BestMatchAiDialog({
  open,
  onOpenChange,
  bestMatchPreferredTime,
  setBestMatchPreferredTime,
  filteredBestMatchAgents,
  selectedBestMatchAgent,
  setSelectedBestMatchAgent,
  bestMatchLoading,
  bestMatchScheduling,
  bestMatchScheduled,
  showNoAgentsFallback,
  preferredTimeLimit,
  minRatingFilter,
  resetKey,
  onSearch,
  onAssign,
  onClose,
}: BestMatchAiDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[100vh] overflow-y-auto overflow-x-visible">
        <DialogHeader className="gap-2 sticky top-0 bg-background">
          <DialogTitle className="text-base font-semibold">
            Best Match AI 
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            AI-powered job assignment that matches the right technician using real-time location, skills, availability, and parts.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4 overflow-y-auto">
          {/* Preferred Time Picker */}
          {!bestMatchScheduled && (
            <div className="space-y-2 relative z-50">
              <label className="text-sm font-medium">Preferred Time</label>
              <div className="relative mt-2">
                <Calendar24
                  key={`best-match-time-${resetKey}`}
                  value={bestMatchPreferredTime}
                  onChange={setBestMatchPreferredTime}
                  constraints={{ minOffsetMinutes: preferredTimeLimit, minuteStep: 15 }}
                />
                <div className="text-xs text-muted-foreground mt-2">
                  Note: Preferred time should be {preferredTimeLimit} minutes more than current time.
                </div>
              </div>
            </div>
          )}

          {/* Search & Clear Buttons */}
          {!bestMatchScheduled && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setBestMatchPreferredTime(undefined)}
                disabled={bestMatchLoading}
                className="flex-1"
              >
                Clear
              </Button>
              <Button
                onClick={onSearch}
                disabled={!bestMatchPreferredTime || bestMatchLoading}
                className="flex-1"
              >
                {bestMatchLoading ? "Finding Best Match..." : "Find Best Match"}
              </Button>
            </div>
          )}

          {/* Agent Results */}
          {!bestMatchScheduled && filteredBestMatchAgents.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Agent</label>
              <ScrollArea className="h-[200px] rounded-md border p-2">
                <RadioGroup
                  value={selectedBestMatchAgent}
                  onValueChange={setSelectedBestMatchAgent}
                  className="space-y-2"
                >
                {filteredBestMatchAgents.map((agent) => (
                  <div
                    key={agent.agent_id}
                    className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50 cursor-pointer"
                  >
                    <RadioGroupItem
                      value={String(agent.agent_id)}
                      id={`agent-${agent.agent_id}`}
                    />
                    <label
                      htmlFor={`agent-${agent.agent_id}`}
                      className="flex-1 cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {agent.field_rep_name}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          ⭐ {agent.rating?.toFixed(1) ?? "N/A"}
                        </Badge>
                      </div>
                      {agent.skills && agent.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {agent.skills.map((skill, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {skill.name} ({skill.proficiency})
                            </Badge>
                          ))}
                        </div>
                      )}
                    </label>
                  </div>
                ))}
              </RadioGroup>
            </ScrollArea>
          </div>
        )}

        {/* No Agents Fallback */}
        {showNoAgentsFallback && (
          <div className="text-center py-4 text-sm text-muted-foreground">
            <p>No agents meet the minimum rating requirement of {minRatingFilter} stars.</p>
            <p className="mt-1">Try a different time or adjust the rating filter in settings.</p>
          </div>
        )}

        {/* No Results Message */}
        {!bestMatchLoading && filteredBestMatchAgents.length === 0 && !showNoAgentsFallback && selectedBestMatchAgent === "" && bestMatchPreferredTime && (
          <div className="text-center py-4 text-sm text-muted-foreground">
            Click &quot;Find Best Match&quot; to let AI choose the best available agents.
          </div>
        )}

        {/* Success Message */}
        {bestMatchScheduled && (
          <div className="text-center py-6 space-y-2">
            <div className="text-4xl">✅</div>
            <p className="text-sm font-medium text-green-600 dark:text-green-400">
              Visit scheduled successfully!
            </p>
            <p className="text-xs text-muted-foreground">
              The agent has been assigned and the visit is now scheduled.
            </p>
          </div>
        )}
      </div>

      <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2">
        <Button variant="outline" onClick={onClose}>
          {bestMatchScheduled ? "Close" : "Cancel"}
        </Button>
        {!bestMatchScheduled && (
          <Button
            onClick={onAssign}
            disabled={!selectedBestMatchAgent || bestMatchScheduling}
          >
            {bestMatchScheduling ? "Scheduling..." : "Assign Agent"}
          </Button>
        )}
      </DialogFooter>
    </DialogContent>
  </Dialog>
  );
}