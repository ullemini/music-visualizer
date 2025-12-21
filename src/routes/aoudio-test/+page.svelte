<script lang="ts">
    import { onDestroy, onMount } from "svelte";
    import { Segment } from '@skeletonlabs/skeleton-svelte'; 
    import { FileUpload } from '@skeletonlabs/skeleton-svelte';
    import { Switch } from '@skeletonlabs/skeleton-svelte';
    import { browser } from '$app/environment';    
    import {AudioController} from '$lib/audio'
    // aoudio settup and default settings for aoudio visulizer
    let audioContr:AudioController, audioElement:HTMLAudioElement;
    let canvasDOM:HTMLCanvasElement, canvasContext:CanvasRenderingContext2D ;
    let drawloop:number
    //settings setttup
    const VisulizerStyle = {
        bar:"bar",
        wave:"wave",
        off:"off",
    };
    const fftSize = [
        "32", "64", "128", "256", "512", "1024", "2048", "4096", "8192", "16384","32768"
    ]
    //default settingas
    let currentsong = $state("aoudio/I-LIKE-LOUD-THINGS.mp3")
    let currentVisulizerStyle:string = $state(VisulizerStyle.bar)
    let currentfftSize:string = $state("2048")
    let waveColur = $state("rgb(250 250 250)") 
    let showAllffsise = $state(false)
    let showfileupload = $state(true)
    let showSettings = $state(true)
    // setup or un-setup
    let brake_loop = false
    if (browser){
        onMount(()=>{ 
            // creates aoudio graph 
            audioContr = new AudioController(audioElement, 2048);
            audioElement.src = currentsong
            // get canvas context
            canvasContext = canvasDOM.getContext("2d")!

            
            // draw looop
            function draw(){
                if(brake_loop){
                    return
                }
                drawloop = requestAnimationFrame(()=>draw());
                
                let canvas_width = 1800
                let canvas_height = 150

                canvasContext.clearRect(0, 0, canvas_width, canvas_height);
                switch (currentVisulizerStyle){
                    case VisulizerStyle.off: break; 
                    case VisulizerStyle.wave:
                        visulizerStyleWave(canvas_width,canvas_height);
                        break;
                    case VisulizerStyle.bar: 
                        visulizerStyleBar(canvas_width,canvas_height); 
                        break;   
                }
            }
            
        draw();

        window.addEventListener("keypress",handelkyebinds)
        })
        onDestroy(()=>{
            brake_loop = true
            cancelAnimationFrame(drawloop)
            audioContr.destroy();
            window.removeEventListener("keypress",handelkyebinds)
        })
    }
    // event listeners
    function handelkyebinds(event:KeyboardEvent){
        switch (event.key){
            case "p": 
                if(audioElement.paused) audioElement.play(); 
                else audioElement.pause();
                break;
        }
    }
    //Beta or internal 
    let colur_style = ""
    function color_formulas(barHeight:number,i:number,x:number){
        switch (colur_style){
            case "1": return  `rgb(${barHeight + 100} ${i*10}  ${ Math.floor((x+2)/2)})`;
        }
        return `rgb(${barHeight + 100} ${i*6}  ${ Math.floor((x+2)/2)})`;
        
    }
    //visulisation styles >>> https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Visualizations_with_Web_Audio_API
    function visulizerStyleBar(width:number,height:number){
        audioContr.analyser.getByteFrequencyData(audioContr.frequencydata);
        const barWidth = (width / audioContr.bufferLength) * 2.5;
        let barHeight;
        let x = 0;
        canvasContext.fillStyle = `rgb(255 255 255)`; 
        for (let i = 0; i < audioContr.bufferLength; i++) {
            barHeight = 1 + (audioContr.frequencydata[i] / 2);
            canvasContext.fillStyle = color_formulas(barHeight,i,x); 
            canvasContext.fillRect(x, height - barHeight / 2, barWidth, barHeight);

            x += barWidth + 1;
        }
    }
    function visulizerStyleWave(width:number,height:number){
        audioContr.updateTimeDomainData();
        canvasContext.lineWidth = 2;
        canvasContext.strokeStyle =  waveColur;
        canvasContext.beginPath();
        const sliceWidth = width / audioContr.bufferLength;
        let x = 0;
        for (let i = 0; i < audioContr.bufferLength; i++) {
            const v = audioContr.frequencydata[i] / 128.0;
            const y = v * (height / 2);
            
            if (i === 0) {
                canvasContext.moveTo(x, y);
                
            } else {
                canvasContext.lineTo(x, y)    
            }
            
            x += sliceWidth;
        }
        canvasContext.lineTo(width, height / 2);
        canvasContext.stroke();
    }
    //settings cange
    function changeFFSize(zise:string) { 
        currentfftSize = zise
        audioContr.changeFFSize(parseInt(zise))
    }   
    //file upload haneler  >>>> https://stackoverflow.com/questions/33446206/how-to-load-a-file-into-a-html5-audio-tag
    

