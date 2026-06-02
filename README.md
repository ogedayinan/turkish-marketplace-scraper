# Trendyol, Hepsiburada, n11 & Amazon TR Scraper 🇹🇷
\n▶️ **Run it instantly on [Apify](https://apify.com/great_saint/cinar-scraper)** — no setup, residential proxies included.


Scrape products from **Turkey's 4 biggest e-commerce marketplaces** in a single run — with just one search keyword. Where ordinary scrapers get blocked by Cloudflare and anti-bot, this Actor uses **residential proxies** to reliably get the data.

## 🛒 Supported marketplaces
- **Trendyol**
- **Hepsiburada** — incl. rating & review count
- **n11**
- **Amazon TR** — incl. rating

## 📦 What you get
For every product: `site`, `title`, `price`, `rating`, `link`.

## 💡 Use cases
- 💰 **Price comparison** across all major TR marketplaces at once
- 📊 **Competitor & market research** — what sells, at what price
- 📈 **Repricing / monitoring** your own listings vs. competitors

## ⚙️ Input
| Field | Description |
|-------|-------------|
| `query` | Search keyword (e.g. `kamp çadırı`) |
| `sites` | Marketplaces: Trendyol / Hepsiburada / n11 / Amazon |
| `maxItems` | Max products per marketplace |
| `startUrls` | *(Optional)* direct marketplace URLs instead of a keyword |

## 📤 Example output
```json
{
  "site": "hepsiburada",
  "title": "Onetick 6 Kişilik Dayanıklı Kamp Çadırı",
  "price": "999 TL",
  "rating": "4.2, 796 değerlendirme",
  "link": "https://www.hepsiburada.com/..."
}
```

## ℹ️ Notes
- **Residential proxies recommended** — they reliably bypass marketplace anti-bot (Cloudflare, Robot Check).
- Rating & review counts are returned where the marketplace shows them on listing pages (Hepsiburada & Amazon are richest).
- Need another marketplace (ÇiçekSepeti, PttAVM…)? Reach out.
