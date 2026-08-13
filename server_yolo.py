from flask import Flask, jsonify
from flask_cors import CORS
from ultralytics import YOLO
import cv2

app = Flask(__name__)
CORS(app)

model = YOLO("yolov8n.pt")

@app.route("/detections")
def detections():

    cap = cv2.VideoCapture(0)

    success, frame = cap.read()
    print("Success:", success)
    if success:
     print("Frame Shape:", frame.shape)    

    if not success:
        cap.release()
        return jsonify([])

    results = model(frame, imgsz=320)
    print("Boxes:", results[0].boxes)

    detected = []

    for r in results:
        for box in r.boxes:

            cls = int(box.cls[0])
            conf = float(box.conf[0])

            detected.append({
                "label": model.names[cls],
                "confidence": round(conf * 100)
            })

    cap.release()

    return jsonify(detected)

if __name__ == "__main__":
    app.run(port=5000)