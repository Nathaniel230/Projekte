// Ein Overlay für beides: Spieler erstellen und Spieler bearbeiten

const overlay = () => document.getElementById('player-overlay');

export const closePlayerOverlay = () => overlay().classList.add('hidden');

// onDelete ist optional: ohne onDelete wird der Löschen-Button versteckt
export const openPlayerOverlay = ({ title, player = {}, onSave, onDelete }) => {
    const nameInput = document.getElementById('edit-name');
    const descInput = document.getElementById('edit-desc');
    const saveBtn = document.getElementById('save-button');
    const deleteBtn = document.getElementById('delete-button');

    document.getElementById('overlay-title').textContent = title;
    nameInput.value = player.name || '';
    descInput.value = player.desc || '';
    deleteBtn.style.display = onDelete ? 'inline-block' : 'none';

    saveBtn.onclick = async () => {
        const name = nameInput.value.trim();
        if (name.length < 2) {
            alert('Der Name muss mindestens 2 Zeichen lang sein.');
            return;
        }
        try {
            await onSave({ name, desc: descInput.value.trim() });
            closePlayerOverlay();
        } catch (err) {
            alert(err.message);
        }
    };

    deleteBtn.onclick = async () => {
        if (!confirm('Willst du diesen Spieler wirklich löschen?')) return;
        try {
            await onDelete();
            closePlayerOverlay();
        } catch (err) {
            alert(err.message);
        }
    };

    document.getElementById('cancel-button').onclick = closePlayerOverlay;

    overlay().classList.remove('hidden');
    nameInput.focus();
};
