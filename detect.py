from ultralytics import YOLO

model = YOLO("yolov8n.pt")

results = model("images/cow.jpg")

for r in results:
    print("Boxes:", r.boxes)

    for box in r.boxes:
        cls = int(box.cls[0])
        conf = float(box.conf[0])

        print(
            "Detected:",
            model.names[cls],
            "Confidence:",
            round(conf * 100, 2),
            "%"
        )