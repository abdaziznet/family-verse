'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting connection paths between family members.
 *
 * - suggestConnectionPaths -  A function that suggests connection paths between family members.
 * - SuggestConnectionPathsInput - The input type for the suggestConnectionPaths function.
 * - SuggestConnectionPathsOutput - The return type for the suggestConnectionPaths function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestConnectionPathsInputSchema = z.object({
  userRole: z.string().describe('The role of the current user in the family.'),
  familyChart: z.string().describe('A representation of the family chart.'),
  familyMembers: z.array(z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    role: z.string(),
    parentId: z.string().nullable(),
  })).describe('A list of family members with their details.'),
});
export type SuggestConnectionPathsInput = z.infer<typeof SuggestConnectionPathsInputSchema>;

const SuggestConnectionPathsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of suggested connection paths and questions.'),
});
export type SuggestConnectionPathsOutput = z.infer<typeof SuggestConnectionPathsOutputSchema>;

export async function suggestConnectionPaths(input: SuggestConnectionPathsInput): Promise<SuggestConnectionPathsOutput> {
  return suggestConnectionPathsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestConnectionPathsPrompt',
  input: {schema: SuggestConnectionPathsInputSchema},
  output: {schema: SuggestConnectionPathsOutputSchema},
  prompt: `You are an AI assistant designed to foster deeper connections within families by suggesting interesting questions users can ask their family members.

  Based on the family chart and the current user's role, identify potentially overlooked or ignored connections between family members.
  Suggest conversation starters or questions that could help bridge these gaps and strengthen relationships.

  Family Chart:
  {{familyChart}}

  User Role: {{userRole}}

  Family Members:
  {{#each familyMembers}}
  - Name: {{this.name}}, Role: {{this.role}}
  {{/each}}

  Provide a list of suggestions for connection paths and questions to ask. Focus on unique insights that the current user can only get by talking with certain family members.
  For instance if the user is a grand child, and there is information that only their grand parents have, suggest they ask them about it.
  Suggestions should be clear and actionable, formatted for direct use.
  `,
});

const suggestConnectionPathsFlow = ai.defineFlow(
  {
    name: 'suggestConnectionPathsFlow',
    inputSchema: SuggestConnectionPathsInputSchema,
    outputSchema: SuggestConnectionPathsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
