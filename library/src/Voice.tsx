import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useWords, type Words } from "./words";

type Source = "asking" | "microphone" | "refused" | "demo";

const LABELS = {
    asking: "allowMicrophone",
    microphone: "listening",
    refused: "noMicrophone",
    demo: "demoSound",
} as const satisfies Record<Source, keyof Words>;

export type VoiceProps = {
    /**
     * Gets the sound once it is there, for the app to turn into words. Undefined when the microphone
     * was refused or is missing. The composer ends the sound itself when it stops listening.
     */
    onSound?: (sound: MediaStream | undefined) => void;
    /** Only for a demo: how loud it is, from 0 to 1, when there is no microphone. */
    demoVoice?: (now: number) => number;
};

/** Sits in the toolbar, so the words stay readable and editable while they come in. */
export function Voice({ onSound, demoVoice }: VoiceProps) {
    const words = useWords();
    const [seconds, setSeconds] = useState(0);
    const [source, setSource] = useState<Source>("asking");
    const hasSound = source === "microphone" || source === "demo";

    useEffect(() => {
        if (!hasSound) {
            return;
        }

        const clock = setInterval(() => setSeconds((current) => current + 1), 1000);
        return () => clearInterval(clock);
    }, [hasSound]);

    function start(sound: MediaStream | undefined) {
        if (sound) {
            setSource("microphone");
        } else {
            setSource(demoVoice ? "demo" : "refused");
        }
        onSound?.(sound);
    }

    return (
        <div className="ui-voice">
            <Wave onSound={start} demoVoice={demoVoice} />
            <time>
                {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </time>
            <span role="status">{words[LABELS[source]]}</span>
        </div>
    );
}

const BAR_WIDTH = 2;
const BAR_STEP = 5;
const BAR_MS = 70;

/** Each bar is how loud it was at one moment. New ones come in on the right and move left. */
function Wave({ onSound, demoVoice }: VoiceProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const reportSound = useEffectEvent((sound: MediaStream | undefined) => onSound?.(sound));
    const readDemo = useEffectEvent((now: number) => demoVoice?.(now) ?? 0);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) {
            return;
        }

        let readLevel = (_now: number) => 0;
        let stream: MediaStream | undefined;
        let audio: AudioContext | undefined;
        let isClosed = false;

        async function openMicrophone() {
            try {
                const opened = await navigator.mediaDevices.getUserMedia({ audio: true });
                if (isClosed) {
                    stopStream(opened);
                    return;
                }

                stream = opened;
                audio = new AudioContext();
                readLevel = createMeter(audio, opened);
                reportSound(opened);
            } catch {
                // Refused, or there is no microphone. The label says so
                if (!isClosed) {
                    readLevel = (now) => readDemo(now);
                    reportSound(undefined);
                }
            }
        }

        const levels: number[] = [];
        let level = 0;
        let loudest = 0;
        let lastBar = performance.now();
        let frame = requestAnimationFrame(draw);

        function draw(now: number) {
            // Rises fast and falls slowly, the way a voice sounds to the ear
            const target = readLevel(now);
            level += (target - level) * (target > level ? 0.6 : 0.2);
            loudest = Math.max(loudest, level);

            if (now - lastBar >= BAR_MS) {
                levels.unshift(loudest);
                loudest = 0;
                lastBar = now;
            }

            if (canvas && context) {
                drawBars(canvas, context, levels, ((now - lastBar) / BAR_MS) * BAR_STEP);
            }
            frame = requestAnimationFrame(draw);
        }

        openMicrophone();
        return () => {
            isClosed = true;
            cancelAnimationFrame(frame);
            stopStream(stream);
            audio?.close();
        };
    }, []);

    return <canvas ref={canvasRef} className="ui-voice-wave" aria-hidden="true" />;
}

function drawBars(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, levels: number[], moved: number) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * devicePixelRatio;
    canvas.height = height * devicePixelRatio;
    context.scale(devicePixelRatio, devicePixelRatio);
    context.fillStyle = getComputedStyle(canvas).color;

    levels.length = Math.min(levels.length, Math.ceil(width / BAR_STEP) + 1);
    context.beginPath();
    for (const [index, level] of levels.entries()) {
        const barHeight = Math.max(level * height, BAR_WIDTH);
        const left = width - index * BAR_STEP - moved;
        context.roundRect(left, (height - barHeight) / 2, BAR_WIDTH, barHeight, BAR_WIDTH / 2);
    }
    context.fill();
}

function stopStream(stream: MediaStream | undefined) {
    for (const track of stream?.getTracks() ?? []) {
        track.stop();
    }
}

/** Only measures how loud it is. The sound is not kept or sent anywhere from here. */
function createMeter(audio: AudioContext, stream: MediaStream): () => number {
    const analyser = audio.createAnalyser();
    analyser.fftSize = 1024;
    audio.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);

    return () => {
        analyser.getFloatTimeDomainData(samples);
        const power = samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length;

        // Speech is quiet next to the loudest possible sound, so quiet parts are lifted
        return Math.min((Math.sqrt(power) * 9) ** 0.7, 1);
    };
}
