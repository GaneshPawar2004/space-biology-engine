'use server';

/**
 * @fileOverview This file defines a Genkit flow for summarizing NASA bioscience publications.
 *
 * - summarizePublication - An exported function that takes publication text and a search query (optional) and returns a concise AI-generated summary.
 * - SummarizePublicationInput - The input type for the summarizePublication function.
 * - SummarizePublicationOutput - The return type for the summarizePublication function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizePublicationInputSchema = z.object({
  sections: z
    .record(z.string())
    .describe(
      'A record of publication sections to summarize, where the key is the section name (e.g., abstract, introduction) and the value is the text content.'
    ),
  searchQuery: z
    .string()
    .optional()
    .describe(
      'An optional search query to focus the summarization on specific aspects relevant to the search.'
    ),
});

export type SummarizePublicationInput = z.infer<
  typeof SummarizePublicationInputSchema
>;

const SummarizePublicationOutputSchema = z.object({
  summary: z.string().describe('A concise AI-generated summary of the publication sections.'),
});

export type SummarizePublicationOutput = z.infer<
  typeof SummarizePublicationOutputSchema
>;

export async function summarizePublication(
  input: SummarizePublicationInput
): Promise<SummarizePublicationOutput> {
  return summarizePublicationFlow(input);
}

const summarizePublicationPrompt = ai.definePrompt({
  name: 'summarizePublicationPrompt',
  input: {schema: SummarizePublicationInputSchema},
  output: {schema: SummarizePublicationOutputSchema},
  prompt: `You are an AI assistant specializing in summarizing scientific publications, particularly those from NASA's bioscience research.

  Your goal is to provide a concise and informative summary of the given publication sections. Focus on key findings, experimental details (if applicable), and conclusions from the provided text.

  If a search query is provided, prioritize information relevant to that query in the summary.

  Here are the publication sections to summarize:
  {{#each sections}}
  ### {{ @key }}
  {{{ this }}}

  {{/each}}

  {{#if searchQuery}}The user has the following query: {{searchQuery}}{{/if}}
  Please create a comprehensive summary of the text provided above.
  `,
});

const summarizePublicationFlow = ai.defineFlow(
  {
    name: 'summarizePublicationFlow',
    inputSchema: SummarizePublicationInputSchema,
    outputSchema: SummarizePublicationOutputSchema,
  },
  async input => {
    const {output} = await summarizePublicationPrompt(input);
    return output!;
  }
);
