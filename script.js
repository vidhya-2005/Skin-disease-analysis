const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const analyzeBtn = document.getElementById('analyzeBtn');
const imagePreview = document.getElementById('imagePreview');
const previewContainer = document.getElementById('previewContainer');

dropZone.onclick = () => fileInput.click();

fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            imagePreview.src = event.target.result;
            previewContainer.style.display = 'block';
            dropZone.style.display = 'none';
            analyzeBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }
};

analyzeBtn.onclick = async () => {
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);

    document.getElementById('statusMessage').innerText = "Running local inference...";
    document.getElementById('predictionResult').style.display = 'none';

    try {
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();

        if (data.status === 'success') {
            document.getElementById('statusMessage').style.display = 'none';
            document.getElementById('predictionResult').style.display = 'block';
            document.getElementById('diagnosis').innerText = data.prediction;
            document.getElementById('confidenceValue').innerText = data.confidence + "%";
            document.getElementById('confidenceBar').style.width = data.confidence + "%";
        } else {
            document.getElementById('statusMessage').innerText = "Error: " + data.error;
        }
    } catch (err) {
        document.getElementById('statusMessage').innerText = "Backend not responding. Run app.py!";
    }
};