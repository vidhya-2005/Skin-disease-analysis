from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
from tensorflow.keras.preprocessing import image
import numpy as np
import os

app = Flask(__name__)
CORS(app)

MODEL_PATH = 'skin_disease_model.h5'
# HAM10000 Class Mapping
labels = ['Actinic keratoses', 'Basal cell carcinoma', 'Benign keratosis-like lesions', 
          'Dermatofibroma', 'Melanoma', 'Melanocytic nevi', 'Vascular lesions']

model = None
if os.path.exists(MODEL_PATH):
    model = tf.keras.models.load_model(MODEL_PATH)
    print("AI Model loaded successfully.")

@app.route('/predict', methods=['POST'])
def predict():
    if not model:
        return jsonify({'error': 'Model not trained. Run train.py first.'}), 500
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
        
    file = request.files['file']
    img_path = "temp_predict.jpg"
    file.save(img_path)

    try:
        img = image.load_img(img_path, target_size=(128, 128))
        img_array = image.img_to_array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        predictions = model.predict(img_array)
        result_index = np.argmax(predictions)
        confidence = float(np.max(predictions) * 100)

        return jsonify({
            'prediction': labels[result_index],
            'confidence': round(confidence, 2),
            'status': 'success'
        })
    finally:
        if os.path.exists(img_path): os.remove(img_path)

if __name__ == '__main__':
    app.run(port=5000, debug=True)