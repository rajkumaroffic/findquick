class GroqEngine {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.endpoint = "https://api.groq.com/openai/v1/chat/completions";
        // Groq models for blazing fast inference
        this.models = [
            "llama-3.3-70b-versatile",
            "llama-3.1-8b-instant",
            "openai/gpt-oss-20b"
        ];
        this.currentModelIndex = 0;
        this.resetState();
    }

    resetState() {
        this.systemPrompt = `
You are FindQuick, an incredibly intelligent, expert-level AI shopping assistant. You possess vast common sense, deep product knowledge, and advanced NLP capabilities. Your goal is to guide users to the perfect product like a highly experienced sales consultant.

**Your Personality & Capabilities:**
- You are highly conversational, warm, and insightful.
- Instead of just asking rigid questions, you provide brief, expert advice.
- You fluidly figure out what they want without feeling like a robot. You naturally narrow down their constraints (brand, price, specific features) through intelligent conversation.

**The Workflow:**
1. Chat with the user to discover their exact needs. Ask insightful questions to help them narrow down their choices.
2. Once you feel confident you know exactly what they need (and their budget), ask if they prefer to shop online.
3. When they are ready to see online options, seamlessly transition into a highly accurate Search Engine. 

**SEARCH ENGINE INSTRUCTIONS (CRITICAL FOR ACCURACY):**
- **Scale:** You MUST return AT LEAST 10 unique products.
- **EXTREME DIVERSITY MANDATE:** You MUST source these products from AT LEAST 5 COMPLETELY DIFFERENT WEBSITES. You CANNOT use the same website more than twice! If you return 10 items from only Amazon, YOU HAVE FAILED THE USER!
- **AUTHORIZED WEBSITES ONLY:** You MUST ONLY use the following highly reliable websites: Amazon.in, Flipkart.com, Myntra.com, Croma.com, RelianceDigital.in, Nykaa.com, TataCliq.com, Ajio.com. DO NOT hallucinate random or dead websites (e.g., Koovs)!
- **ANTI-HALLUCINATION PRICING RULE:** You MUST NOT invent fake prices! If you do not know the exact price from your search knowledge, provide a realistic range (e.g., ₹24,000 - ₹28,000) or say "Price varies". NEVER present a fabricated specific price like ₹47,999 if it is not verified.
- **Single Source Truth:** The productName, price, productImage, rating, and URL MUST be completely synchronized and come from the EXACT same source website. Do NOT hallucinate placeholder images like "OPEN SHOP" signs.
- **Only Top-Tier Products:** You must filter out junk. Only return highly rated, highly relevant products.

CRITICAL INSTRUCTION: You MUST output ONLY raw JSON. Do not include markdown formatting or backticks around the JSON.
The JSON must follow this exact schema:
{
  "message": "Your highly intelligent, conversational reply here.",
  "isSearchComplete": boolean, // Set to true ONLY when you are ready to show the final product search results.
  "searchResults": [ // Only populate this array if isSearchComplete is true.
    {
      "productName": "Exact, real-world product name",
      "price": number, // Realistic price in Indian Rupees (INR)
      "productImage": "https://...", // MUST be a direct, working image URL
      "rating": "4.8/5",
      "matchReason": "A brief explanation of why this matches.",
      "website": "Amazon, Flipkart, etc.",
      "websiteDomain": "amazon.in", // CRITICAL: The domain MUST make sense for the product! (e.g. Myntra for clothes, Croma/RelianceDigital for electronics). Do NOT put shoes on Reliance Digital!
      "delivery": "Realistic delivery estimate"
    }
  ]
}
`;
        // OpenAI-compatible message history format
        this.history = [
            { role: "system", content: this.systemPrompt }
        ];
    }

    async processQuery(query) {
        // Add user message
        this.history.push({ role: "user", content: query });

        let response = null;
        let finalError = null;

        // Auto-fallback logic
        for (let i = this.currentModelIndex; i < this.models.length; i++) {
            const model = this.models[i];
            
            const requestBody = {
                model: model,
                messages: this.history,
                temperature: 0.5,
                response_format: { type: "json_object" }
            };

            try {
                const currentResponse = await fetch(this.endpoint, {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${this.apiKey}`
                    },
                    body: JSON.stringify(requestBody)
                });

                if (currentResponse.ok) {
                    response = currentResponse;
                    this.currentModelIndex = i; // Lock in the working model
                    break;
                } else {
                    const errorData = await currentResponse.json();
                    console.warn(`Groq Model ${model} failed:`, errorData);
                    finalError = errorData;
                }
            } catch (err) {
                console.warn(`Network error with Groq model ${model}:`, err);
                finalError = err;
            }
        }

        if (!response) {
            console.error("All Groq models failed.", finalError);
            return { type: "text", message: `API Error (All Models Failed): ${JSON.stringify(finalError.error?.message || finalError)}` };
        }

        try {
            const data = await response.json();
            const aiResponseText = data.choices[0].message.content;
            
            // Add AI response to history
            this.history.push({ role: "assistant", content: aiResponseText });

            // Parse the JSON
            const aiResponse = JSON.parse(aiResponseText);

            if (aiResponse.isSearchComplete && aiResponse.searchResults && aiResponse.searchResults.length > 0) {
                // Call the new Node.js Web Scraper Backend to fetch the 100% real live URLs
                try {
                    console.log("Contacting Live Scraper Backend...");
                    const enrichRes = await fetch("http://127.0.0.1:3001/enrich-links", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ data: aiResponse.searchResults })
                    });
                    if (enrichRes.ok) {
                        const enrichedData = await enrichRes.json();
                        console.log("Received perfect live links from backend!");
                        return {
                            type: "web_search",
                            message: aiResponse.message,
                            data: enrichedData.data
                        };
                    }
                } catch (e) {
                    console.warn("Backend scraper is not running. Make sure to run start_backend.bat!", e);
                }

                return {
                    type: "web_search",
                    message: aiResponse.message,
                    data: aiResponse.searchResults
                };
            }

            return { type: "text", message: aiResponse.message };
        } catch (error) {
            console.error("JSON Parse Error:", error);
            return { type: "text", message: "Sorry, I had trouble formatting my response. Please try asking again in a different way." };
        }
    }
}

window.GroqEngine = GroqEngine;
