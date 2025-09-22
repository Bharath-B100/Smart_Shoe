// Leaflet Map
const map = L.map('map').setView([12.9716, 77.5946], 15);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: 'Map data © OpenStreetMap contributors'
}).addTo(map);

let marker = L.marker([12.9716, 77.5946]).addTo(map);
let trail = L.polyline([], { color: 'blue' }).addTo(map);

// Charts
const smsCtx = document.getElementById('smsChart').getContext('2d');
const batteryCtx = document.getElementById('batteryChart').getContext('2d');

const smsChart = new Chart(smsCtx, {
    type: 'bar',
    data: { labels: ['SMS Sent'], datasets: [{ label: 'Count', data: [0], backgroundColor: '#0077b6' }] },
    options: { responsive: true, animation: { duration: 500 } }
});

const batteryChart = new Chart(batteryCtx, {
    type: 'doughnut',
    data: { labels: ['Battery'], datasets: [{ label: 'Battery Level', data: [100], backgroundColor: ['#90e0ef'] }] },
    options: { responsive: true, animation: { duration: 500 } }
});

// Toast notification
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.innerText = message;
    toast.className = "toast show";
    setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
}

// Smooth marker movement
function moveMarkerSmooth(marker, newLatLng) {
    const start = marker.getLatLng();
    const end = newLatLng;
    const frames = 30;
    let i = 0;
    const deltaLat = (end[0] - start.lat) / frames;
    const deltaLng = (end[1] - start.lng) / frames;

    function animate() {
        if (i <= frames) {
            marker.setLatLng([start.lat + deltaLat * i, start.lng + deltaLng * i]);
            i++;
            requestAnimationFrame(animate);
        }
    }
    animate();
}

// Alert Panel
function addAlert(message) {
    const ul = document.getElementById("alertList");
    const li = document.createElement("li");
    li.innerText = message;
    ul.prepend(li); // newest on top
}

// Simulate Step Counter
let steps = 0;

// Fetch live data
async function fetchData() {
    try {
        const res = await fetch('/api/shoe-data');
        const data = await res.json();

        // Map
        moveMarkerSmooth(marker, [data.location.lat, data.location.lng]);
        trail.addLatLng([data.location.lat, data.location.lng]);

        // SMS
        document.getElementById('smsCount').innerText = data.sms_count;
        smsChart.data.datasets[0].data[0] = data.sms_count;
        smsChart.update();

        // Battery
        document.getElementById('batteryLevel').innerText = data.battery + "%";
        batteryChart.data.datasets[0].data[0] = data.battery;
        batteryChart.update();

        const batteryCard = document.getElementById('batteryCard');
        batteryCard.classList.remove('green', 'yellow', 'red');
        if (data.battery > 50) batteryCard.classList.add('green');
        else if (data.battery > 20) batteryCard.classList.add('yellow');
        else {
            batteryCard.classList.add('red');
            showToast("Battery is low! Please recharge.");
            addAlert("Low Battery Alert: " + data.battery + "%");
        }

        // Steps
        steps += Math.floor(Math.random() * 5);
        document.getElementById('stepsCount').innerText = steps;

    } catch (err) {
        console.error("Error fetching data:", err);
    }
}

// Simulation buttons
document.getElementById('simulateFall').addEventListener('click', () => {
    showToast("Fall Detected!");
    addAlert("Fall Detected at " + new Date().toLocaleTimeString());
});

document.getElementById('simulateObstacle').addEventListener('click', () => {
    showToast("Obstacle Detected!");
    addAlert("Obstacle Detected at " + new Date().toLocaleTimeString());
});

// Start fetching
fetchData();
setInterval(fetchData, 5000);
