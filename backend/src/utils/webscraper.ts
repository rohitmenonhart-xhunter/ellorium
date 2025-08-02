import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';
import axios from 'axios';
import { WebsiteAnalysis } from '../types';

export class WebScraper {
  private static readonly MAX_CONTENT_LENGTH = 10000;
  private static readonly TIMEOUT = 30000;

  static async scrapeWebsite(url: string): Promise<WebsiteAnalysis> {
    try {
      // Validate URL
      const validatedUrl = this.validateUrl(url);
      
      // Try Puppeteer first for dynamic content
      let analysis = await this.scrapeWithPuppeteer(validatedUrl);
      
      // Fallback to axios + cheerio if Puppeteer fails
      if (!analysis.content || analysis.content.length < 100) {
        analysis = await this.scrapeWithAxios(validatedUrl);
      }

      return this.enhanceAnalysis(analysis);
    } catch (error) {
      console.error('Scraping error:', error);
      throw new Error(`Failed to scrape website: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static validateUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        throw new Error('Invalid protocol');
      }
      return urlObj.toString();
    } catch (error) {
      // Try adding https:// if missing
      try {
        return new URL(`https://${url}`).toString();
      } catch {
        throw new Error('Invalid URL format');
      }
    }
  }

  private static async scrapeWithPuppeteer(url: string): Promise<WebsiteAnalysis> {
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
      });

      const page = await browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
      
      await page.goto(url, { 
        waitUntil: 'networkidle2', 
        timeout: this.TIMEOUT 
      });

      // Extract content using page.evaluate - runs in browser context
      const content = await page.evaluate(() => {
        // Type assertion to handle browser global scope
        const doc = document as any;
        
        // Remove script and style elements
        const scripts = doc.querySelectorAll('script, style, nav, footer, header');
        scripts.forEach((el: any) => el.remove());

        const images = Array.from(doc.querySelectorAll('img')).map((img: any) => img.src);

        return {
          title: doc.title || '',
          description: doc.querySelector('meta[name="description"]')?.getAttribute('content') || '',
          content: doc.body?.innerText || '',
          images: images,
        };
      });

      return {
        title: content.title,
        description: content.description,
        content: content.content.slice(0, this.MAX_CONTENT_LENGTH),
        keywords: this.extractKeywords(content.content + ' ' + content.title),
        images: content.images.filter(img => this.isValidImageUrl(img)),
      };
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  private static async scrapeWithAxios(url: string): Promise<WebsiteAnalysis> {
    const response = await axios.get(url, {
      timeout: this.TIMEOUT,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const $ = cheerio.load(response.data);
    
    // Remove unwanted elements
    $('script, style, nav, footer, header').remove();

    const title = $('title').text() || '';
    const description = $('meta[name="description"]').attr('content') || 
                       $('meta[property="og:description"]').attr('content') || '';
    const content = $('body').text().replace(/\s+/g, ' ').trim();
    const images = $('img').map((_, el) => $(el).attr('src')).get()
                           .filter(src => src && this.isValidImageUrl(src));

    return {
      title,
      description,
      content: content.slice(0, this.MAX_CONTENT_LENGTH),
      keywords: this.extractKeywords(content + ' ' + title),
      images,
    };
  }

  private static extractKeywords(text: string): string[] {
    // Simple keyword extraction - remove common words and get frequent terms
    const commonWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did',
      'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'
    ]);

    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && !commonWords.has(word));

    const wordFreq = words.reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(wordFreq)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  }

  private static enhanceAnalysis(analysis: WebsiteAnalysis): WebsiteAnalysis {
    // Extract product information from content
    const productInfo = this.extractProductInfo(analysis.content);
    
    return {
      ...analysis,
      productInfo
    };
  }

  private static extractProductInfo(content: string): WebsiteAnalysis['productInfo'] {
    const priceRegex = /\$[\d,]+\.?\d*/g;
    const prices = content.match(priceRegex);

    // Simple heuristics for product detection
    const isProduct = /product|buy|price|shop|store|purchase|add to cart/i.test(content);
    
    if (!isProduct) return undefined;

    return {
      price: prices?.[0],
      category: this.guessCategory(content),
      features: this.extractFeatures(content)
    };
  }

  private static guessCategory(content: string): string {
    const categories = {
      'technology': /tech|software|app|digital|computer|phone|laptop/i,
      'fashion': /clothing|fashion|wear|style|dress|shirt|shoes/i,
      'food': /food|restaurant|cooking|recipe|meal|drink/i,
      'health': /health|fitness|medical|wellness|supplement/i,
      'home': /home|furniture|decor|kitchen|bedroom/i,
      'services': /service|consulting|support|help|solution/i
    };

    for (const [category, regex] of Object.entries(categories)) {
      if (regex.test(content)) return category;
    }

    return 'general';
  }

  private static extractFeatures(content: string): string[] {
    // Extract bullet points and list items that might be features
    const featureRegex = /(?:•|-)?\s*([A-Z][^.!?]*(?:feature|benefit|advantage|includes?|offers?)[^.!?]*)/gi;
    const matches = content.match(featureRegex);
    
    return matches?.slice(0, 5).map(match => match.trim()) || [];
  }

  private static isValidImageUrl(url: string): boolean {
    if (!url) return false;
    try {
      new URL(url);
      return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
    } catch {
      return false;
    }
  }
} 