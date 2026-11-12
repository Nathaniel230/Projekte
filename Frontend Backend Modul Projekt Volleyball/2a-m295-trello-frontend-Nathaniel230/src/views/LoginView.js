import { login } from '../auth.js';
import { renderSignupForm } from './SignupView.js';

export function renderLoginForm() {
    document.body.innerHTML = `
        <div class="auth-container">
            <h2>Login</h2>
            <form id="login-form" class="auth-form">
                <input type="email" id="login-email" placeholder="E-Mail" required />
                <input type="password" id="login-password" placeholder="Passwort" required />
                <button type="submit" class="auth-btn">Einloggen</button>
            </form>
            <button id="show-signup" class="switch-btn">Noch kein Konto? Registrieren</button>
        </div>
    `;

    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        try {
            await login(email, password);
            window.location.reload(); // Seite neu laden -> jetzt eingeloggt
        } catch (err) {
            alert(err.message);
        }
    });

    document.getElementById('show-signup').addEventListener('click', renderSignupForm);
}
