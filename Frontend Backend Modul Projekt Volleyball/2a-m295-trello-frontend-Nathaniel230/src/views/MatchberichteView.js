// Liste aller Matchberichte + Formular für einen neuen Bericht
export default class MatchberichteView {
    render(matchberichte, onCreate) {
        const app = document.getElementById('app');
        app.innerHTML = `
            <section class="matchberichte-section">
                <h2 class="matchberichte-title">Matchberichte</h2>
                <button class="matchbericht-create-toggle-btn">Matchbericht erstellen</button>
                <form class="matchbericht-create-form" style="display:none;">
                    <input type="text" class="matchbericht-input-title" placeholder="Titel" required maxlength="100">
                    <textarea class="matchbericht-input-content" placeholder="Inhalt" required rows="4"></textarea>
                    <button type="submit" class="matchbericht-create-btn">Erstellen</button>
                </form>
                <div class="matchberichte-list">
                    ${matchberichte.map((bericht) => `
                        <article class="matchbericht-card">
                            <a href="#matchbericht-${bericht.id}" class="matchbericht-card-title">${bericht.title}</a>
                        </article>
                    `).join('')}
                </div>
            </section>
        `;

        // Formular ein-/ausblenden
        const toggleBtn = app.querySelector('.matchbericht-create-toggle-btn');
        const form = app.querySelector('.matchbericht-create-form');
        toggleBtn.addEventListener('click', () => {
            form.style.display = 'flex';
            toggleBtn.style.display = 'none';
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = form.querySelector('.matchbericht-input-title').value.trim();
            const content = form.querySelector('.matchbericht-input-content').value.trim();
            if (!title || !content) return;

            try {
                await onCreate(title, content);
            } catch (err) {
                alert('Fehler: ' + err.message);
            }
        });
    }
}
