const products = [
    {
        id: 1,
        name: "ZenBook Pro 15",
        category: "laptop",
        brand: "Asus",
        price: 1299,
        features: ["video editing", "lightweight", "good battery life", "OLED display", "16GB RAM"],
        rating: 4.8,
        reviews: ["Amazing battery life and performance for the price.", "Screen is gorgeous, perfect for video editing."],
        image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=300&q=80"
    },
    {
        id: 2,
        name: "MacBook Air M2",
        category: "laptop",
        brand: "Apple",
        price: 1199,
        features: ["lightweight", "good battery life", "premium build", "fast"],
        rating: 4.9,
        reviews: ["Best laptop I've ever owned. Battery lasts all day.", "Incredible performance, no fan noise."],
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=300&q=80"
    },
    {
        id: 3,
        name: "Dell XPS 13",
        category: "laptop",
        brand: "Dell",
        price: 1450,
        features: ["video editing", "compact", "4K display"],
        rating: 4.5,
        reviews: ["Beautiful screen, very compact.", "Gets a bit warm under heavy load."],
        image: "https://images.unsplash.com/photo-1593642702821-c823b13eb2a3?auto=format&fit=crop&w=300&q=80"
    },
    {
        id: 4,
        name: "Galaxy S23 Ultra",
        category: "smartphone",
        brand: "Samsung",
        price: 1199,
        features: ["great camera", "large screen", "stylus", "good battery life"],
        rating: 4.7,
        reviews: ["The camera is unbeatable. Zoom is crazy.", "Very heavy phone."],
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=300&q=80"
    },
    {
        id: 5,
        name: "Nike Air Zoom Pegasus 40",
        category: "shoe",
        brand: "Nike",
        price: 130,
        features: ["running", "comfortable", "lightweight"],
        rating: 4.6,
        reviews: ["Very comfortable for daily running.", "Great support, but the colors are a bit dull."],
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80"
    },
    {
        id: 6,
        name: "Adidas Ultraboost 1.0",
        category: "shoe",
        brand: "Adidas",
        price: 190,
        features: ["casual", "comfortable", "running"],
        rating: 4.8,
        reviews: ["Like walking on clouds, absolutely perfect.", "A bit expensive for a casual shoe."],
        image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=300&q=80"
    }
];

const stores = [
    { id: 101, name: "Tech Hub Electronics", address: "123 Main St", distance: "1.2 miles", inventory: [1, 3], rating: 4.5 },
    { id: 102, name: "Apple Store Downtown", address: "456 Market Sq", distance: "2.5 miles", inventory: [2], rating: 4.9 },
    { id: 103, name: "FootLocker City Mall", address: "202 Shopping Ave", distance: "3.1 miles", inventory: [5, 6], rating: 4.4 }
];

const web_inventory = [
    { website: "Amazon.com", url: "https://amazon.com", inventory: [1, 2, 3, 4, 5, 6], priceModifier: 0.95, delivery: "Prime 2-Day Delivery" },
    { website: "BestBuy.com", url: "https://bestbuy.com", inventory: [1, 2, 3, 4], priceModifier: 1.0, delivery: "Free Standard Shipping" },
    { website: "Nike.com", url: "https://nike.com", inventory: [5], priceModifier: 1.0, delivery: "Free Shipping for Members" },
    { website: "Adidas.com", url: "https://adidas.com", inventory: [6], priceModifier: 1.0, delivery: "Free Shipping" },
    { website: "B&H Photo Video", url: "https://bhphotovideo.com", inventory: [1, 2, 3], priceModifier: 0.98, delivery: "Free Expedited Shipping" }
];

window.FindQuickData = { products, stores, web_inventory };
