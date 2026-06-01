import { CONFIG } from './config.js';
import { UI } from './ui.js';

class StateManager {
    constructor() {
        this.data = {
            coins: 250,
            wood: 0,
            wool: 0,
            xp: 0,
            level: 1,
            unlockedCrops: ['wheat', 'corn'],
            gridObjects: {}, 
            sceneryGenerated: false,
            quests: [
                { id: 1, text: 'Harvest 3 Wheat plots', target: 3, progress: 0, type: 'harvest', targetKey: 'wheat', rewardCoins: 50, rewardXp: 30 },
                { id: 2, text: 'Construct any Barn', target: 1, progress: 0, type: 'build', targetKey: 'barn', rewardCoins: 100, rewardXp: 60 }
            ]
        };
        this.load();
    }

    save() {
        localStorage.setItem('cozy_acres_save_v2', JSON.stringify(this.data));
    }

    load() {
        const stored = localStorage.getItem('cozy_acres_save_v2');
        if (stored) {
            try {
                this.data = JSON.parse(stored);
                if (this.data.wood === undefined) this.data.wood = 0;
                if (this.data.wool === undefined) this.data.wool = 0;
            } catch(e) { console.error("Save file reset.", e); }
        }
    }

    addCoins(amount) {
        this.data.coins += amount;
        UI.updateHUD();
        this.save();
    }

    addWood(amount) {
        this.data.wood += amount;
        UI.updateHUD();
        this.save();
    }

    addWool(amount) {
        this.data.wool += amount;
        UI.updateHUD();
        this.save();
    }

    addXp(amount) {
        let nextLevelXp = this.data.level * 120;
        this.data.xp += amount;
        if (this.data.xp >= nextLevelXp) {
            this.data.xp -= nextLevelXp;
            this.data.level++;
            UI.notify(`🎉 LEVEL UP! Reached level ${this.data.level}!`);
            Object.keys(CONFIG.cropTypes).forEach(key => {
                if (CONFIG.cropTypes[key].levelReq <= this.data.level && !this.data.unlockedCrops.includes(key)) {
                    this.data.unlockedCrops.push(key);
                    UI.notify(`🔓 Unlocked Seed: ${CONFIG.cropTypes[key].name}`);
                }
            });
            UI.buildMarketInterfaces(); // Opdaterer shoppen med de nye ulåste frø
        }
        UI.updateHUD();
        this.save();
    }

    triggerQuestProgress(type, key, amt = 1) {
        this.data.quests.forEach(q => {
            if (q.type === type && q.targetKey === key && q.progress < q.target) {
                q.progress = Math.min(q.target, q.progress + amt);
                if (q.progress >= q.target) {
                    this.addCoins(q.rewardCoins);
                    this.addXp(q.rewardXp);
                    UI.notify(`🏆 Quest Done: +🪙${q.rewardCoins}`);
                }
            }
        });
        UI.renderQuests();
        this.save();
    }
}

export const STATE = new StateManager();