import { PlaywrightCrawler } from '@crawlee/playwright';
import { Actor } from 'apify';
import { router } from './routes.js';

await Actor.init();
const input = (await Actor.getInput()) ?? {};
const query = input.query || 'kamp çadırı';
const maxItems = input.maxItems || 24;
const sites = (input.sites && input.sites.length) ? input.sites : ['trendyol', 'hepsiburada', 'n11', 'amazon'];

const SEARCH = {
    trendyol: (q) => `https://www.trendyol.com/sr?q=${encodeURIComponent(q)}`,
    hepsiburada: (q) => `https://www.hepsiburada.com/ara?q=${encodeURIComponent(q)}`,
    n11: (q) => `https://www.n11.com/arama?q=${encodeURIComponent(q)}`,
    amazon: (q) => `https://www.amazon.com.tr/s?k=${encodeURIComponent(q)}`,
};

const proxyConfiguration = await Actor.createProxyConfiguration({ groups: ['RESIDENTIAL'], countryCode: 'TR' });

const requests = (input.startUrls && input.startUrls.length)
    ? input.startUrls.map((u) => ({ url: typeof u === 'string' ? u : u.url, userData: { maxItems } }))
    : sites.filter((s) => SEARCH[s]).map((s) => ({ url: SEARCH[s](query), userData: { maxItems, site: s } }));

const crawler = new PlaywrightCrawler({
    proxyConfiguration, requestHandler: router,
    maxRequestsPerCrawl: 20, maxRequestRetries: 8, retryOnBlocked: true,
    navigationTimeoutSecs: 60, sessionPoolOptions: { sessionOptions: { maxUsageCount: 3 } },
    launchContext: { launchOptions: { args: ['--disable-gpu'] } },
});
await crawler.run(requests);
await Actor.exit();
