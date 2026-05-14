class NLPService {
    static parseProductRequest(text) {
        text = text.toLowerCase();
        if (text.includes("laptop") || text.includes("computer")) return "laptop";
        if (text.includes("phone") || text.includes("smartphone")) return "smartphone";
        if (text.includes("shoe") || text.includes("sneaker")) return "shoe";
        return null;
    }

    static parseConstraints(text) {
        text = text.toLowerCase();
        let brand = null;
        let budget = null;

        // Common Brands
        const brands = ["apple", "dell", "asus", "samsung", "nike", "adidas"];
        for(let b of brands) {
            if (text.includes(b)) {
                brand = b;
                break;
            }
        }

        // Budget extraction (e.g., "under 1500", "under $1500", "around 100")
        const budgetMatch = text.match(/(under|around|below)\s*\$?(\d+)/) || text.match(/\$?(\d+)/);
        if (budgetMatch && budgetMatch.length > 1) {
            // Find the first capturing group that is a number
            for(let i=1; i<budgetMatch.length; i++){
                if(!isNaN(parseInt(budgetMatch[i]))){
                    budget = parseInt(budgetMatch[i]);
                    break;
                }
            }
        }

        return { brand, budget };
    }

    static parsePlatformPreference(text) {
        text = text.toLowerCase();
        if (text.includes("online") || text.includes("web") || text.includes("internet")) return "online";
        if (text.includes("offline") || text.includes("store") || text.includes("nearby") || text.includes("local")) return "offline";
        return null;
    }
}

window.NLPService = NLPService;
