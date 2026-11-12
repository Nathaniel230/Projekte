// Startseite mit Willkommenstext und den neusten Matchberichten
export default class HomeView {
    render(matchberichtePromise) {
        const app = document.getElementById('app');
        app.innerHTML = `
            <section class="home-section">
                <h1 class="home-title">Willkommen auf der Webseite des Volleyball Club Walenstadt!</h1>
                <p class="home-intro">
                    Wir sind der lokale Club für Volleyball und Beachvolleyball in der Region Walenstadt.<br>
                    Unser Einzugsgebiet umfasst auch Flums, Berschis, Tscherlach, Walenstadtberg, Flumserberg sowie die Nebensee-Gemeinden.
                </p>
                <div class="home-info-box">
                    <p class="home-info-text">
                        Weitere Informationen findest du in der Navigation, zu unseren Teams und unserem Verein.
                    </p>
                </div>
                <div class="home-info-box">
                    <h2 class="home-news-title">Neuigkeiten</h2>
                    <div class="home-news-list" id="home-news-list">
                        <div class="loading">Lade Matchberichte...</div>
                    </div>
                    <div style="margin-top:1rem;text-align:right;">
                        <a href="#matchberichte" class="home-news-all">Alle Matchberichte anzeigen &rarr;</a>
                    </div>
                </div>
            </section>
        `;

        const list = document.getElementById('home-news-list');
        matchberichtePromise
            .then((matchberichte) => {
                if (matchberichte.length === 0) {
                    list.innerHTML = '<div class="error">Keine Matchberichte vorhanden.</div>';
                    return;
                }
                // Nur die ersten 3 Berichte als Vorschau
                list.innerHTML = matchberichte.slice(0, 3).map((bericht) => `
                    <div class="home-news-item">
                        <a href="#matchbericht-${bericht.id}" class="home-news-link-title">${bericht.title}</a>
                    </div>
                `).join('');
            })
            .catch((err) => {
                list.innerHTML = `<div class="error">${err.message}</div>`;
            });
    }
}
