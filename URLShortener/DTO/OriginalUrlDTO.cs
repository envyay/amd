using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

namespace URLShortener.DTO;
public class OriginalUrlDTO
{
    [Required(ErrorMessage = "URL cannot be empty.")]
    [MaxLength(2000, ErrorMessage = "URL too long (Maximum 2000 characters).")]
    [Url(ErrorMessage = "URL is invalid. Please input URL valid (ex: https://example.com).")]
    public string Url { get; set; }
}