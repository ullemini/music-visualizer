export {AudioController}
const PossiblefftSize = [
    32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768
]

class AudioController  {
    public audioDOM:HTMLAudioElement
    public audioContext:AudioContext
    public analyser:AnalyserNode 
    public bufferLength:number
    public frequencydata:Uint8Array<ArrayBuffer>
    
    constructor(audioDOM:HTMLAudioElement, fftSize:number) {
        if (!PossiblefftSize.includes(fftSize)) {
            throw new Error("Invalid fftSize value");
        }
        this.audioDOM = audioDOM;
        this.audioContext = new AudioContext();
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.smoothingTimeConstant = 0.65;
        this.analyser.fftSize = fftSize;
        this.bufferLength = this.analyser.frequencyBinCount;
        this.frequencydata = new Uint8Array(this.bufferLength);

        const source = this.audioContext.createMediaElementSource(this.audioDOM);
        source.connect(this.analyser);
        this.analyser.connect(this.audioContext.destination);
    }
    public updateFrequencyData() {
        this.analyser.getByteFrequencyData(this.frequencydata);
    }
    public getBufferLength() {
        return this.bufferLength;
    }
    public getFrequencyArray() {
        return this.frequencydata;
    }
    public getfftSize() {
        return this.analyser.fftSize;
    }
    changeFFSize(fftSize:number) {
        if (!PossiblefftSize.includes(fftSize)) {
            throw new Error("Invalid fftSize value");
        }
        this.analyser.fftSize = fftSize;
        this.bufferLength = this.analyser.frequencyBinCount;
        this.frequencydata = new Uint8Array(this.bufferLength);
    }
    changeSong(blobOrUrl: Blob | string) {
        this.audioDOM.src = blobOrUrl instanceof Blob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
        this.audioDOM.load();
        this.audioContext.resume();

    }
    getbyteTimeDomainData() {
        this.analyser.getByteTimeDomainData(this.frequencydata);
        return this.frequencydata;
    }
    updateTimeDomainData() {
        this.analyser.getByteTimeDomainData(this.frequencydata);
    }
    destroy() {
        this.audioContext.close();
    }
}

