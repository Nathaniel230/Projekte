// Statische Seiten ohne Daten aus dem Backend

export const renderVerein = () => {
    document.getElementById('app').innerHTML = `
        <section class="verein-section">
            <h1 class="verein-title">Unser Verein</h1>
            <p class="verein-intro">
                Der <b>VBC Walenstadt</b> bietet seit 1973 allen Volleyballbegeisterten aus der Region ein sportliches Zuhause.<br>
                Gemeinschaft, Leidenschaft und sportlicher Ehrgeiz stehen bei uns im Mittelpunkt.
            </p>
            <h2 class="verein-sub">Unser Einzugsgebiet</h2>
            <ul class="verein-list zweispaltig">
                <li>Walenstadt</li>
                <li>Walenstadtberg</li>
                <li>Tscherlach</li>
                <li>Berschis</li>
                <li>Flums</li>
                <li>Flumserberg</li>
                <li>Alle Nebensee-Gemeinden</li>
            </ul>
            <h2 class="verein-sub">Leistungen & Angebote</h2>
            <ul class="verein-list">
                <li>2 Herren-Teams (3. Liga & 4. Liga)</li>
                <li>2 Damen-Teams (2. Liga & 4. Liga)</li>
                <li>1 Minis-Gruppe (m & f, ab ca. 10 Jahren, Mini-Tour)</li>
                <li>Trainings in der Halle (Walenstadt, Berschis)</li>
                <li>Trainings auf dem Sand (Walenstadt See, Flums)</li>
            </ul>
            <div class="verein-bildbox"></div>
        </section>
    `;
};

export const renderKontakt = () => {
    document.getElementById('app').innerHTML = `
        <section class="kontakt-section">
            <h1 class="kontakt-title">Kontakt</h1>
            <div class="kontakt-block">
                <h2 class="kontakt-sub">Allgemeine Kontaktadresse</h2>
                <p class="kontakt-mail"><a href="mailto:info@vbcwalenstadt.ch">info@vbcwalenstadt.ch</a></p>
            </div>
            <div class="kontakt-block">
                <h2 class="kontakt-sub">Vorstand</h2>
                <div class="kontakt-person">
                    <strong>Präsident:</strong><br>
                    Bertram Weckmann<br>
                    Alte Landstrasse 14b<br>
                    8880 Walenstadt<br>
                    076 311 27 73<br>
                    <a href="mailto:weckmann@bluewin.ch">weckmann@bluewin.ch</a>
                </div>
                <div class="kontakt-person"><strong>Beisitzer:</strong><br>Thomas Gall</div>
                <div class="kontakt-person"><strong>Kassier:</strong><br>Nadia Wildhaber</div>
            </div>
            <div class="kontakt-block">
                <h2 class="kontakt-sub">Trainer / Mannschaftsverantwortliche</h2>
                <div class="kontakt-person"><strong>Damen 1:</strong> Bertram Weckmann</div>
                <div class="kontakt-person"><strong>Herren 1:</strong> Bertram Weckmann</div>
                <div class="kontakt-person"><strong>Damen 2 / U19:</strong> Ariane Gantner</div>
                <div class="kontakt-person"><strong>Herren 2 / U19:</strong> Jan Miestereck</div>
                <div class="kontakt-person"><strong>Minis:</strong> Michaela Wildhaber</div>
            </div>
        </section>
    `;
};
