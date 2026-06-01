export const AudioSynth = {
    ctx: null,
    init() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    },
    play(type) {
        if (!this.ctx) this.init();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        
        const now = this.ctx.currentTime;
        switch(type) {
            case 'click':
                let osc1 = this.ctx.createOscillator();
                let gain1 = this.ctx.createGain();
                osc1.type = 'sine';
                osc1.frequency.setValueAtTime(600, now);
                osc1.frequency.exponentialRampToValueAtTime(150, now + 0.08);
                gain1.gain.setValueAtTime(0.1, now);
                gain1.gain.linearRampToValueAtTime(0, now + 0.08);
                osc1.connect(gain1);
                gain1.connect(this.ctx.destination);
                osc1.start(now); osc1.stop(now + 0.08);
                break;
            case 'till':
                let osc2 = this.ctx.createOscillator();
                let gain2 = this.ctx.createGain();
                osc2.type = 'triangle';
                osc2.frequency.setValueAtTime(120, now);
                osc2.frequency.linearRampToValueAtTime(40, now + 0.15);
                gain2.gain.setValueAtTime(0.3, now);
                gain2.gain.linearRampToValueAtTime(0, now + 0.15);
                osc2.connect(gain2);
                gain2.connect(this.ctx.destination);
                osc2.start(now); osc2.stop(now + 0.15);
                break;
            case 'harvest':
                let osc3 = this.ctx.createOscillator();
                let gain3 = this.ctx.createGain();
                osc3.type = 'sine';
                osc3.frequency.setValueAtTime(350, now);
                osc3.frequency.exponentialRampToValueAtTime(850, now + 0.2);
                gain3.gain.setValueAtTime(0.2, now);
                gain3.gain.linearRampToValueAtTime(0, now + 0.2);
                osc3.connect(gain3);
                gain3.connect(this.ctx.destination);
                osc3.start(now); osc3.stop(now + 0.2);
                break;
        }
    }
};