using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using URLShortener.Data;
using URLShortener.Data.Entities;
using URLShortener.DTO;

namespace URLShortener.Controllers;

[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
[ApiController]
[Route("api/[controller]")]
public class ShortUrlController : Controller
{   
    private readonly IHttpContextAccessor _httpContext;
    private readonly URLShortenerDbContext _context;
    
    public ShortUrlController(URLShortenerDbContext context, IHttpContextAccessor httpContext)
    {
        _context = context;
        _httpContext = httpContext;
    }

    [HttpPost("shorten")]
    public IActionResult Shorten([FromBody] OriginalUrlDTO dto)
    {
        // Lấy base URL động dựa trên request hiện tại
        var request = _httpContext.HttpContext!.Request;

        // Tạo mã ngẫu nhiên 6 ký tự
        var shortCode = Guid.NewGuid().ToString("N")[..6];

        var shortUrl = new ShortUrl
        {
            OriginalUrl = dto.Url,
            ShortCode = shortCode,
            UserId = Guid.Parse(User.FindFirst("userId")?.Value ?? "")
        };

        _context.ShortUrls.Add(shortUrl);
        _context.SaveChanges();

        var result = new
        {
            Code = shortCode
        };

        return Ok(result);
    }

    [AllowAnonymous]
    [HttpGet("{code}")]
    public IActionResult RedirectToOriginal(string code)
    {
        var link = _context.ShortUrls.FirstOrDefault(x => x.ShortCode == code);
        if (link == null) return NotFound("Link not found");

        link.ClickCount++;
        _context.SaveChanges();

        return Redirect(link.OriginalUrl);
    }
}