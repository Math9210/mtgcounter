// Game.js
class Game {
    constructor() {
        this.players = [];
        this.settings = {
            startingLife: 20,
            playerCount: 2
        };
        this.gridElement = document.getElementById('player-grid');
    }

    init() {
        this.setupEventListeners();
        this.resetGame();
    }

    setupEventListeners() {
        // Bottom Sheet Toggle
        const sheet = document.getElementById('bottom-sheet');
        const toggleBtn = document.getElementById('sheet-toggle-btn');

        // Initial Open
        sheet.classList.add('open');

        toggleBtn.addEventListener('click', () => {
            // Force layout reflow/check
            const isOpen = sheet.classList.contains('open');
            if (isOpen) {
                sheet.classList.remove('open');
            } else {
                sheet.classList.add('open');
            }
        });

        // Life Settings (20/40)
        document.getElementById('btn-20').addEventListener('click', (e) => this.setStartingLife(20, e.target));
        document.getElementById('btn-40').addEventListener('click', (e) => this.setStartingLife(40, e.target));

        // Player Count (2/3/4)
        document.querySelectorAll('.btn-player-count').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const count = parseInt(e.target.dataset.count);
                this.setPlayerCount(count, e.target);
            });
        });

        // Reset
        document.getElementById('btn-reset').addEventListener('click', () => this.resetGame());

        // Dice
        const modal = document.getElementById('dice-modal');
        document.getElementById('btn-dice').addEventListener('click', () => {
            this.rollDiceAll();
            modal.classList.remove('hidden');
        });
        document.getElementById('btn-close-dice').addEventListener('click', () => {
            modal.classList.add('hidden');
        });
    }

    rollDiceAll() {
        const resultContainer = document.getElementById('dice-result');
        // Clear previous simple result
        resultContainer.style.fontSize = '1rem';
        resultContainer.innerHTML = '<div class="dice-grid"></div>';
        const grid = resultContainer.querySelector('.dice-grid');

        // Create initial "Rolling..." state
        this.players.forEach(p => {
            const div = document.createElement('div');
            div.className = 'dice-player-result';
            div.innerHTML = `
                <div class="dice-player-name">${p.name}</div>
                <div class="dice-value rolling">🎲</div>
            `;
            grid.appendChild(div);
        });

        // Animate and reveal
        setTimeout(() => {
            const results = this.players.map(p => ({
                name: p.name,
                val: Math.floor(Math.random() * 20) + 1
            }));

            // Clear grid
            grid.innerHTML = '';

            results.forEach(res => {
                const div = document.createElement('div');
                div.className = 'dice-player-result';
                div.innerHTML = `
                <div class="dice-player-name">${res.name}</div>
                <div class="dice-value">${res.val}</div>
            `;
                grid.appendChild(div);
            });

        }, 800); // 800ms animation
    }

    setStartingLife(amount, btnElement) {
        this.settings.startingLife = amount;
        // Update UI active state
        document.querySelectorAll('#btn-20, #btn-40').forEach(b => b.classList.remove('active'));
        btnElement.classList.add('active');

        this.resetGame();
    }

    setPlayerCount(count, btnElement) {
        this.settings.playerCount = count;
        // Update UI active state
        document.querySelectorAll('.btn-player-count').forEach(b => b.classList.remove('active'));
        btnElement.classList.add('active');

        // Update Grid Class
        this.gridElement.className = '';
        this.gridElement.classList.add(`grid-${count}-players`);

        this.resetGame();
    }

    resetGame() {
        try {
            // Safe Atomic Render: Build off-screen first
            const fragment = document.createDocumentFragment();
            const newPlayers = [];

            // Colors for 4 players
            const colors = ['#264653', '#2a9d8f', '#e9c46a', '#e76f51'];

            for (let i = 0; i < this.settings.playerCount; i++) {
                let rotation = 0;

                if (this.settings.playerCount === 2) {
                    if (i === 0) rotation = 180;
                }
                else if (this.settings.playerCount >= 3) {
                    if (i < 2) rotation = 180;
                }

                const p = new Player(i, `Joueur ${i + 1}`, colors[i], this.settings.startingLife, rotation);
                newPlayers.push(p);
                fragment.appendChild(p.render());
            }

            // Critical Point: If we reached here, generation was successful.
            // NOW we can wipe the screen and swap.
            this.gridElement.innerHTML = '';
            this.gridElement.appendChild(fragment);
            this.players = newPlayers;

        } catch (e) {
            console.error("Error resetting game:", e);
            alert("Error rendering players: " + e.message + "\nKeeping static fallback.");
            // Do NOT clear gridElement if we crashed
        }
    }
}

// Attach to window explicitly
if (typeof window !== 'undefined') {
    window.Game = new Game();
}
