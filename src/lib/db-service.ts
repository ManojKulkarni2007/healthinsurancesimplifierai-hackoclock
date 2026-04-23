import { db } from "./firebase";
import { collection, addDoc, getDocs, query, orderBy, limit } from "firebase/firestore";
import { PolicyData } from "./types";

export async function savePolicyToDB(data: PolicyData, userId?: string) {
  try {
    const response = await fetch('/api/policies/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, userId }),
    });
    
    const result = await response.json();
    if (result.success) {
      console.log("Policy saved to SQLite with ID: ", result.id);
      return result.id;
    }
    return null;
  } catch (e) {
    console.error("Error saving to SQLite: ", e);
    return null;
  }
}

export async function getRecentPolicies() {
  try {
    const q = query(collection(db, "policies"), orderBy("timestamp", "desc"), limit(5));
    const querySnapshot = await getDocs(q);
    const policies: any[] = [];
    querySnapshot.forEach((doc) => {
      policies.push({ id: doc.id, ...doc.data() });
    });
    return policies;
  } catch (e) {
    console.error("Error fetching policies: ", e);
    return [];
  }
}
