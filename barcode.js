let videoStream = null;
let scanLoopId = null;
let lastDetected = null;
let matchCount = 0;
let isScanning = false; // NEW: tracks whether a scan session is currently active

function barcode_btn(){

    const barcode_box = document.querySelector('.barcode_window');
 const scan = document.querySelector('.scantext');

    if(barcode_box.style.display === 'block'){
        barcode_box.style.display = 'none';
        scan.style.display = 'none';
         stopBarcodeScan();
        return; 
    }

    barcode_box.style.display = 'block';
        scan.style.display = 'block';

}


async function startBarcodeScan() {
        if (videoStream) return; 

    const video = document.getElementById('scanner-video');

    videoStream = await navigator.mediaDevices.getUserMedia({
        //navigator = represents the browser and device its running on spec
        //mediaDevices = access to camera/microphones, getUserMedia = get permission to access
        video: { facingMode: 'environment' } //environment = away from user user = facing user
    });
    video.srcObject = videoStream; //connection point for camera to the html <video id> 
let detector;
    if ('BarcodeDetector' in window) { //barcodedetector is a built in browser api
        //window is browser global object that holds every built in browser feature and api
        detector = new BarcodeDetector({ formats: ['ean_13', 'upc_a', 'upc_e', 'ean_8'] });
    } else {
        console.log('BarcodeDetector not supported — ZXing fallback needed here');
        return;
    }

    lastDetected = null; //holds the value of the barcode value from the most recent frame
    matchCount = 0; //how many consecutive frames
    isScanning = true; // NEW: mark this session as active

    const scanFrame = async () => {
        if (!isScanning) return; // NEW: bail out if scan was stopped before this frame ran

        try {
            const barcodes = await detector.detect(video);
            //look at the current frame and is there a barcode value and then holds the value in an array

            if (!isScanning) return; // NEW: bail out if stopBarcodeScan() ran while detect() was pending

            if (barcodes.length > 0) {
                const value = barcodes[0].rawValue; //holds the actual numbers on barcode

                if (value === lastDetected) { //if the current value = the previous frame 
                    matchCount++;
                } else {
                    lastDetected = value; //1) new scan with no previous frame
                                          //2) the current scan does not match the prev
                    matchCount = 1;
                }

                if (matchCount >= 3) {
                    stopBarcodeScan();
                    onBarcodeConfirmed(value);
return;
                }
            }
        } catch (err) {
            console.log('detect error', err);
        }

        if (isScanning) { // NEW: only reschedule if session is still active
            scanLoopId = requestAnimationFrame(scanFrame);//repeats the scanning
            //runs on a monitor refesh rate cycle ~6.9ms - 16.7ms 
        }
    };

    scanLoopId = requestAnimationFrame(scanFrame);
}

function stopBarcodeScan() {
    isScanning = false; // NEW: tells any in-flight detect() calls to ignore their result once resolved
     cancelAnimationFrame(scanLoopId); //stops the scanning loop (software)
    if (videoStream) { //if there is a live camera feed, turn it off (hardware)
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null; // NEW: reset so startBarcodeScan's duplicate-guard works correctly next time
    }
}

function onBarcodeConfirmed(barcodeValue) {
    console.log('Confirmed barcode:', barcodeValue);
    // this is where you'll pick up — Open Pet Food Facts lookup goes here
}

document.getElementById('scan-btn').addEventListener('click', startBarcodeScan);