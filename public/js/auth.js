
// =========================================
// DRISCOLL ARCHITECTURE
// Authentication JavaScript
// =========================================

const API_URL = "/api/auth";

// Display a message on a form
function showMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = `message ${type}`;
}

// Send a request to the authentication API
async function authRequest(endpoint, data = {}) {
    const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "same-origin",
        body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        let message = result.message || "Something went wrong.";

        if (result.errors && Array.isArray(result.errors)) {
            message = result.errors.map(error => error.msg).join(" ");
        }

        throw new Error(message);
    }

    return result;
}

// =========================================
// CUSTOMER REGISTRATION
// =========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const messageElement = document.getElementById("message");

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const submitButton = registerForm.querySelector("button[type='submit']");

        try {
            submitButton.disabled = true;
            submitButton.textContent = "Creating Account...";

            showMessage(messageElement, "Creating your account...", "success");

            await authRequest("register", {
                fullName,
                email,
                password
            });

            showMessage(
                messageElement,
                "Account created successfully! Redirecting...",
                "success"
            );

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);

        } catch (error) {
            showMessage(messageElement, error.message, "error");

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Create Account";
        }
    });
}

// =========================================
// CUSTOMER LOGIN
// =========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const messageElement = document.getElementById("message");

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const submitButton = loginForm.querySelector("button[type='submit']");

        try {
            submitButton.disabled = true;
            submitButton.textContent = "Signing In...";

            showMessage(messageElement, "Signing you in...", "success");

            await authRequest("login", {
                email,
                password
            });

            showMessage(
                messageElement,
                "Login successful! Redirecting...",
                "success"
            );

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);

        } catch (error) {
            showMessage(messageElement, error.message, "error");

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Sign In";
        }
    });
}

// =========================================
// LOGOUT
// Add data-logout to any logout button
// =========================================

document.querySelectorAll("[data-logout]").forEach(button => {
    button.addEventListener("click", async function () {
        try {
            await authRequest("logout");

            window.location.href = "index.html";

        } catch (error) {
            alert("Unable to log out. Please try again.");
        }
    });
});
