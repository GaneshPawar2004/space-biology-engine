'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';
import * as React from 'react';
import { getInsightsAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';

type InsightGeneratorProps = {
  summaries: string[];
  searchQuery: string;
};

export default function InsightGenerator({
  summaries,
  searchQuery,
}: InsightGeneratorProps) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [insights, setInsights] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    setIsGenerating(true);
    setInsights(''); // Clear previous insights

    const query = searchQuery || 'general bioscience trends';
    const result = await getInsightsAction(summaries, query);

    if (result.insights) {
      setInsights(result.insights);
    } else if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Insight Generation Failed',
        description: result.error,
      });
      setIsOpen(false); // Close dialog on error
    }
    setIsGenerating(false);
  };

  const hasSummaries = summaries.length > 0;

  return (
    <Card className="bg-gradient-to-br from-primary/20 to-background">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Lightbulb className="text-accent" />
          <span>Generate Actionable Insights</span>
        </CardTitle>
        <CardDescription>
          Use AI to synthesize findings, identify gaps, and discover trends from the summarized publications below.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={handleGenerate}
              disabled={!hasSummaries || isGenerating}
            >
              {isGenerating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Lightbulb className="mr-2 h-4 w-4" />
              )}
              {isGenerating ? 'Generating...' : `Generate from ${summaries.length} Summaries`}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="font-headline">AI-Generated Insights</DialogTitle>
              <DialogDescription>
                Analysis based on {summaries.length} publications related to '{searchQuery || 'general topics'}'.
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh] pr-4">
              <div
                className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap"
                dangerouslySetInnerHTML={{
                  __html: insights.replace(
                    /\* (.*?):/g,
                    '<br /><strong>$1:</strong>'
                  ),
                }}
              />
            </ScrollArea>
          </DialogContent>
        </Dialog>
        {!hasSummaries && (
          <p className="mt-2 text-sm text-muted-foreground">
            Generate some publication summaries first to enable insight generation.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
