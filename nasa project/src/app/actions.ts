'use server';

import { summarizePublication } from '@/ai/flows/summarize-publication';
import { generateActionableInsights } from '@/ai/flows/generate-actionable-insights';
import { generateKnowledgeGraph } from '@/ai/flows/generate-knowledge-graph';
import { z } from 'zod';

export async function getSummaryAction(
  sections: Record<string, string>,
  searchQuery: string
) {
  try {
    const result = await summarizePublication({ sections, searchQuery });
    return { summary: result.summary };
  } catch (error) {
    console.error('Error getting summary:', error);
    return { error: 'Failed to generate summary. Please try again.' };
  }
}

export async function getInsightsAction(
  publicationSummaries: string[],
  query: string
) {
  if (publicationSummaries.length === 0) {
    return { error: 'No publication summaries available to generate insights.' };
  }
  try {
    const result = await generateActionableInsights({
      publicationSummaries,
      query,
    });
    return { insights: result.insights };
  } catch (error) {
    console.error('Error getting insights:', error);
    return {
      error: 'Failed to generate insights. Please try again.',
    };
  }
}

export async function getKnowledgeGraphAction(publicationText: string) {
  try {
    // This input validation schema was moved from the flow file
    // to avoid a 'use server' export error.
    const GenerateKnowledgeGraphInputSchema = z.object({
      publicationText: z
        .string()
        .describe('The full text of the research paper to analyze.'),
    });

    const validatedInput = GenerateKnowledgeGraphInputSchema.parse({ publicationText });
    const result = await generateKnowledgeGraph(validatedInput);
    return { knowledgeGraph: result };
  } catch (error) {
    console.error('Error generating knowledge graph:', error);
    // Handle Zod validation errors specifically if needed
    if (error instanceof z.ZodError) {
      return {
        error: 'Invalid input for knowledge graph generation.',
      };
    }
    return {
      error: 'Failed to generate knowledge graph. Please try again.',
    };
  }
}
