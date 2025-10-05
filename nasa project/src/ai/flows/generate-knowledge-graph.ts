'use server';

/**
 * @fileOverview Generates a knowledge graph from publication text.
 *
 * - generateKnowledgeGraph - A function that takes publication text and returns a structured knowledge graph.
 * - GenerateKnowledgeGraphInput - The input type for the generateKnowledgeGraph function.
 * - KnowledgeGraphData - The return type for the generateKnowledgeGraph function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const NodeSchema = z.object({
  id: z.string().describe('A unique, kebab-case string ID.'),
  nodeType: z.enum([
    'Hypothesis',
    'Methodology',
    'Key-Finding',
    'Conclusion',
    'Background-Concept',
  ]),
  data: z.object({
    label: z.string().describe('A short title.'),
    detailedInfo: z
      .string()
      .describe(
        "A clear, detailed, and easy-to-understand explanation of the node's significance, written in simple terms for a general audience. Aim for 3-4 sentences."
      ),
  }),
});

const EdgeSchema = z.object({
  id: z.string().describe('A unique string ID (e.g., "e1").'),
  source: z.string().describe('The "id" of the source node.'),
  target: z.string().describe('The "id" of the target node.'),
  label: z.string().describe('A descriptive, verb-based label.'),
});

const KnowledgeGraphSchema = z.object({
  title: z
    .string()
    .describe('A Structured Knowledge Graph of the Research Paper'),
  nodes: z.array(NodeSchema),
  edges: z.array(EdgeSchema),
});

const GenerateKnowledgeGraphInputSchema = z.object({
  publicationText: z
    .string()
    .describe('The full text of the research paper to analyze.'),
});

export type GenerateKnowledgeGraphInput = z.infer<
  typeof GenerateKnowledgeGraphInputSchema
>;
export type KnowledgeGraphData = z.infer<typeof KnowledgeGraphSchema>;

export async function generateKnowledgeGraph(
  input: GenerateKnowledgeGraphInput
): Promise<KnowledgeGraphData> {
  return generateKnowledgeGraphFlow(input);
}

const knowledgeGraphPrompt = ai.definePrompt({
  name: 'knowledgeGraphPrompt',
  input: { schema: GenerateKnowledgeGraphInputSchema },
  output: { schema: KnowledgeGraphSchema },
  prompt: `
            You are a data extraction engine. Your only task is to populate a predefined, hierarchical knowledge graph structure with information from the provided text. You must follow the rules exactly.

            CRITICAL INSTRUCTIONS:
            1.  Your response MUST be a single, raw JSON object. Do not use markdown.
            2.  You MUST populate the predefined node categories and create the mandatory edges as defined below. Failure to do so is a critical error.

            DETAILED SCHEMA & MANDATORY RULES:

            1.  **Node Schema:** Each node object MUST have:
                - "id": A unique, kebab-case string ID.
                - "nodeType": A string from this exact list: ["Hypothesis", "Methodology", "Key-Finding", "Conclusion", "Background-Concept"].
                - "data": { 
                    "label": "A short title.", 
                    "detailedInfo": "A clear, detailed, and easy-to-understand explanation of the node's significance, written in simple terms for a general audience. Aim for 3-4 sentences." 
                }

            2.  **Strict Node Generation Rules (You MUST follow this):**
                - You MUST generate EXACTLY ONE node with the "nodeType" of "Hypothesis". This is the central question or thesis of the paper.
                - You MUST generate AT LEAST ONE node with the "nodeType" of "Methodology".
                - You MUST generate AT LEAST TWO nodes with the "nodeType" of "Key-Finding".
                - You MUST generate EXACTLY ONE node with the "nodeType" of "Conclusion". This represents the final impact or takeaway.
                - You MAY generate one or two "Background-Concept" nodes if needed for context.

            3.  **Edge Schema:** Each edge object MUST have:
                - "id": A unique string ID (e.g., "e1").
                - "source": The "id" of the source node.
                - "target": The "id" of the target node.
                - "label": A descriptive, verb-based label.

            4.  **Strict Edge Connection Rules (You MUST follow this to tell the story):**
                - Rule 1: A "Background-Concept" node (if it exists) MUST connect to the "Hypothesis" node with an edge labeled "provides context for".
                - Rule 2: The "Hypothesis" node MUST connect to a "Methodology" node with an edge labeled "was tested using" or "was investigated by".
                - Rule 3: Each "Methodology" node MUST connect to one or more "Key-Finding" nodes with an edge labeled "revealed" or "demonstrated".
                - Rule 4: At least one "Key-Finding" node MUST connect to the "Conclusion" node with an edge labeled "supports" or "leads to".
                - An empty or sparsely populated 'edges' array that does not follow this narrative flow is an absolute failure.

            Here is the text to analyze:
            ---
            {{{publicationText}}}
            ---
        `,
});

const generateKnowledgeGraphFlow = ai.defineFlow(
  {
    name: 'generateKnowledgeGraphFlow',
    inputSchema: GenerateKnowledgeGraphInputSchema,
    outputSchema: KnowledgeGraphSchema,
  },
  async input => {
    // Truncate for safety, though the model should handle large contexts.
    const truncatedText = input.publicationText.substring(0, 50000);
    const { output } = await knowledgeGraphPrompt({ publicationText: truncatedText });
    return output!;
  }
);
