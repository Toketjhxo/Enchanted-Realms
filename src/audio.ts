import type { Save } from './data';
// Retain the valley's original four-chord Web Audio score.
export class ValleyAudio {
  ctx?: AudioContext;
  buses: GainNode[] = [];
  beat = 0;
  area = 0;
  mazeLevel=0;
  mazeEffect(kind:'walk'|'run'|'sneak'|'bump'|'pass',length=1,width=1,pan=0){
    if(kind==='pass'){
      for(const [i,n] of [392,587,740,880].entries())this.tone(n,.8,.065,'sine',i*.123)
      return
    }
    const c=this.ctx
    if(!c||c.state!=='running')return
    const bump=kind==='bump',gain=bump?.13:kind==='sneak'?.018:kind==='run'?.087:.047
    const frequency=(bump?134:kind==='run'?99:kind==='sneak'?184:142)*(1+.045*Math.random())
    // Early reflections depend on visible corridor geometry, never the goal.
    for(let i=0;i<3;i++){
      const osc=c.createOscillator(),amp=c.createGain(),stereo=c.createStereoPanner()
      const start=c.currentTime+i*(.039+.014*length+.009*width)
      osc.type=bump?'triangle':'sine'
      osc.frequency.setValueAtTime(frequency,start);osc.frequency.exponentialRampToValueAtTime(54,start+.09)
      stereo.pan.value=i?(i===1?pan:-pan):0
      amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(gain*(i?(.156+.023*length)/i:1),start+.008)
      amp.gain.exponentialRampToValueAtTime(.0001,start+.125)
      osc.connect(amp).connect(stereo).connect(this.buses[3]);osc.start(start);osc.stop(start+.13)
    }
  }
  pan?: StereoPannerNode;
  stream?: GainNode;
  filter?: BiquadFilterNode;
  voices = 0;
  constructor(public settings: Save['settings']) {}
  start() {
    try {
      if (!this.ctx) {
        const c = (this.ctx = new AudioContext()),
          lim = c.createDynamicsCompressor();
        lim.connect(c.destination);
        for (let i = 0; i < 4; i++) {
          let g = c.createGain();
          g.connect(i ? this.buses[0] : lim);
          this.buses.push(g);
        }
        const b = c.createBuffer(1, c.sampleRate * 5, c.sampleRate),
          d = b.getChannelData(0);
        let last = 0;
        for (let i = 0; i < d.length; i++) {
          last = (last + 0.025 * (Math.random() * 2 - 1)) / 1.025;
          d[i] = last * 2;
        }
        let source = c.createBufferSource(),
          filter = c.createBiquadFilter();
        source.buffer = b;
        source.loop = true;
        this.filter=filter;filter.frequency.value = 740;
        this.stream = c.createGain();
        this.pan = c.createStereoPanner();
        source.connect(filter).connect(this.stream).connect(this.pan).connect(this.buses[2]);
        source.start();
        this.update(this.settings);
        this.step();
        setInterval(() => this.step(), 2200);
      }
      void this.ctx.resume().catch(() => {});
    } catch {}
  }
  update(s: Save['settings'], paused = false) {
    this.settings = s;
    [s.master * (paused ? 0.24 : 1), s.music, s.nature, s.effects].forEach((v, i) =>
      this.buses[i]?.gain.setTargetAtTime(v / 100, this.ctx!.currentTime, 0.05),
    );
  }
  tone(freq: number, dur: number, volume: number, type: OscillatorType = 'sine', delay = 0, bus = 3) {
    let c = this.ctx;
    if (!c || this.voices > 28 || !this.buses[bus]) return;
    const t = c.currentTime + delay,
      o = c.createOscillator(),
      g = c.createGain();
    this.voices++;
    o.onended = () => this.voices--;
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = 0.0001;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.068, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.buses[bus]);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  step() {
    if (this.ctx?.state !== 'running') return;
    if(this.mazeLevel){
      const k=this.beat++,depth=1-Math.exp(-this.mazeLevel/36)
      const notes=[[146.83,220,329.63,440],[130.81,196,293.66,493.88],[110,164.81,246.94,392],[98,196,293.66,369.99]][Math.floor(k/2)%4]
      this.tone(notes[0],3.1,.049,'sine',0,1)
      this.tone(notes[2+k%2],2.45,.036,'sine',.22,1)
      this.tone(notes[1]*2,1.56,.022,'triangle',1.21,1)
      this.tone(notes[0]/2,2,.048*depth,'triangle',.1,1)
      for(let j=0;j<4;j++)this.tone(notes[(k+j)%4],.36,.033*depth**2,'sine',j*.55,1)
      return
    }
    if(this.area===7){
      const chimes=[[146.83,220,329.63,369.99],[98,196,293.66,493.88],[123.47,185,277.18,369.99],[110,164.81,329.63,440]]
      const n=this.beat++,ch=chimes[Math.floor(n/2)%4]
      this.tone(ch[0],2.42,.066,'sine',0,1)
      for(let j=0;j<4;j++)this.tone(ch[1+(j+n)%3]*(j===2?2:1),1.35,.033,'sine',j*.55,1)
      if(n%2===0)this.tone(ch[3]*1.5,1.96,.012,'triangle',.83,1)
      return
    }
    const chords = [
      [261.63, 329.63, 392, 493.88],
      [220, 261.63, 329.63, 392],
      [174.61, 220, 261.63, 261.63 * 1.25],
      [196, 246.94, 293.66, 392],
    ];
    const c = chords[Math.floor(this.beat / 4) % 4],
      i = this.beat++ % 4;
    this.tone(c[0] / 2, 2.1, 0.07, 'sine', 0, 1);
    this.tone(c[i], 1.7, 0.06, this.area ? 'triangle' : 'sine', 0, 1);
    this.tone(c[(i + 2) % 4] * 2, 1.3, 0.018, 'sine', this.area === 2 ? 0.18 : 0.36, 1);
    if (i === 2 && !this.area)
      for (let j of [0, 1, 2]) this.tone(1690 + 120 * (j % 2), 0.135, 0.018, 'sine', j * 0.17, 2);
  }
  ambient(d: number, x: number, k: string,underground=false) {
    if (this.ctx) {
      this.filter?.frequency.setTargetAtTime(this.area===7?underground?166:360:740,this.ctx.currentTime,.32)
      this.stream?.gain.setTargetAtTime(this.area===7?underground?.43:.26:0.07 + d * 0.45, this.ctx.currentTime, 0.25);
      this.pan?.pan.setTargetAtTime(x * 0.6, this.ctx.currentTime, 0.2);
    }
    if (k) this.fx(k);
  }
  syllable(low: boolean, index: number, walter=false) {
    const c = this.ctx;
    if (!c || !this.buses[3] || this.voices > 22) return;
    if(walter){
      const f=235+48*Math.sin(index*2.7);
      this.tone(f,.097,.113,'triangle');
      this.tone(f*1.59,.082,.062,'sine',.032);
      return;
    }
    // Formant bursts for two imaginary languages, synchronised with the subtitle.
    const syllables = low
      ? [
          [430, 940],
          [340, 1260],
          [560, 1050],
          [370, 840],
        ]
      : [
          [640, 2200],
          [880, 1480],
          [500, 2050],
          [730, 1900],
        ];
    const freq = (low ? 158 : 305) * (1 + 0.12 * Math.sin(index * 1.7) + 0.07 * Math.random());
    const t = c.currentTime,
      d = low ? 0.145 : 0.102,
      source = c.createOscillator(),
      gain = c.createGain();
    source.type = low ? 'triangle' : 'sawtooth';
    source.frequency.setValueAtTime(freq * 0.87, t);
    source.frequency.exponentialRampToValueAtTime(freq * 1.09, t + d * 0.34);
    source.frequency.exponentialRampToValueAtTime(freq * (index % 3 ? 0.88 : 1.24), t + d);
    for (const formant of syllables[index % 4]) {
      const band = c.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = formant;
      band.Q.value = 2;
      source.connect(band).connect(gain);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(low ? 0.42 : 0.23, t + 0.017);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
    gain.connect(this.buses[3]);
    source.start(t);
    source.stop(t + d + 0.01);
    this.voices++;
    source.onended = () => this.voices--;
  }
  fx(k: string) {
    if(k==='stone'){
      this.tone(138,.109,.114,'triangle');this.tone(735,.047,.048,'triangle',.041);return
    }
    if(k==='align'){this.tone(622,.28,.044,'sine',.121);return}
    if(k==='stop'){this.tone(116,.3,.11,'triangle');return}
    if(k==='restore'){[293.66,440,554.37,739.99].forEach((v,i)=>this.tone(v,.76,.084,'sine',i*.102));return}
    if(k.startsWith('star')){
      const i=+k.slice(-1);this.tone(988+i*244,.45,.057,'sine',.41+i*.2);return
    }
    if(k==='bubble'){
      const c=this.ctx
      if(!c||!this.buses[3])return
      for(let i=0;i<9;i++){
        const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.088,f=62+Math.random()*79
        o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.72,t+.14)
        g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.057,t+.034);g.gain.exponentialRampToValueAtTime(.0001,t+.166)
        o.connect(g).connect(this.buses[3]);o.start(t);o.stop(t+.18)
      }
      return
    }
    if(k==='launch'||k==='pop'){
      const c=this.ctx;
      if(!c||this.voices>24)return;
      const count=k==='pop'?3:1;
      for(let i=0;i<count;i++){
        const osc=c.createOscillator(),gain=c.createGain(),t=c.currentTime+i*.054;
        const f=(k==='pop'?510:295)+i*91+Math.random()*38;
        osc.frequency.setValueAtTime(f,t);
        osc.frequency.exponentialRampToValueAtTime(f*(k==='pop'?2.08:1.55),t+.061);
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(.097,t+.008);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.105);
        osc.connect(gain).connect(this.buses[3]);osc.start(t);osc.stop(t+.12);
      }
      return;
    }
    if(k==='splash'){
      const c=this.ctx;
      if(!c||this.voices>24)return;
      const t=c.currentTime,f=445+Math.random()*200;
      const osc=c.createOscillator(), gain=c.createGain();
      osc.frequency.setValueAtTime(f,t);
      osc.frequency.exponentialRampToValueAtTime(f*2.5,t+.061);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.118,t+.007);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.145);
      osc.connect(gain).connect(this.buses[3]);
      osc.start();osc.stop(t+.15);
      this.tone(f*.63,.105,.068,'sine',.032);
      return;
    }
    if (k === 'step' || k === 'wood') {
      this.tone((k === 'wood' ? 155 : 82) + Math.random() * 18, 0.115, 0.08, 'triangle');
      return;
    }
    let notes: Record<string, number[]> = {
      pick: [523, 784],
      lock: [246, 370],
      win: [523, 659, 784, 1047],
      water: [380, 560],
      miss: [175],
      clear: [659, 988],
      talk: [440, 523],
    };
    (notes[k] || [330, 440, 587]).forEach((v, i) =>
      this.tone(v, k === 'lock' ? 0.14 : 0.48, 0.105, k === 'lock' ? 'triangle' : 'sine', i * 0.102),
    );
  }
}


