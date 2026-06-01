import { STATE } from './state.js'; // ✨ Importerer staten så vi kan læse/skrive spiltid

export class EnvironmentSystem {
    constructor(game) {
        this.game = game;
        
        // ⏱️ Tidsindstillinger defineret i sekunder
        this.dayDuration = 20 * 60;   // 20 minutter = 1200 sekunder
        this.nightDuration = 1 * 60;  // 1 minut = 60 sekunder
        this.totalCycle = this.dayDuration + this.nightDuration; 
        
        // ✨ Henter den gemte tid fra STATE. Hvis det er første gang, starter vi på 0 (morgen).
        this.currentGameTime = STATE.data.environmentTime !== undefined ? STATE.data.environmentTime : 0; 
        
        this.transitionTime = 60; 

        // ✨ Timer til autosave af tid, så vi ikke overbelaster browseren i hvert frame
        this.saveTimer = 0;

        // ✨ Sikkerhedsnet: Gem med det samme hvis spilleren lukker fanen eller refresher browseren
        window.addEventListener('beforeunload', () => {
            STATE.data.environmentTime = this.currentGameTime;
            STATE.save();
        });

        this.initWeather();
    }

    initWeather() {
        this.weatherParticles = null;
    }

    update(delta, cameraTarget) {
        // Avancer spiltiden
        this.currentGameTime += delta;
        
        if (this.currentGameTime >= this.totalCycle) {
            this.currentGameTime -= this.totalCycle;
        }

        // ✨ Hold STATE.data synkroniseret med den aktuelle tid
        STATE.data.environmentTime = this.currentGameTime;

        // ✨ Autosave tidshåndtering: Gemmer spillet hvert 5. sekund i baggrunden
        this.saveTimer += delta;
        if (this.saveTimer >= 5) {
            STATE.save();
            this.saveTimer = 0;
        }

        this.updateEnvironmentCycle();
        this.updateWeather(delta, cameraTarget);
    }

    updateEnvironmentCycle() {
        const time = this.currentGameTime;
        const dayDur = this.dayDuration;
        const trans = this.transitionTime;

        const dayFogColor = new THREE.Color(0xcfe0d4);    
        const nightFogColor = new THREE.Color(0x0a0a18);  
        
        const dayAmbientColor = new THREE.Color(0xffffff);
        const nightAmbientColor = new THREE.Color(0x202040); 

        let currentFog = new THREE.Color();
        let currentAmbient = new THREE.Color();
        let sunIntensity = 0;
        let sunAngle = 0;

        // ☀️ LOGIK FOR DAG
        if (time < dayDur) {
            if (time < trans) {
                // 🌅 Solopgang
                const progress = time / trans;
                sunIntensity = progress * 0.9;
                currentFog.lerpColors(nightFogColor, dayFogColor, progress);
                currentAmbient.lerpColors(nightAmbientColor, dayAmbientColor, progress);
            } else if (time > dayDur - trans) {
                // 🌇 Solnedgang
                const progress = (dayDur - time) / trans;
                sunIntensity = progress * 0.9;
                currentFog.lerpColors(nightFogColor, dayFogColor, progress);
                currentAmbient.lerpColors(nightAmbientColor, dayAmbientColor, progress);
            } else {
                // ☀️ Midt på dagen
                sunIntensity = 0.9;
                currentFog.copy(dayFogColor);
                currentAmbient.copy(dayAmbientColor);
            }

            const dayProgress = time / dayDur;
            sunAngle = dayProgress * Math.PI;
            
            this.game.sunLight.position.set(
                Math.cos(sunAngle) * 50,
                Math.sin(sunAngle) * 60, 
                20
            );

        } else {
            // 🌙 LOGIK FOR NAT
            sunIntensity = 0.05; 
            currentFog.copy(nightFogColor);
            currentAmbient.copy(nightAmbientColor);

            const nightProgress = (time - dayDur) / this.nightDuration;
            sunAngle = Math.PI + (nightProgress * Math.PI);
            
            this.game.sunLight.position.set(
                Math.cos(sunAngle) * 50,
                Math.sin(sunAngle) * 60, 
                20
            );
        }

        // Påfør ændringer til scenen
        if (this.game.sunLight) {
            this.game.sunLight.intensity = sunIntensity;
        }
        
        if (this.game.ambientLight) {
            this.game.ambientLight.color.copy(currentAmbient);
            this.game.ambientLight.intensity = (time < dayDur) ? 0.6 : 0.3;
        }

        if (this.game.scene) {
            this.game.scene.background.copy(currentFog);
            if (this.game.scene.fog) {
                this.game.scene.fog.color.copy(currentFog);
            }
        }

        if (this.game.renderer) {
            this.game.renderer.setClearColor(currentFog);
        }
    }

    updateWeather(delta, cameraTarget) {
        if (this.weatherParticles) {
            // Regn/sne logik her...
        }
    }
}
