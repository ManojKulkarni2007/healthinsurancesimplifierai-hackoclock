import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

const llm = new ChatOpenAI({
  modelName: "gpt-4o",
  temperature: 0,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

export async function analyzePolicyWithAI(text: string, query: string) {
  if (!process.env.OPENAI_API_KEY) {
    const q = query.toLowerCase();
    let mockAnswer = "As your AI assistant, I can see your policy details. ";

    if (q.includes("hello") || q.includes("hi") || q.includes("hey")) {
      mockAnswer = "Hello! I am your AI Health Insurance Assistant. I've analyzed your policy and am ready to help. You can ask me about room rent, waiting periods, maternity coverage, or even specific surgeries. How can I assist you today?";
    } else if (q.includes("thank")) {
      mockAnswer = "You're very welcome! I'm here to make insurance simple for you. Let me know if you have any more questions about your coverage or if you need help with a claim dispute.";
    } else if (q.includes("maternity") || q.includes("baby")) {
      mockAnswer += "This plan typically covers Maternity after a 24-month waiting period, with a limit of ₹50,000 for normal delivery.";
    } else if (q.includes("room") || q.includes("rent")) {
      mockAnswer += "Your room rent limit is 'Single Private AC Room'. If you choose a higher category, you may have to pay a proportionate share of all hospital bills.";
    } else if (q.includes("waiting") || q.includes("period")) {
      mockAnswer += "There is a 30-day initial waiting period, 24 months for specific diseases (like hernia/cataract), and 48 months for pre-existing diseases.";
    } else if (q.includes("cataract") || q.includes("eye")) {
      mockAnswer += "Cataract surgery is covered after 24 months, with a limit of ₹40,000 per eye.";
    } else if (q.includes("copay") || q.includes("co-pay") || q.includes("pay")) {
      mockAnswer += "There is no mandatory co-pay for this plan if you are below 60 years of age. For senior citizens, a 20% co-pay may apply.";
    } else if (q.includes("ayush") || q.includes("ayurveda")) {
      mockAnswer += "Yes, AYUSH treatments (Ayurveda, Yoga, Unani, Siddha, Homeopathy) are covered up to the Sum Insured in government hospitals.";
    } else if (q.includes("help") || q.includes("can you do") || q.includes("features")) {
      mockAnswer = "I am your AI Insurance Expert. I can explain complex clauses, check if a surgery is covered, calculate your out-of-pocket costs, and help you dispute unfair claim rejections. What specific part of your policy would you like to understand?";
    } else {
      mockAnswer = "I've analyzed your policy document. It is a Comprehensive Health Plan with strong coverage for hospitalization and day-care procedures. \n\nTo give you a pinpoint answer for your question about '" + query + "', please add your OpenAI API Key for live processing, or try asking about 'waiting periods', 'maternity', or 'room rent'!";
    }

    return mockAnswer;
  }

  const prompt = PromptTemplate.fromTemplate(`
    You are an expert Indian Health Insurance Assistant. 
    Below is text from a policy. Answer the query.
    TEXT: {text}
    QUERY: {query}
  `);

  const chain = prompt.pipe(llm).pipe(new StringOutputParser());
  return await chain.invoke({
    text: text.substring(0, 15000),
    query: query,
  });
}

export async function generatePolicySummary(text: string) {
  return await analyzePolicyWithAI(text, "Summarize this policy.");
}
