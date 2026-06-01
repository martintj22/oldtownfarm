import { CONFIG } from './config.js';
import { STATE } from './state.js';

export const UI = {
    engine: null,

    setEngine(engine) {
        this.engine = engine;
    },

    init() {
        this.registerButtonEvents();
        this.buildMarketInterfaces();
        this.updateHUD();
        this.renderQuests();
        
        setInterval(() => {
            const date = new Date();
            document.getElementById('env-time').innerText = `🕒 ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
        }, 1000);
    },

    registerButtonEvents() {
        document.querySelectorAll('#action-toolbar .tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const elem = e.currentTarget;
                document.querySelectorAll('#action-toolbar .tool-btn').forEach(b => b.classList.remove('active'));
                elem.classList.add('active');

                const act = elem.getAttribute('data-action');
                if (!this.engine) return;
                this.engine.selectedAction = act;

                if (act === 'plant') this.openModal('shop-modal');
                if (act === 'build') this.openModal('build-modal');
            });
        });

        // Luk Modaler via kryds-knapperne
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => this.closeModals());
        });
    },

    buildMarketInterfaces() {
        const seedGrid = document.getElementById('seed-market-grid');
        seedGrid.innerHTML = '';
        Object.keys(CONFIG.cropTypes).forEach(key => {
            const crop = CONFIG.cropTypes[key];
            const disabled = STATE.data.level < crop.levelReq ? 'opacity:0.5; pointer-events:none;' : '';
            
            const card = document.createElement('div');
            card.className = 'market-card';
            card.style = disabled;
            card.innerHTML = `
                <div class="market-icon">${crop.icon}</div>
                <div class="market-name">${crop.name}</div>
                <div class="market-cost">🪙 ${crop.seedCost}</div>
                <div style="font-size:10px; color:#777; margin-top:2px;">Req Lvl ${crop.levelReq}</div>
            `;
            card.addEventListener('click', () => {
                if (!this.engine) return;
                this.engine.selectedContextAsset = key;
                this.notify(`Valgt: ${crop.name}`);
                this.closeModals();
            });
            seedGrid.appendChild(card);
        });

        const buildGrid = document.getElementById('build-market-grid');
        buildGrid.innerHTML = '';
        Object.keys(CONFIG.buildingTypes).forEach(key => {
            const b = CONFIG.buildingTypes[key];
            const card = document.createElement('div');
            card.className = 'market-card';
            card.innerHTML = `
                <div class="market-icon">${b.icon}</div>
                <div class="market-name">${b.name}</div>
                <div class="market-cost">🪙 ${b.cost}</div>
                <div class="market-cost" style="color: #8d6e63;">🪵 ${b.woodCost}</div>
            `;
            card.addEventListener('click', () => {
                if (!this.engine) return;
                this.engine.selectedContextAsset = key;
                this.notify(`Blueprint: ${b.name}`);
                this.closeModals();
            });
            buildGrid.appendChild(card);
        });
    },

    updateHUD() {
        document.getElementById('hud-coins').innerText = `🪙 ${STATE.data.coins}`;
        document.getElementById('hud-wood').innerText = `🪵 ${STATE.data.wood}`;
        document.getElementById('hud-wool').innerText = `🐑 ${STATE.data.wool}`;
        document.getElementById('hud-level').innerText = STATE.data.level;
        
        let nextLevelXp = STATE.data.level * 120;
        let pct = (STATE.data.xp / nextLevelXp) * 100;
        document.getElementById('hud-xp-fill').style.width = `${pct}%`;
    },

    renderQuests() {
        const container = document.getElementById('quest-list');
        container.innerHTML = '';
        STATE.data.quests.forEach(q => {
            const el = document.createElement('div');
            el.className = 'quest-item';
            el.innerHTML = `
                <span>${q.text}</span>
                <span style="font-weight:bold; color:${q.progress >= q.target ? '#4caf50' : '#ff9800'}">
                    ${q.progress}/${q.target}
                </span>
            `;
            container.appendChild(el);
        });
    },

    openModal(id) {
        this.closeModals();
        document.getElementById(id).classList.add('open');
    },

    closeModals() {
        document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
    },

    notify(msg) {
        const center = document.getElementById('notification-center');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerText = msg;
        center.appendChild(toast);
        setTimeout(() => { toast.remove(); }, 3000);
    }

    
};

