using Microsoft.AspNetCore.Identity;

namespace UserService.Data.Entities;

public class User : IdentityUser
{
    public String? FullName { get; set; }
}