</script>




<aside id="controll-pannel" >
    <div id="show-settings-switch" class:opacety={!showSettings} ><Switch name="show-settings" checked={showSettings} onCheckedChange={(e) => (showSettings = e.checked)}></Switch></div>

    {#if showSettings}
    <div id="style-settigs">
    <Segment value={currentVisulizerStyle} onValueChange={(e) => {  
        if (e.value) currentVisulizerStyle = e.value;
        }}>
        {#each Object.entries(VisulizerStyle) as [key,value]}
            <Segment.Item value={value}>{value}</Segment.Item>
        {/each}
    </Segment>
    </div>
    <Switch name="show-fileupload"  checked={showfileupload} onCheckedChange={(e)=>(showfileupload = e.checked)}></Switch>
    {#if currentVisulizerStyle == VisulizerStyle.wave}
    <div  style="margin:15px;">
        <input name="Wave colur" bind:value={waveColur} type="color">{waveColur}
    </div>
    {/if}
    <div class="ff-settings">
        <div class=flex-column>   
        <Segment orientation="vertical" value={currentfftSize} onValueChange={(e) => {if (e.value) changeFFSize(e.value)}}>
            <button onclick={()=>{showAllffsise=!showAllffsise}}>Cange ff-sise</button>
            {#each fftSize as sise}
                {#if showAllffsise || sise == currentfftSize}
                <Segment.Item value={sise}>
                    {sise}
                </Segment.Item>
                {/if}
            {/each}
        </Segment>
        </div>
    </div>
    {/if}
</aside>


<main id="visulizer-div" >
    <canvas id="maincanvas" width="1800" height="150" bind:this={canvasDOM}><p>Visulizer is displayed here</p></canvas>
</main>
<audio src={currentsong} id="mainAudio" controls={showSettings} loop bind:this={audioElement}></audio>

{#if showfileupload && showSettings}
<div id="file-upoad-div">
    <FileUpload 
    maxFiles={2}  
    allowDrop 
    name="audio upload" 
    accept="audio/*" 
    onFileAccept={(details)=>{ audioContr.changeSong(details.files[0])}} 
    onFileReject={console.error} 
    classes="w-full" 
    ></FileUpload>
</div>
{/if}

<style>
    canvas{
        width: 100%;
        height: 100%;
    }
    audio{
        width: 100%;
    }
    #visulizer-div{
        width: 100vw;
        height: 85vh;
       
    }
    #controll-pannel{
        display: flex;
        position: fixed;
        top: 50px;
        left: 10px;
        
    }
    #show-settings-switch{
        top:15px;
        left:15px;
        position: fixed;
        
    }
    #show-settings-switch:hover{
        opacity:calc(1);
    }
    .opacety{
        opacity:calc(0.2);
    }
    #style-settigs{
        margin-right: 15px;
        
    }

    .ff-settings{
        z-index: 1;
        position: fixed;
        right: 0;
    }
    .flex-column{
        display: flex;
        flex-direction: column;
    }
    #file-upoad-div{
        z-index: 2;
        top: 25%;
        position: fixed;
        width: 100%;
        height: 25%;
    }
    
</style>