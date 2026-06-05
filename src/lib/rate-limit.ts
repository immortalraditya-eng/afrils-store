export class RateLimiter {
  private tokenCache = new Map<string, number[]>();

  constructor(
    public maxRequests: number,
    public windowMs: number
  ) {}

  public check(ip: string): boolean {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    // Get existing timestamps for this IP
    const timestamps = this.tokenCache.get(ip) || [];
    
    // Filter out old timestamps
    const validTimestamps = timestamps.filter(ts => ts > windowStart);
    
    if (validTimestamps.length >= this.maxRequests) {
      // Too many requests
      this.tokenCache.set(ip, validTimestamps);
      return false;
    }

    // Add current request
    validTimestamps.push(now);
    this.tokenCache.set(ip, validTimestamps);
    return true;
  }
}

// Global instances for different API routes
// E.g. max 5 requests per minute for register
export const registerRateLimiter = new RateLimiter(5, 60 * 1000); 
export const loginRateLimiter = new RateLimiter(10, 60 * 1000); 
