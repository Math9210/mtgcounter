class Player {
    constructor(id, name, color, initialLife = 20, rotation = 0) {
        this.id = id;
        this.name = name;
        this.color = color;
        this.life = initialLife;
        this.rotation = rotation;
        this.counters = {
            poison: 0,
            commander: 0
        };
        this.element = null;
        this.activeCounterMode = 'poison';
    }

    render() {
        const el = document.createElement('div');
        el.className = 'player-card';
        el.id = `player-${this.id}`;
        if (this.rotation !== 0) el.style.transform = `rotate(${this.rotation}deg)`;

        const counterIcon = this.getCounterIcon();
        const counterVal = this.getTargetCounterValue();

        el.innerHTML = `
            <!-- Background -->
            <div class="player-bg" style="background-color: ${this.color}"></div>

            <!-- Top Controls: Name & Color (Absolute Top) -->
            <div style="position: absolute; top: 10px; width: 100%; display: flex; justify-content: space-between; padding: 0 10px; z-index: 60;">
                <button class="color-picker-btn" title="Couleur">🎨</button>
                <input type="text" class="player-name-input" value="${this.name}">
            </div>
            
            <input type="color" class="color-input hidden" value="${this.color}">

            <!-- Center Area: Life & Main Buttons -->
            <div style="display: flex; align-items: center; justify-content: center; width: 100%; z-index: 50; position: relative;">
                <button class="life-btn btn-minus">-</button>
                <div class="life-total">${this.life}</div>
                <button class="life-btn btn-plus">+</button>
            </div>
            
            <!-- Right Edge: Poison/Commander (Absolute Right) -->
            <div class="secondary-counters">
                <div class="counter-container">
                    <button class="counter-btn" data-action="add">▲</button>
                    <div class="counter-val" id="counter-display-${this.id}">
                        <span class="counter-icon">${counterIcon}</span> ${counterVal}
                    </div>
                    <button class="counter-btn" data-action="sub">▼</button>
                </div>
            </div>
        `;

        this.attachEvents(el);
        this.element = el;
        return el;
    }

    getCounterIcon() {
        // Toggle between Poison (Skull) and Commander (Shield/Sword)
        // Default mode stored in counters? Or local UI state?
        // Let's rely on internal state 'activeCounterMode'
        if (!this.activeCounterMode) this.activeCounterMode = 'poison';

        return this.activeCounterMode === 'poison' ? '☠️' : '🛡️';
    }

    getTargetCounterValue() {
        if (!this.activeCounterMode) this.activeCounterMode = 'poison';
        if (this.activeCounterMode === 'poison') return this.counters.poison;
        // Simplified Commander Damage (just total taken for now, or self-tax?)
        // Request said "Commander Damage", usually it's per opponent. 
        // For simplicity UI, let's just track a generic "Commander Tax" or "Damage" counter for now 
        // unless specified otherwise. Let's make it generic 'commander'.
        return this.counters.commander || 0;
    }

    attachEvents(el) {
        // --- Life Buttons ---
        const btnMinus = el.querySelector('.btn-minus');
        const btnPlus = el.querySelector('.btn-plus');

        btnMinus.addEventListener('click', (e) => { e.stopPropagation(); this.updateLife(-1); });
        btnPlus.addEventListener('click', (e) => { e.stopPropagation(); this.updateLife(1); });

        // --- Name Input ---
        const nameInput = el.querySelector('.player-name-input');
        nameInput.addEventListener('input', (e) => { this.name = e.target.value; });
        nameInput.addEventListener('click', e => e.stopPropagation()); // Prevent drag/click issues

        // --- Secondary Counters ---
        el.querySelectorAll('.counter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                this.updateCounter(this.activeCounterMode, action === 'add' ? 1 : -1);
            });
        });

        // Toggle Counter Type (Click Icon)
        const iconEl = el.querySelector('.counter-icon');
        if (iconEl) {
            iconEl.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleCounterMode();
            });
        }

        // --- Color Picker ---
        const colorBtn = el.querySelector('.color-picker-btn');
        const colorInput = el.querySelector('.color-input');

        colorBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            colorInput.click();
        });

        colorInput.addEventListener('input', (e) => {
            this.setColor(e.target.value);
        });
        colorInput.addEventListener('click', e => e.stopPropagation());
    }

    toggleCounterMode() {
        this.activeCounterMode = this.activeCounterMode === 'poison' ? 'commander' : 'poison';
        this.refreshCounterDisplay();
    }

    refreshCounterDisplay() {
        if (this.element) {
            const display = this.element.querySelector(`#counter-display-${this.id}`);
            display.innerHTML = `<span class="counter-icon">${this.getCounterIcon()}</span> ${this.getTargetCounterValue()}`;

            // Re-attach event listener to new icon
            display.querySelector('.counter-icon').addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleCounterMode();
            });
        }
    }

    setColor(newColor) {
        this.color = newColor;
        if (this.element) {
            // Target the background layer
            const bg = this.element.querySelector('.player-bg');
            if (bg) bg.style.backgroundColor = newColor;
        }
    }

    animateClick(element) {
        element.style.background = 'rgba(255,255,255,0.1)';
        setTimeout(() => element.style.background = 'transparent', 100);
    }

    updateLife(amount) {
        this.life += amount;
        if (this.element) {
            const lifeEl = this.element.querySelector('.life-total');
            lifeEl.textContent = this.life;

            // Visual feedback for Death
            if (this.life <= 0) {
                this.element.style.opacity = '0.5';
            } else {
                this.element.style.opacity = '1';
            }
        }
    }

    updateCounter(type, amount) {
        if (type === 'poison') {
            this.counters.poison = Math.max(0, this.counters.poison + amount);
        } else {
            this.counters.commander = Math.max(0, (this.counters.commander || 0) + amount);
        }
        this.refreshCounterDisplay();
    }

    setLife(amount) {
        this.life = amount;
        if (this.element) {
            this.element.querySelector('.life-total').textContent = this.life;
        }
    }
}
