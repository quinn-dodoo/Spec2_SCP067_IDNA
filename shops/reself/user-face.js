// Elements in the optional face-capture dialog.
const modal = document.getElementById('user-face-modal');
const closeButton = document.getElementById('user-face-close');
const startButton = document.getElementById('user-face-start');
const captureButton = document.getElementById('user-face-capture');
const addButton = document.getElementById('user-face-add');
const statusText = document.getElementById('user-face-status');
const video = document.getElementById('user-face-video');
const guide = document.getElementById('user-face-guide');
const guideContext = guide.getContext('2d');
const resultImage = document.getElementById('user-face-result');
const placeholder = document.getElementById('user-face-placeholder');
const stage = document.getElementById('user-face-stage');

const MEDIAPIPE_VERSION = '1.5.0';
const VISION_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const FACE_MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const FACE_CONTOUR = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];

// Camera and tracking values are cleared when the visitor closes the dialog.
let cameraStream = null;
let landmarker = null;
let animationFrame = 0;
let lastVideoTime = -1;
let faceLandmarks = null;
let facePhoto = null;

// Show a short instruction or error beneath the camera preview.
function setStatus(message) {
  statusText.textContent = message;
}

// Match the transparent face-outline canvas to the visible camera stage.
function resizeGuide() {
  const rect = guide.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));
  if (guide.width !== width || guide.height !== height) {
    guide.width = width;
    guide.height = height;
  }
}

// Convert MediaPipe's face landmark points into a normalized bounding box.
function faceBounds(landmarks) {
  const facePoints = FACE_CONTOUR.map((index) => landmarks[index]).filter(Boolean);
  if (!facePoints.length) return null;
  return facePoints.reduce((box, point) => ({
    minX: Math.min(box.minX, point.x),
    maxX: Math.max(box.maxX, point.x),
    minY: Math.min(box.minY, point.y),
    maxY: Math.max(box.maxY, point.y),
  }), { minX: 1, maxX: 0, minY: 1, maxY: 0 });
}

// Draw the detected face contour over the mirrored live camera image.
function drawFaceGuide() {
  resizeGuide();
  guideContext.clearRect(0, 0, guide.width, guide.height);
  if (!faceLandmarks) return;

  const points = FACE_CONTOUR.map((index) => ({
    x: (1 - faceLandmarks[index].x) * guide.width,
    y: faceLandmarks[index].y * guide.height,
  }));
  guideContext.save();
  guideContext.beginPath();
  points.forEach((point, index) => index ? guideContext.lineTo(point.x, point.y) : guideContext.moveTo(point.x, point.y));
  guideContext.closePath();
  guideContext.lineWidth = Math.max(3, guide.width * 0.006);
  guideContext.strokeStyle = '#c5ff4d';
  guideContext.shadowColor = '#f000a8';
  guideContext.shadowBlur = 18;
  guideContext.stroke();
  guideContext.restore();
}

