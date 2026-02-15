function updateStats() {
    // --- Clock ---
    const now = new Date();

    // 24 Hour Format
    const hours24 = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('time-24').textContent = `${hours24}:${minutes}`;

    // 12 Hour Format
    let hours12 = now.getHours();
    const ampm = hours12 >= 12 ? 'PM' : 'AM';
    hours12 = hours12 % 12;
    hours12 = hours12 ? hours12 : 12; // the hour '0' should be '12'
    document.getElementById('time-12').textContent = `${hours12}:${minutes} ${ampm}`;
}

// Update clock every second
setInterval(updateStats, 1000);
updateStats(); // Initial call

// --- Battery ---
// Note: Navigator.getBattery() is widely supported in Chrome/Android webviews but not standardized everywhere.
if ('getBattery' in navigator) {
    navigator.getBattery().then(function (battery) {
        updateBatteryUI(battery);

        battery.addEventListener('levelchange', function () {
            updateBatteryUI(battery);
        });
        battery.addEventListener('chargingchange', function () {
            updateBatteryUI(battery);
        });
    });
} else {
    document.getElementById('battery-level').textContent = "N/A";
}

function updateBatteryUI(battery) {
    const level = Math.round(battery.level * 100);
    const isCharging = battery.charging;

    document.getElementById('battery-level').textContent = level + '%';
    document.getElementById('charging-status').textContent = isCharging ? 'CHARGING ⚡' : 'DISCHARGING';

    // Update Icon
    const icon = document.getElementById('battery-icon');
    icon.className = 'fa-solid'; // Reset

    if (isCharging) {
        icon.classList.add('fa-battery-bolt'); // Might need appropriate FontAwesome class
    } else if (level > 90) icon.classList.add('fa-battery-full');
    else if (level > 70) icon.classList.add('fa-battery-three-quarters');
    else if (level > 40) icon.classList.add('fa-battery-half');
    else if (level > 15) icon.classList.add('fa-battery-quarter');
    else icon.classList.add('fa-battery-empty', 'text-red-500'); // Add urgency color class if defined

    // Simple color logic
    if (level <= 20 && !isCharging) {
        icon.style.color = '#ef4444'; // Red
    } else if (isCharging) {
        icon.style.color = '#eab308'; // Yellow/Gold
    } else {
        icon.style.color = '#22c55e'; // Green
    }
}

// --- GPS Speed ---
// This uses HTML5 Geolocation API. Note that "Speed" is often null on desktop or static devices.
// It requires high accuracy and movement to return a value.
const speedDisplay = document.getElementById('speed-display');

if ('geolocation' in navigator) {
    navigator.geolocation.watchPosition(
        (position) => {
            // Speed is in meters per second (m/s)
            let speedMps = position.coords.speed;

            // If speed is null (not moving/unknown), default to 0
            if (speedMps === null) speedMps = 0;

            // Convert to km/h (multiply by 3.6)
            // Use 2.23694 for mph
            const speedKmh = Math.round(speedMps * 3.6);

            speedDisplay.textContent = speedKmh;
        },
        (error) => {
            console.error("GPS Error: " + error.message);
            // Optionally blink or show error state, but keeping '0' is cleaner for overlay
        },
        {
            enableHighAccuracy: true,
            maximumAge: 1000,
            timeout: 5000
        }
    );
} else {
    speedDisplay.textContent = "Err";
}
