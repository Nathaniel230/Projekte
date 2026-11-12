// Auswahl der Mannschaft (Herren oder Damen)
const TEAMS = {
    herren: [
        { nr: 1, label: 'Herren 1 (3. Liga)' },
        { nr: 2, label: 'Herren 2 (4. Liga)' }
    ],
    damen: [
        { nr: 1, label: 'Damen 1 (2. Liga)' },
        { nr: 2, label: 'Damen 2 (4. Liga)' }
    ]
};

export default class TeamsOverviewView {
    render(gender, onTeamSelect) {
        const app = document.getElementById('app');
        const title = gender === 'herren' ? 'Wähle eine Herrenmannschaft aus' : 'Wähle eine Damenmannschaft aus';

        app.innerHTML = `
            <section class="teams-overview-section">
                <h1 class="teams-title">${title}</h1>
                <div class="team-buttons-centered">
                    ${TEAMS[gender].map((team) => `
                        <button class="team-select-btn big" data-team="${team.nr}">${team.label}</button>
                    `).join('')}
                </div>
            </section>
        `;

        app.querySelectorAll('.team-select-btn').forEach((btn) => {
            btn.addEventListener('click', () => onTeamSelect(gender, btn.dataset.team));
        });
    }
}
