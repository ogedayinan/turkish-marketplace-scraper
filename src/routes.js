import { createPlaywrightRouter, Dataset } from '@crawlee/playwright';
export const router = createPlaywrightRouter();

router.addDefaultHandler(async (ctx) => {
    const url = ctx.request.url;
    if (url.includes('hepsiburada.com')) return scrapeHepsiburada(ctx);
    if (url.includes('n11.com')) return scrapeN11(ctx);
    if (url.includes('amazon.com.tr')) return scrapeAmazon(ctx);
    return scrapeTrendyol(ctx);
});

const scroll = (page) => page.evaluate(async () => { for (let i=0;i<4;i++){ window.scrollBy(0,1200); await new Promise(r=>setTimeout(r,500)); } });

async function scrapeTrendyol({ page, request, log }) {
    const max = request.userData?.maxItems || 24;
    await page.waitForSelector('.product-card', { timeout: 25000 });
    await scroll(page); await page.waitForTimeout(1500);
    const items = await page.$$eval('.product-card', (cards, max) => {
        const T = (el, t) => el.querySelector(`[data-testid="${t}"]`)?.innerText?.trim().replace(/\s+/g,' ') || null;
        return cards.slice(0, max).map((c) => { const h = c.getAttribute('href'); return { site:'trendyol', title: T(c,'brand-name-wrapper')||T(c,'info-wrapper-div'), price: T(c,'single-price')||T(c,'price-section'), rating: null, link: h?('https://www.trendyol.com'+h):null }; }).filter(p=>p.title&&p.price);
    }, max);
    log.info(`trendyol: ${items.length} urun`); await Dataset.pushData(items);
}

async function scrapeHepsiburada({ page, request, log }) {
    const max = request.userData?.maxItems || 24;
    await page.waitForSelector('[class*="productCardRoot"]', { timeout: 25000 });
    await scroll(page); await page.waitForTimeout(1500);
    const items = await page.$$eval('[class*="productCardRoot"]', (cards, max) => {
        const T = (el, p) => el.querySelector(`[data-test-id^="${p}"]`)?.innerText?.trim().replace(/\s+/g,' ') || null;
        return cards.slice(0, max).map((c) => { const a = c.querySelector('a[href]'); return { site:'hepsiburada', title: T(c,'title-'), price: T(c,'final-price-'), rating: T(c,'rating-'), link: a?(a.href||null):null }; }).filter(p=>p.title);
    }, max);
    log.info(`hepsiburada: ${items.length} urun`); await Dataset.pushData(items);
}

async function scrapeN11({ page, request, log }) {
    const max = request.userData?.maxItems || 24;
    await page.waitForSelector('a[href*="/urun/"]', { timeout: 25000 });
    await scroll(page); await page.waitForTimeout(1500);
    const items = await page.$$eval('a[href*="/urun/"]', (cards, max) => {
        const q = (el, s) => el.querySelector(s)?.innerText?.trim().replace(/\s+/g,' ') || null;
        const seen = new Set(); const out = [];
        for (const c of cards) {
            const title = q(c, '.product-item-title');
            if (!title || seen.has(title)) continue; seen.add(title);
            const href = c.getAttribute('href');
            let pr = q(c,'.basket-price')||q(c,'.price-area .price')||q(c,'.price');
            if (pr) { const m = pr.match(/[\d.,]+\s*TL/g); if (m) pr = m[m.length-1]; }
            out.push({ site:'n11', title, price: pr, rating: q(c,'[class*="ratingText"]')||q(c,'[class*="point"]'), link: href?(href.startsWith('http')?href:'https://www.n11.com'+href):null });
            if (out.length >= max) break;
        }
        return out;
    }, max);
    log.info(`n11: ${items.length} urun`); await Dataset.pushData(items);
}

async function scrapeAmazon({ page, request, log }) {
    const max = request.userData?.maxItems || 24;
    await page.waitForSelector('div[data-component-type="s-search-result"]', { timeout: 25000 });
    await scroll(page); await page.waitForTimeout(1500);
    const items = await page.$$eval('div[data-component-type="s-search-result"]', (cards, max) => {
        const txt = (el, s) => { const e = el.querySelector(s); return e ? (e.textContent || '').trim().replace(/\s+/g,' ') : null; };
        return cards.slice(0, max).map((c) => {
            const a = c.querySelector('a.a-link-normal[href*="/dp/"], h2 a');
            const href = a?.getAttribute('href');
            const rating = txt(c, '.a-icon-alt');
            const reviews = txt(c, '.a-size-base.s-underline-text');
            return { site:'amazon', title: txt(c,'h2 span')||txt(c,'[data-cy="title-recipe"] span'), price: txt(c,'.a-price .a-offscreen')||txt(c,'.a-price'), rating: rating?(rating+(reviews?(' ('+reviews+')'):'')):null, link: href?(href.startsWith('http')?href:'https://www.amazon.com.tr'+href):null };
        }).filter(p=>p.title);
    }, max);
    log.info(`amazon: ${items.length} urun`); await Dataset.pushData(items);
}
