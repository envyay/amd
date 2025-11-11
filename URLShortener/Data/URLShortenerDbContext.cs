using Microsoft.EntityFrameworkCore;
using URLShortener.Data.Entities;

namespace URLShortener.Data;

public class URLShortenerDbContext : DbContext
{
    public URLShortenerDbContext(DbContextOptions<URLShortenerDbContext> options)
        : base(options)
    {
    }
    public DbSet<ShortUrl>  ShortUrls { get; set; }
}