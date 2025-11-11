using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace UserService.Controllers;

[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
[ApiController]
[Route("api/[controller]")]
public class UserController : Controller
{
    [HttpGet("Me")]
    public IActionResult Test()
    {   
        var userId = User.FindFirst("userId")?.Value;
        return Ok(userId);
    }
}