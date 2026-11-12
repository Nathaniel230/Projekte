import { logout } from '../auth.js';

export default class NavbarView {
    render() {
        document.querySelector('header').innerHTML = `
            <nav class="navbar">
                <div class="navbar-logo">
                    <span class="navbar-title">VBC Walenstadt</span>
                </div>
                <ul class="navbar-list">
                    <li><a href="#home" class="nav-link">Home</a></li>
                    <li><a href="#herren" class="nav-link">Herrenmannschaft</a></li>
                    <li><a href="#damen" class="nav-link">Damenmannschaft</a></li>
                    <li><a href="#matchberichte" class="nav-link">Matchberichte</a></li>
                    <li><a href="#verein" class="nav-link">Verein</a></li>
                    <li><a href="#kontakt" class="nav-link">Kontakt</a></li>
                    <li><a href="#" id="logout-link" class="nav-link">Logout</a></li>
                </ul>
            </nav>
        `;

        document.getElementById('logout-link').addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
}
