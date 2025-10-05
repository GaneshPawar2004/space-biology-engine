'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getSummaryAction, getKnowledgeGraphAction } from '@/app/actions';
import type { Publication, KnowledgeGraphData } from '@/lib/types';
import { Book, Calendar, FlaskConical, Link as LinkIcon, Users, BrainCircuit } from 'lucide-react';
import * as React from 'react';
import { Badge } from '../ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { ScrollArea } from '../ui/scroll-area';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import KnowledgeGraph from './knowledge-graph';

type PublicationCardProps = {
  publication: Publication;
  searchQuery: string;
  summary: string | undefined;
  updateSummary: (id: string, summary: string) => void;
};

const SUMMARY_SECTIONS = [
  'abstract',
  'introduction',
  'methods',
  'results',
  'conclusions',
] as const;

type SummarySection = (typeof SUMMARY_SECTIONS)[number];

export default function PublicationCard({
  publication,
  searchQuery,
  summary,
  updateSummary,
}: PublicationCardProps) {
  const [isSummarizing, setIsSummarizing] = React.useState(false);
  const [selectedSections, setSelectedSections] = React.useState<
    SummarySection[]
  >(['abstract']);
  const { toast } = useToast();

  const [isGeneratingGraph, setIsGeneratingGraph] = React.useState(false);
  const [graphData, setGraphData] = React.useState<KnowledgeGraphData | null>(null);

  const handleSummarize = async () => {
    if (selectedSections.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No sections selected',
        description: 'Please select at least one section to summarize.',
      });
      return;
    }

    setIsSummarizing(true);
    const sectionsToSummarize = selectedSections.reduce((acc, section) => {
      const content = publication[section as keyof Publication] as string;
      if (content) {
        acc[section] = content;
      }
      return acc;
    }, {} as Record<string, string>);

    const result = await getSummaryAction(sectionsToSummarize, searchQuery);
    if (result.summary) {
      updateSummary(publication.id, result.summary);
    } else if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Summarization Failed',
        description: result.error,
      });
    }
    setIsSummarizing(false);
  };
  
  const handleGenerateGraph = React.useCallback(async () => {
    if (graphData || isGeneratingGraph) return; 
    setIsGeneratingGraph(true);
    const result = await getKnowledgeGraphAction(publication.full_text);

    if (result.knowledgeGraph) {
        setGraphData(result.knowledgeGraph);
    } else if (result.error) {
        toast({
            variant: 'destructive',
            title: 'Knowledge Graph Failed',
            description: result.error,
        });
    }
    setIsGeneratingGraph(false);
  }, [publication.full_text, graphData, isGeneratingGraph, toast]);

  const handleSectionToggle = (section: SummarySection, checked: boolean) => {
    setSelectedSections(prev =>
      checked ? [...prev, section] : prev.filter(s => s !== section)
    );
  };
  
  const onDialogOpen = (open: boolean) => {
    if (open) {
      handleGenerateGraph();
    }
  }

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-headline font-semibold text-foreground leading-snug">
          {publication.title}
        </CardTitle>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground pt-2">
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            <span className="truncate">{publication.authors[0]} et al.</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span>{publication.year}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {publication.abstract}
        </p>
        <div className="flex flex-wrap gap-1 mt-4">
          {publication.keywords.slice(0, 3).map(keyword => (
            <Badge key={keyword} variant="secondary">
              {keyword}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex-col items-start gap-3">
        <Dialog onOpenChange={onDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="w-full">
              Read &amp; Summarize
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-4xl h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle className="font-headline">{publication.title}</DialogTitle>
              <DialogDescription>
                <div className="text-xs text-muted-foreground">
                  {publication.authors.join(', ')} ({publication.year})
                </div>
                <div>{publication.source_title}</div>
              </DialogDescription>
            </DialogHeader>
            <Tabs defaultValue="summary" className="flex-grow flex flex-col overflow-hidden">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="summary">Read & Summarize</TabsTrigger>
                <TabsTrigger value="graph">Knowledge Graph</TabsTrigger>
              </TabsList>
              <TabsContent value="summary" className="flex-grow overflow-auto">
                  <div className="space-y-4 rounded-lg border bg-secondary/50 p-4 my-4">
                    <h4 className="font-semibold text-foreground">AI-Generated Summary</h4>
                    
                    {isSummarizing && (
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    )}
                    {summary && !isSummarizing && (
                      <p className="text-sm leading-relaxed">{summary}</p>
                    )}
                    {!summary && !isSummarizing && (
                      <p className="text-sm text-muted-foreground">Select sections below and click "Get Summary" to generate a summary.</p>
                    )}
                    <div className="space-y-4 pt-4 border-t">
                      <p className="text-sm font-medium">Select sections to summarize:</p>
                      <div className="flex flex-wrap items-center gap-4">
                        {SUMMARY_SECTIONS.map(section => (
                          <div key={section} className="flex items-center gap-2">
                            <Checkbox
                              id={`${publication.id}-${section}`}
                              checked={selectedSections.includes(section)}
                              onCheckedChange={checked =>
                                handleSectionToggle(section, !!checked)
                              }
                              disabled={isSummarizing}
                            />
                            <Label
                              htmlFor={`${publication.id}-${section}`}
                              className="capitalize text-sm font-medium"
                            >
                              {section}
                            </Label>
                          </div>
                        ))}
                      </div>
                      <Button
                        size="sm"
                        onClick={handleSummarize}
                        disabled={isSummarizing || selectedSections.length === 0}
                        className="mt-2"
                      >
                        <FlaskConical className="mr-2 h-4 w-4" />
                        {isSummarizing ? 'Generating...' : `Get Summary for ${selectedSections.length} section(s)`}
                      </Button>
                    </div>
                  </div>

                  <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap py-4">
                    <h3 className="font-bold">Abstract</h3>
                    <p>{publication.abstract}</p>
                    <h3 className="font-bold">Introduction</h3>
                    <p>{publication.introduction}</p>
                    <h3 className="font-bold">Methods</h3>
                    <p>{publication.methods}</p>
                    <h3 className="font-bold">Results</h3>
                    <p>{publication.results}</p>
                    <h3 className="font-bold">Conclusion</h3>
                    <p>{publication.conclusions}</p>
                  </div>
              </TabsContent>
              <TabsContent value="graph" className="flex-grow h-full pt-4">
                <KnowledgeGraph graphData={graphData || undefined} isLoading={isGeneratingGraph} />
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
        <Button size="sm" asChild className="w-full">
          <a
            href={publication.source_link}
            target="_blank"
            rel="noopener noreferrer"
          >
            <LinkIcon className="mr-2 h-4 w-4" />
            View Source
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
