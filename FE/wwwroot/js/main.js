const API_BASE = "https://localhost:7004/api";
// Controller is `ShortUrlController` -> route is `/api/ShortUrl`
const URL_API = `${API_BASE}/ShortUrl`;
const AUTH_API = `${API_BASE}/auth`;

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) {
        console.warn(`openModal: element with id "${modalId}" not found.`);
        return;
    }
    modal.style.display = 'block';
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) {
        console.warn(`closeModal: element with id "${modalId}" not found.`);
        return;
    }
    modal.style.display = 'none';
}

function switchModal(closeId, openId) {
    closeModal(closeId);
    openModal(openId);
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    if (event.target && event.target.classList && event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
});

// URL Shortening
const urlForm = document.querySelector('.url-form');
if (urlForm) {
    urlForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const longUrlEl = document.getElementById('long-url');
        const customAliasEl = document.getElementById('custom-alias');
        const longUrl = longUrlEl ? longUrlEl.value : '';
        const customAlias = customAliasEl ? customAliasEl.value : '';

        try {
            const response = await fetch(`${URL_API}/shorten`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    originalUrl: longUrl,
                    customAlias: customAlias || undefined
                })
            });

            if (!response.ok) {
                const text = await response.text();
                let error;
                try { error = JSON.parse(text); } catch { error = { message: text }; }
                throw new Error(error.message || "Failed to shorten URL");
            }

            const data = await response.json();

            const resultSection = document.getElementById('result-section');
            if (resultSection) resultSection.classList.add('active');

            // controller returns { shortCode, shortUrl }
            const shortUrl = data.shortUrl || `${window.location.origin}/${data.shortCode}`;
            const shortUrlInput = document.getElementById('short-url');
            if (shortUrlInput) shortUrlInput.value = shortUrl;

            const originalLengthEl = document.getElementById('original-length');
            if (originalLengthEl) originalLengthEl.textContent = longUrl.length;

            const shortLengthEl = document.getElementById('short-length');
            if (shortLengthEl) shortLengthEl.textContent = shortUrl.length;

        } catch (err) {
            alert("Error: " + err.message);
        }
    });
}

// Authentication
async function handleLogin(e) {
    e.preventDefault();
    const emailEl = document.getElementById('login-email');
    const passwordEl = document.getElementById('login-password');
    const email = emailEl ? emailEl.value : '';
    const password = passwordEl ? passwordEl.value : '';

    try {
        const response = await fetch(`${AUTH_API}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            const text = await response.text();
            let error;
            try { error = JSON.parse(text); } catch { error = { message: text }; }
            throw new Error(error.message || "Login failed");
        }

        const data = await response.json();
        localStorage.setItem('token', data.token);
        closeModal('login-modal');
        updateAuthUI(true);

    } catch (err) {
        alert("Login failed: " + err.message);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const nameEl = document.getElementById('register-name');
    const emailEl = document.getElementById('register-email');
    const passwordEl = document.getElementById('register-password');
    const confirmEl = document.getElementById('register-confirm');
    const name = nameEl ? nameEl.value : '';
    const email = emailEl ? emailEl.value : '';
    const password = passwordEl ? passwordEl.value : '';
    const confirm = confirmEl ? confirmEl.value : '';

    if (password !== confirm) {
        alert('Passwords do not match!');
        return;
    }

    try {
        const response = await fetch(`${AUTH_API}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        if (!response.ok) {
            const text = await response.text();
            let error;
            try { error = JSON.parse(text); } catch { error = { message: text }; }
            throw new Error(error.message || "Registration failed");
        }

        alert('Registration successful! Please login.');
        switchModal('register-modal', 'login-modal');

    } catch (err) {
        alert("Registration failed: " + err.message);
    }
}

function copyUrl(e) {
    const shortUrl = document.getElementById('short-url');
    if (!shortUrl) return;
    try {
        shortUrl.select();
        navigator.clipboard.writeText(shortUrl.value);
    } catch (_) {}

    const btn = e && e.target ? e.target : document.querySelector('.copy-btn');
    if (btn) {
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
            btn.textContent = originalText || 'Copy';
        }, 2000);
    }
}

// Update UI based on authentication state
function updateAuthUI(isLoggedIn) {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;
    if (isLoggedIn) {
        navLinks.innerHTML = `
            <button class="nav-btn" onclick="handleLogout()">Logout</button>
        `;
    } else {
        navLinks.innerHTML = `
            <button class="nav-btn" onclick="openModal('login-modal')">Login</button>
            <button class="nav-btn primary" onclick="openModal('register-modal')">Register</button>
        `;
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    updateAuthUI(false);
}

// Check authentication state on page load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    updateAuthUI(!!token);
});

function genQRCode(url) {
    // Tạo QR code trong div #qrcode
    new QRCode(document.getElementById("qrcode"), {
        text: url,
        width: 200,       // chiều rộng
        height: 200,      // chiều cao
        colorDark : "#000000", // màu đen
        colorLight : "#ffffff", // màu nền
        correctLevel : QRCode.CorrectLevel.H // độ chống lỗi
    });
}
