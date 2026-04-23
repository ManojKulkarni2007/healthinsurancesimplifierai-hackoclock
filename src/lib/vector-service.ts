import { ChromaClient } from 'chromadb';

// Initialize the Chroma client
const client = new ChromaClient();

/**
 * Adds policy clauses to the vector database for semantic search.
 */
export async function addPolicyToVectorStore(policyId: string, chunks: string[]) {
  try {
    const collection = await client.getOrCreateCollection({ 
      name: "policy_clauses" 
    });
    
    await collection.add({
      ids: chunks.map((_, i) => `${policyId}_${i}`),
      metadatas: chunks.map(() => ({ policyId })),
      documents: chunks
    });
    
    console.log(`Successfully added ${chunks.length} chunks to vector store for policy ${policyId}`);
    return "policy_clauses";
  } catch (error) {
    console.error('Error adding to vector store:', error);
    throw error;
  }
}

/**
 * Searches for relevant policy clauses based on a user query.
 */
export async function searchPolicyClauses(query: string, policyId: string) {
  try {
    const collection = await client.getOrCreateCollection({ 
      name: "policy_clauses" 
    });
    
    const results = await collection.query({
      queryTexts: [query],
      nResults: 3,
      where: { policyId }
    });
    
    return results.documents[0];
  } catch (error) {
    console.error('Error searching vector store:', error);
    return [];
  }
}
