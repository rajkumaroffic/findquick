const express = require('express');
const cors = require('cors');
const google = require('googlethis');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
app.use(cors());
app.use(express.json());

// Scraper logic for real-time prices and images
async function scrapeProductData(url) {
    try {
        console.log(`Scraping: ${url}`);
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8'
            },
            timeout: 8000
        });

        const $ = cheerio.load(data);
        const result = { price: null, image: null };

        // Site-specific logic
        if (url.includes('amazon.')) {
            result.price = $('.a-price-whole').first().text().replace(/[^\d.]/g, '') || 
                          $('.a-offscreen').first().text().replace(/[^\d.]/g, '');
            // Amazon image extraction
            const imgData = $('#imgBlkFront').attr('data-a-dynamic-image') || 
                            $('#landingImage').attr('data-a-dynamic-image') ||
                            $('.a-dynamic-image').attr('data-a-dynamic-image');
            if (imgData) {
                try {
                    const imgs = JSON.parse(imgData);
                    result.image = Object.keys(imgs)[0]; // Grab the highest res or first one
                } catch(e) {}
            }
            if (!result.image) result.image = $('#landingImage').attr('src');
        } else if (url.includes('flipkart.')) {
            result.price = $('._30jeq3._16Jk6d').text().replace(/[^\d.]/g, '') || 
                          $('._30jeq3').text().replace(/[^\d.]/g, '');
            result.image = $('._396cs4._2amPTt._3qG0Vb').attr('src') || 
                          $('._2amPTt').attr('src') ||
                          $('img').filter((i, el) => $(el).attr('src')?.includes('product-wheels')).attr('src');
        }

        // Generic fallback for price
        if (!result.price) {
            const priceText = $('body').text().match(/(?:₹|Rs|INR)\s?(\d{1,3}(,\d{3})*(\.\d+)?)/i);
            if (priceText) result.price = priceText[1].replace(/,/g, '');
        }

        // Clean price
        if (result.price) {
            result.price = parseFloat(result.price);
        }

        return result;
    } catch (err) {
        console.warn(`Scraping failed for ${url}: ${err.message}`);
    }
    return { price: null, image: null };
}

// Helper to ensure a URL is a deep product page
function isProductPage(urlStr) {
    if (!urlStr) return false;
    const url = urlStr.toLowerCase();
    const blacklist = ['/s?', '/search', '?q=', '/results', 'search_query', '/c/', 'wikipedia.org', 'youtube.com'];
    if (blacklist.some(b => url.includes(b))) return false;
    
    const productIndicators = ['/dp/', '/gp/product/', '/p/', '/buy', '/product/', '/items/', '/shop/'];
    return productIndicators.some(indicator => url.includes(indicator));
}

app.post('/enrich-links', async (req, res) => {
    console.log("Received request to enrich links...");
    try {
        const products = req.body.data;
        const enrichedProducts = [];

        for (const item of products) {
            try {
                let query = `site:${item.websiteDomain} ${item.productName}`;
                let response = await google.search(query, { page: 0, safe: false });
                let validResult = response.results.find(r => isProductPage(r.url));

                if (!validResult) {
                    query = `buy ${item.productName} online India`;
                    response = await google.search(query, { page: 0, safe: false });
                    validResult = response.results.find(r => isProductPage(r.url));
                }

                if (validResult) {
                    item.url = validResult.url;
                    
                    // Visit the page to get REAL price and REAL image
                    const scraped = await scrapeProductData(item.url);
                    if (scraped.price) item.price = scraped.price;
                    if (scraped.image) item.productImage = scraped.image;

                    // Update website/domain
                    try {
                        const newUrl = new URL(item.url);
                        item.websiteDomain = newUrl.hostname.replace('www.', '');
                        let brandName = item.websiteDomain.split('.')[0];
                        item.website = brandName.charAt(0).toUpperCase() + brandName.slice(1);
                    } catch(e) {}
                } else {
                    item.url = `https://www.google.com/search?q=${encodeURIComponent('buy ' + item.productName + ' online India')}`;
                }
            } catch (err) {
                console.error("Enrichment error:", err.message);
            }
            enrichedProducts.push(item);
            await new Promise(r => setTimeout(r, 1000));
        }

        console.log("Enrichment complete.");
        res.json({ data: enrichedProducts });
    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Live Scraper Backend running on http://localhost:${PORT}`);
});
