import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

const llm = new ChatOpenAI({
  modelName: "gpt-4o",
  maxTokens: 1000,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

export async function analyzeRejectionImage(base64Image: string) {
  if (!process.env.OPENAI_API_KEY) {
    // Return a high-quality demo response if no API key is present
    return {
      reason: "Pre-existing Disease (PED) Exclusion",
      summary: "The insurer claims your illness is 'Pre-existing'. However, your policy was issued 3 years ago. Under IRDAI Master Circular 2020, most PEDs are covered after a 24-month waiting period. You have strong grounds to dispute this.",
      clause_to_check: "Policy Exclusion 4.1 vs IRDAI Section 5(i) - Moratorium Period"
    };
  }

  const response = await llm.invoke([
    new HumanMessage({
      content: [
        {
          type: "text",
          text: "Analyze this insurance rejection letter. Extract the specific reason for rejection and any codes mentioned. Then, suggest which policy clause might be relevant to dispute this. Return as JSON with keys: reason, summary, clause_to_check."
        },
        {
          type: "image_url",
          image_url: {
            url: `data:image/jpeg;base64,${base64Image}`,
          },
        },
      ],
    }),
  ]);

  try {
    // Clean potential markdown from response
    const content = response.content.toString().replace(/```json|```/g, '');
    return JSON.parse(content);
  } catch (e) {
    return {
      reason: "Parsing Error",
      summary: response.content.toString(),
      clause_to_check: "Exclusions / Waiting Periods"
    };
  }
}
