from flask import Flask, jsonify, render_template
import random

app = Flask(__name__, static_folder="static", template_folder=".")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/shoe-data')
def shoe_data():
    # Simulated live data
    data = {
        "location": {
            "lat": 12.9716 + random.uniform(-0.001, 0.001),
            "lng": 77.5946 + random.uniform(-0.001, 0.001)
        },
        "sms_count": random.randint(0, 10),
        "battery": random.randint(10, 100)
    }
    return jsonify(data)

if __name__ == '__main__':
    app.run(debug=True)
