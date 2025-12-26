const { test, expect } = require('@playwright/test');

// 1. DATA: Comprehensive List of Brands
// Extracted from your previous logs and snapshots.
const BRANDS = [
    'Gloster',
    'Barlow Tyrie',
    'Kingsley Bate',
    'Tuuci',
    'Nardi',
    'Polywood',
    'POVL Outdoor',
    'Ratana',
    'Bernhardt Exteriors',
    'Sika Design',
    'Skyline Design',
    'Tupelo Goods',
    'Ledge',
    'Cane-line',
    'Shademaker',
    'Bromic Heating',
    'Travis Industries',
    'Treasure Garden',
    'Jensen Outdoor'
];

const START_URL = 'https://authenteak.com/';

test.use({ viewport: { width: 1280, height: 720 } });

// Helper to dismiss modal
const dismissRejoinerModal = async (page) => {
    const closeButtons = page.locator('dialog button, [role="dialog"] button').filter({ hasText: /no thanks|close/i });
    if (await closeButtons.first().isVisible({ timeout: 4000 }).catch(() => false)) {
        await closeButtons.first().click();
    }
};

test.describe('Search Functionality - Brand Coverage', () => {

    // 2. LOOP: Generate a unique test case for every brand
    for (const brandName of BRANDS) {
        test(`Search for Brand: ${brandName}`, async ({ page }) => {
            console.log(`\n🔎 Testing Search for: "${brandName}"`);
            
            // A. Setup
            await page.goto(START_URL, { waitUntil: 'domcontentloaded' });
            await dismissRejoinerModal(page);

            // B. Find Search Bar
            // Using getByLabel for robust accessibility targeting
            const searchInput = page.getByLabel('What are you looking for today?');
            await expect(searchInput).toBeVisible();

            // C. Execute Search
            await searchInput.fill(brandName);
            await searchInput.press('Enter');

            // Wait for results to load (URL change or product grid)
            await page.waitForURL(/search|q=/i, { timeout: 20000 });

            // D. Verify Results
            const currentUrl = page.url();
            console.log(`   🔗 Navigated to: ${currentUrl}`);
            
            // Check 1: URL should usually contain the brand name (sanitized)
            // We strip spaces for URL encoding checks (e.g. "Kingsley Bate" -> "Kingsley%20Bate")
            const urlEncodedBrand = encodeURIComponent(brandName).replace(/%20/g, '+');
            const simpleBrand = brandName.toLowerCase().split(' ')[0]; // Fallback check for partial matches
            
            const urlMatches = currentUrl.includes(urlEncodedBrand) || 
                               currentUrl.includes(brandName.replace(/ /g, '+')) ||
                               currentUrl.toLowerCase().includes(simpleBrand);
            
            expect(urlMatches).toBeTruthy();

            // Check 2: Verify Product Cards are displayed
            const productCardSelector = 'article[class*="Card"], a[href*="/p/"]:has(img)';
            
            // Wait for grid
            await expect(page.locator(productCardSelector).first()).toBeVisible({ timeout: 10000 });
            
            const count = await page.locator(productCardSelector).count();
            console.log(`   ✅ Found ${count} products for "${brandName}".`);
            
            expect(count).toBeGreaterThan(0);

            // Check 3: Content Relevance (Optional but recommended)
            // Verify the first product actually relates to the brand
            const firstTitle = await page.locator(productCardSelector).first().innerText();
            if (firstTitle.toLowerCase().includes(brandName.toLowerCase())) {
                console.log(`   ✨ Relevance confirmed: First item is "${firstTitle.substring(0, 30)}..."`);
            } else {
                console.log(`   ℹ️ Note: First item "${firstTitle}" did not explicitly match brand string (might be correct behavior for broad searches).`);
            }
        });
    }
});