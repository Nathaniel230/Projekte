// Detailansicht eines einzelnen Matchberichts
export default class MatchberichtDetailView {
    render(bericht) {
        document.getElementById('app').innerHTML = `
            <section class="matchbericht-detail-section">
                <h2 class="matchbericht-detail-title">${bericht.title}</h2>
                <div class="matchbericht-detail-content">${bericht.content}</div>
                <div style="margin-top:2rem;">
                    <a href="#matchberichte" class="matchbericht-back-btn">Zurück</a>
                </div>
            </section>
        `;
    }
}
