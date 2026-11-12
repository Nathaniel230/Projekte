import { signup } from '../auth.js';
import { renderLoginForm } from './LoginView.js';

export function renderSignupForm() {
    document.body.innerHTML = `
        <div class="auth-container">
            <h2>Registrieren</h2>
            <form id="signup-form" class="auth-form">
                <input type="email" id="signup-email" placeholder="E-Mail" required />
                <input type="password" id="signup-password" placeholder="Passwort (min. 6 Zeichen)" minlength="6" required />
                <button type="submit" class="auth-btn">Registrieren</button>
            </form>
            <button id="show-login" class="switch-btn">Bereits ein Konto? Login</button>
        </div>
    `;

    document.getElementById('signup-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        try {
            await signup(email, password);
            alert('Registrierung erfolgreich! Du kannst dich jetzt einloggen.');
            renderLoginForm();
        } catch (err) {
            alert(err.message);
        }
    });

    document.getElementById('show-login').addEventListener('click', renderLoginForm);
}
