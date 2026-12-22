
const canvas = document.getElementById("visualizerCanvas");
const ctx = canvas.getContext("2d");

const toggle = document.querySelector(".toggle-button");
const bars = document.querySelector(".bars-button");
const waveform = document.querySelector(".waveform-button");

let audioCtx;
let analyzer;
let data;
let stream;
let running = false;
let mode = "bars";

toggle.onclick = async () => {
    if (running) {
        stream.getTracks().forEach(track => track.stop());
        audioCtx.close();

        running = false;
        toggle.textContent = "Toggle";

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }

    try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });

        audioCtx = new AudioContext();

        const source = audioCtx.createMediaStreamSource(stream);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);

        analyzer.fftSize = 128;
        data = new Uint8Array(analyzer.frequencyBinCount);

        audioCtx.resume();

        running = true;
        toggle.textContent = "Stop";

        draw();
    } catch (error) {
        alert("Could not access microphone!");
        console.log(error);
    }
};

bars.onclick = () => {
    mode = "bars";
};

waveform.onclick = () => {
    mode = "waveform";
};

function draw() {
    if (!running) return;

    requestAnimationFrame(draw);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (mode === "bars") {
        analyzer.getByteFrequencyData(data);

        const barWidth = canvas.width / data.length;

        for (let i = 0; i < data.length; i++) {
            const height = data[i];

            ctx.fillStyle = "white";

            ctx.fillRect(
                i * barWidth,
                canvas.height - height,
                barWidth - 2,
                height
            );
        }
    }

    else if (mode === "waveform") {
        analyzer.getByteTimeDomainData(data);

        ctx.beginPath();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;

        const width = canvas.width / data.length;

        for (let i = 0; i < data.length; i++) {
            const x = i * width;
            const y = (data[i] / 255) * canvas.height;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.stroke();
    }
}

function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth - 20;
    canvas.height = canvas.parentElement.clientHeight - 20;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
