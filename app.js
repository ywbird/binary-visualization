const container = document.getElementById("container");
const fileInput = document.getElementById("file");
const drawBtn = document.getElementById("draw");
const asyncCheckbox = document.getElementById("is-async");

const canvas = document.createElement("canvas");

canvas.width = 0xFF;
canvas.height = 0xFF;

const ctx = canvas.getContext("2d");

container.appendChild(canvas);

let buf = new Uint8Array();
let img = new Uint8ClampedArray(0xFF * 0xFF * 4);
const imgData = new ImageData(img, 0xFF);

function init() {
  if (ctx === null) return;

  for (let i = 0; i < 0xFF * 0xFF; i++) {
    img[4*i]   = 0x00; // R
    img[4*i+1] = 0x00; // G
    img[4*i+2] = 0x00; // B
    img[4*i+3] = 0xFF; // A
  }

  ctx.putImageData(imgData, 0, 0);
}

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];

  var reader = new FileReader();
  reader.onload = function() {

    const arrayBuffer = this.result;
    buf = new Uint8Array(arrayBuffer);
    console.log(`Loaded ${buf.length} bytes`);
  }
  reader.readAsArrayBuffer(file);
});

drawBtn.addEventListener("click", () => {
  clearCanvas();
  if (asyncCheckbox.checked) {
    drawBinaryAsync(buf);
  } else {
    drawBinarySync(buf);
  }
});

function drawBinarySync(bytes) {
  console.log(`Drawing ${bytes.length} bytes`);
  let counts = new Array(0xFF * 0xFF).fill(0);

  console.log("Counting bytes...");
  // count bytes
  for (let i = 0; i < bytes.length - 1; i++) {
      const x = bytes[i];
      const y = bytes[i+1];
      counts[y*0xFF + x] += 1;
  }

  console.log("Normalizing counts...");
  // normalize counts
  let max = 0;
  for (let i = 0; i < counts.length; i++)
    if (counts[i] > max) max = counts[i];

  for (let i = 0; i < counts.length; i++) {
    img[i*4] = Math.ceil((Math.log(counts[i])/Math.log(max)) * 0xFF);
  }

  ctx.putImageData(imgData, 0, 0);
}

function clearCanvas() {
  for (let i = 0; i < 0xFF * 0xFF; i++) {
    img[4*i]   = 0x00; // R
    img[4*i+1] = 0x00; // G
    img[4*i+2] = 0x00; // B
    img[4*i+3] = 0xFF; // A
  }

  ctx.putImageData(imgData, 0, 0);
}


init();

function drawBinaryAsync(bytes) {
  console.log(`Drawing ${bytes.length} bytes`);
  let counts = new Array(0xFF * 0xFF).fill(0);

  console.log("Counting bytes...");
  // count bytes
  for (let i = 0; i < bytes.length - 1; i++) setTimeout(()=>{
    const x = bytes[i];
    const y = bytes[i+1];
    counts[y*0xFF + x] += 1;

    // normalize counts
    let max = 0;
    for (let i = 0; i < counts.length; i++)
      if (counts[i] > max) max = counts[i];

    for (let i = 0; i < counts.length; i++) {
      img[i*4] = Math.ceil((Math.log(counts[i])/Math.log(max)) * 0xFF);
    }

    ctx.putImageData(imgData, 0, 0);
  }, 0);
}
