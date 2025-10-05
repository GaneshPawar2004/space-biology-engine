'use server';

/**
 * @fileOverview Generates actionable insights for mission planners from publication data.
 *
 * - generateActionableInsights - A function that generates insights.
 * - GenerateActionableInsightsInput - The input type for the generateActionableInsights function.
 * - GenerateActionableInsightsOutput - The return type for the generateActionableInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateActionableInsightsInputSchema = z.object({
  query: z.string().describe('The search query to focus the insights on.'),
  publicationSummaries: z.array(z.string()).describe('Summaries of the publications to analyze.'),
});
export type GenerateActionableInsightsInput = z.infer<typeof GenerateActionableInsightsInputSchema>;

const GenerateActionableInsightsOutputSchema = z.object({
  insights: z.string().describe('The generated actionable insights.'),
});
export type GenerateActionableInsightsOutput = z.infer<typeof GenerateActionableInsightsOutputSchema>;

export async function generateActionableInsights(input: GenerateActionableInsightsInput): Promise<GenerateActionableInsightsOutput> {
  return generateActionableInsightsFlow(input);
}

const insightGenerationPrompt = ai.definePrompt({
  name: 'insightGenerationPrompt',
  input: {schema: GenerateActionableInsightsInputSchema},
  output: {schema: GenerateActionableInsightsOutputSchema},
  prompt: `You are an AI assistant helping mission planners identify scientific progress, knowledge gaps, areas of consensus/disagreement, and actionable insights for future missions based on a collection of publication summaries.

  The user is interested in: {{{query}}}

  Analyze the following publication summaries to identify key insights related to the user's query:

  {{#each publicationSummaries}}
  - {{{this}}}
  {{/each}}

  Focus on identifying:
  * Scientific progress:
  * Knowledge gaps:
  * Areas of consensus/disagreement:
  * Actionable insights:

  Provide a concise summary of your findings.
  `, // Ensure proper Handlebars usage
});

const generateActionableInsightsFlow = ai.defineFlow(
  {
    name: 'generateActionableInsightsFlow',
    inputSchema: GenerateActionableInsightsInputSchema,
    outputSchema: GenerateActionableInsightsOutputSchema,
  },
  async input => {
    const {output} = await insightGenerationPrompt(input);
    return output!;
  }
);
