using System.Net.Http.Headers;
using FE.Models;
using Microsoft.AspNetCore.Mvc;

namespace FE.Controllers;

public class AuthController : Controller
{
    private readonly HttpClient _httpClient;
    
    public AuthController(IHttpClientFactory  httpClientFactory)
    {
        _httpClient = httpClientFactory.CreateClient("API");
    }
    
    [HttpPost]
    public async Task<IActionResult> Login(string email, string password)
    {
        var body = new { Email = email, Password = password };
        var response = await _httpClient.PostAsJsonAsync("user/api/Auth/login", body);

        if (response.IsSuccessStatusCode)
        {
            var res = await response.Content.ReadFromJsonAsync<LoginResponse>();
            var token = res?.Token ?? "";
            if (token != "")
            {
                HttpContext.Session.SetString("AccessToken", token);
                // _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
                return RedirectToAction("Index", "Home");
            }
        }

        ViewBag.Error = "Login failed";
        return View();
    }

    [HttpPost]
    public async Task<IActionResult> Register(string email, string password, string fullName)
    {
        var body = new {Email = email, Password = password, FullName = fullName};
        var response = await _httpClient.PostAsJsonAsync("user/api/Auth/register", body);
        if (response.IsSuccessStatusCode)
        {
            return RedirectToAction("Index", "Home");
        }
        
        ViewBag.Error = "Register failed";
        return View();
    }
    
    [HttpPost]
    public async Task<IActionResult> ShortUrl(string url)
    {
        var body = new { Url = url };
        var token = HttpContext.Session.GetString("AccessToken") ?? "";
        _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        
        var response = await _httpClient.PostAsJsonAsync("shortener/api/ShortUrl/shorten", body);
        
        if (response.IsSuccessStatusCode)
        {
            var res = await response.Content.ReadFromJsonAsync<UrlShortenerResponse>();
            var code = res?.Code ?? "";
            TempData["code"] = code;
            
            return RedirectToActionPermanent("Index", "Home");
        }
        return RedirectToAction("Index", "Home");
    }
}