// Ask permission, start the front camera, and load the face-tracking model.
async function startCamera() {
  if (cameraStream) {
    stopCamera();
    setStatus('Camera stopped. Start it again when you’re ready.');
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    setStatus('Camera access requires localhost or HTTPS in a supported browser.');
    return;
  }

  startButton.disabled = true;
  setStatus('Opening your camera…');
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 }, aspectRatio: { ideal: 4 / 3 } },
    });
    video.srcObject = cameraStream;
    await video.play();
    placeholder.hidden = true;

    setStatus('Loading face tracking…');
    const vision = await import(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/vision_bundle.mjs`);
    const fileset = await vision.FilesetResolver.forVisionTasks(VISION_WASM);
    const options = {
      runningMode: 'VIDEO',
      numFaces: 1,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    };
    try {
      landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
        ...options,
        baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'GPU' },
      });
    } catch {
      landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
        ...options,
        baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'CPU' },
      });
    }

    startButton.textContent = 'Stop camera';
    setStatus('Center your face in the guide. We’ll crop it into a circle.');
    animationFrame = requestAnimationFrame(trackFace);
  } catch (error) {
    stopCamera();
    if (error?.name === 'NotAllowedError') setStatus('Camera access was denied. Allow access and try again.');
    else if (error?.name === 'NotFoundError') setStatus('No camera was found on this device.');
    else setStatus('Could not start face tracking. Check your connection and try again.');
    console.error('Unable to start face tracking:', error);
  } finally {
    startButton.disabled = false;
  }
}

// Process each new video frame and enable Capture only while a face is detected.
function trackFace() {
  if (!cameraStream || !landmarker) return;
  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    const result = landmarker.detectForVideo(video, performance.now());
    faceLandmarks = result.faceLandmarks?.[0] || null;
    captureButton.disabled = !faceLandmarks;
    if (faceLandmarks) setStatus('Face found. Capture when you’re happy with the framing.');
    else setStatus('Move into view so we can find your face.');
  }
  drawFaceGuide();
  animationFrame = requestAnimationFrame(trackFace);
}

// Crop the detected face into a round transparent PNG, or clear it to retake.
function captureFace() {
  if (!faceLandmarks || !video.videoWidth) return;
  if (facePhoto) {
    facePhoto = null;
    resultImage.hidden = true;
    stage.classList.remove('is-captured');
    captureButton.textContent = 'Capture face';
    addButton.disabled = true;
    setStatus('Frame your face and capture again.');
    return;
  }

  const bounds = faceBounds(faceLandmarks);
  if (!bounds) return;
  const videoWidth = video.videoWidth;
  const videoHeight = video.videoHeight;
  const faceWidth = (bounds.maxX - bounds.minX) * videoWidth;
  const faceHeight = (bounds.maxY - bounds.minY) * videoHeight;
  const side = Math.min(Math.min(videoWidth, videoHeight), Math.max(faceWidth, faceHeight) * 1.55);
  const centerX = ((bounds.minX + bounds.maxX) / 2) * videoWidth;
  const centerY = ((bounds.minY + bounds.maxY) / 2) * videoHeight;
  const sourceX = Math.max(0, Math.min(videoWidth - side, centerX - side / 2));
  const sourceY = Math.max(0, Math.min(videoHeight - side, centerY - side / 2));
  const portrait = document.createElement('canvas');
  portrait.width = 512;
  portrait.height = 512;
  const context = portrait.getContext('2d');
  context.clearRect(0, 0, 512, 512);
  context.save();
  context.beginPath();
  context.arc(256, 256, 254, 0, Math.PI * 2);
  context.clip();
  context.translate(512, 0);
  context.scale(-1, 1);
  context.drawImage(video, sourceX, sourceY, side, side, 0, 0, 512, 512);
  context.restore();

  facePhoto = portrait.toDataURL('image/png');
  resultImage.src = facePhoto;
  resultImage.hidden = false;
  stage.classList.add('is-captured');
  captureButton.textContent = 'Retake';
  addButton.disabled = false;
  setStatus('Looks good? Replace every circular node with your face.');
}

// Pass the captured portrait to the generated network and close camera resources.
async function addFaceToNetwork() {
  if (!facePhoto) return;
  if (typeof window.replaceVeinCirclesWithPortrait !== 'function') {
    setStatus('The vein network is still loading. Try again in a moment.');
    return;
  }
  addButton.disabled = true;
  setStatus('Replacing the circle images with your face…');
  try {
    const replaced = await window.replaceVeinCirclesWithPortrait(facePhoto);
    if (!replaced) throw new Error('The vein network is still loading. Try again in a moment.');
    stopCamera();
    modal.hidden = true;
    document.querySelector('.mainpage-menu-button')?.focus();
  } catch (error) {
    addButton.disabled = false;
    setStatus(error.message || 'Could not add the portrait. Try again.');
  }
}

// Stop all camera tracks and reset temporary preview and detector state.
function stopCamera() {
  cancelAnimationFrame(animationFrame);
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  video.srcObject = null;
  landmarker?.close();
  landmarker = null;
  faceLandmarks = null;
  facePhoto = null;
  startButton.textContent = 'Start camera';
  captureButton.textContent = 'Capture face';
  captureButton.disabled = true;
  addButton.disabled = true;
  resultImage.removeAttribute('src');
  resultImage.hidden = true;
  stage.classList.remove('is-captured');
  placeholder.hidden = false;
  guideContext.clearRect(0, 0, guide.width, guide.height);
}

// Open the dialog and move keyboard focus to its close button.
function openModal() {
  modal.hidden = false;
  closeButton.focus();
}

// Always stop camera and tracking when the visitor closes the dialog.
function closeModal() {
  stopCamera();
  modal.hidden = true;
  document.querySelector('.mainpage-menu-button')?.focus();
}

// Connect the Generated Area button and dialog controls to the camera flow.
window.addEventListener('open-user-face-modal', openModal);
closeButton.addEventListener('click', closeModal);
startButton.addEventListener('click', startCamera);
captureButton.addEventListener('click', captureFace);
addButton.addEventListener('click', addFaceToNetwork);
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.hidden) closeModal();
});
window.addEventListener('resize', resizeGuide);
