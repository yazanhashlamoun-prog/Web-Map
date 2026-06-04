// ---------- 1. Dynamic loading of Proj4js ----------
(function loadProj4() {
    if (!window.proj4) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/proj4js/2.11.0/proj4.js';
        script.onload = function() {
            proj4.defs("EPSG:28191", "+proj=tmerc +lat_0=31.73409694444445 +lon_0=35.21208055555556 +k=1 +x_0=170251.555 +y_0=1126867.909 +ellps=clrk80 +towgs84=-275,-16,323,0,0,0,0 +units=m +no_defs");
        };
        document.head.appendChild(script);
    }
})();

// ---------- 2. Map Initialization ----------
const map = L.map('map').setView([31.5065, 35.0907], 8);

// ---------- 3. Base Layers ----------
const openStreetMap_HOT = L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors, HOT'
}).addTo(map); // Only one base layer added initially

const imageryMap = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Esri, Maxar, Earthstar Geographics'
});

// ---------- 4. Dynamic Map Services (Esri) ----------
const westbank2022 = L.esri.dynamicMapLayer({
    url: 'https://orthophotos.geomolg.ps/adaptor/rest/services/Orthophotos_WB_2022_15cm_tif_PG1923_05/MapServer',
    opacity: 1,
    format: 'png24',
    transparent: true,
    useCors: false
});

const gaza2024 = L.esri.dynamicMapLayer({
    url: 'https://orthophotos.geomolg.ps/adaptor/rest/services/Orthophotos_GS_2024_m12_Satellite_tif_PG1923/MapServer',
    opacity: 1,
    format: 'png24',
    transparent: true,
    useCors: false
});

const governoratesBoundary = L.esri.dynamicMapLayer({
    url: 'https://orthophotos.geomolg.ps/adaptor/rest/services/GovernoratesLandBoundary_02/MapServer',
    opacity: 1,
    transparent: true,
    useCors: false
});

const parcels = L.esri.dynamicMapLayer({
    url: 'https://orthophotos.geomolg.ps/adaptor/rest/services/Parcels_04/MapServer',
    opacity: 1,
    format:'json',
    transparent: true,
    useCors: false
});

// ---------- 5. Weather Station Cluster Group ----------
const weatherCluster = L.markerClusterGroup({
    maxClusterRadius: 70,
    disableClusteringAtZoom: 12,
    spiderfyOnMaxZoom: true,
    showCoverageOnHover: true,
    zoomToBoundsOnClick: true,
    iconCreateFunction: function(cluster) {
        const count = cluster.getChildCount();
        let size = 40;
        let bgColor = '#1976d2';
        if (count > 20) bgColor = '#d32f2f';
        else if (count > 10) bgColor = '#f57c00';
        return L.divIcon({
            html: `<div style="background:${bgColor}; color:white; border-radius:50%; width:${size}px; height:${size}px; display:flex; align-items:center; justify-content:center; font-weight:bold; border:2px solid white; box-shadow:0 0 5px rgba(0,0,0,0.5); font-size:${count>99?'12px':'16px'}">${count}</div>`,
            className: 'custom-cluster-icon',
            iconSize: L.point(size, size)
        });
    }
}).addTo(map);

// ---------- 6. Layer Control ----------
const baseMaps = {
    "OpenStreetMap HOT": openStreetMap_HOT,
    "Imagery": imageryMap
};

const overlayMaps = {
    "West Bank 2022": westbank2022,
    "Gaza Strip 2024": gaza2024,
    "Governorate Boundaries": governoratesBoundary,
    "Land Parcels": parcels
};

L.control.layers(baseMaps, overlayMaps, { collapsed: false }).addTo(map);

// ---------- 7. Watermarks (Bottom-Left Logos) ----------
const PPUWatermark = L.Control.extend({
    onAdd: function() {
        const img = L.DomUtil.create('img');
        img.src = 'images/PPU_logo.png';
        img.style.width = '100px';
        img.style.margin = '5px';
                img.style.background = 'rgba(180, 175, 175, 0.52)';

        return img;
    }
});

const North = L.Control.extend({
    onAdd: function() {
        const img = L.DomUtil.create('img');
        img.src = 'images/north.png';
        img.style.width = '100px';
        img.style.margin = '5px';
        img.style.background = 'rgba(180, 175, 175, 0.52)';
        return img;
    }
});
const LeafletWatermark = L.Control.extend({
    onAdd: function() {
        const img = L.DomUtil.create('img');
        img.src = 'images/leafleat_logo.png';
        img.style.width = '100px';
        img.style.margin = '5px';
                img.style.background = 'rgba(180, 175, 175, 0.52)';

        return img;
    }
});
new PPUWatermark({ position: 'bottomleft' }).addTo(map);
new North({ position: 'bottomleft' }).addTo(map);
new LeafletWatermark({ position: 'bottomleft' }).addTo(map);   

// ---------- 8. Dynamic Legend ----------
const legendControl = L.control({ position: 'bottomright' });

legendControl.onAdd = function() {
    const div = L.DomUtil.create('div', 'custom-legend');
    refreshLegendContent(div);
    return div;
};

function refreshLegendContent(container) {
    const div = container || document.querySelector('.custom-legend');
    if (!div) return;

    const hasWestbank = map.hasLayer(westbank2022);
    const hasGaza = map.hasLayer(gaza2024);
    const hasBoundary = map.hasLayer(governoratesBoundary);
    const hasParcels = map.hasLayer(parcels);
    const hasWeather = map.hasLayer(weatherCluster);

    let html = '<div class="legend-header">Visible Layers</div>';
    let anyVisible = false;

    if (hasWestbank) {
        anyVisible = true;
        html += `<div class="legend-item"><span class="legend-color-badge" style="background: #999;"></span><span class="legend-text">West Bank Orthophoto 2022</span></div>`;
    }
    if (hasGaza) {
        anyVisible = true;
        html += `<div class="legend-item"><span class="legend-color-badge" style="background: #555;"></span><span class="legend-text">Gaza Orthophoto 2024</span></div>`;
    }
    if (hasBoundary) {
        anyVisible = true;
        html += `<div class="legend-item"><span class="legend-color-badge" style="background: transparent; border: 2px dashed #d73027;"></span><span class="legend-text">Governorate Boundaries</span></div>`;
    }
    if (hasParcels) {
        anyVisible = true;
        html += `<div class="legend-item"><span class="legend-color-badge" style="background: #fcbdd0; border: 2px dashed #5f6062;"></span><span class="legend-text">Land Parcels</span></div>`;
    }
    if (hasWeather) {
        anyVisible = true;
        html += `<div class="legend-item"><span class="legend-color-badge" style="background: #1976d2;"></span><span class="legend-text">Weather Stations</span></div>`;
    }

    if (!anyVisible) {
        html += '<div class="legend-item"><span class="legend-text" style="color:#888;">No layers currently visible</span></div>';
    }

    div.innerHTML = html;
}

// Refresh legend whenever an overlay is toggled
map.on('overlayadd overlayremove', () => refreshLegendContent());
legendControl.addTo(map);

// ---------- 9. Fetching Weather Data ----------
const apiKey = "523f2b1ad74b77cd129ce28d41ecccc6"; // Replace with your own key if needed
const weatherStations = [
    { en: "Jerusalem", coords: [31.7882, 35.2200] },
    { en: "Ramallah", coords: [31.9038, 35.2034] },
    { en: "Nablus", coords: [32.2211, 35.2544] },
    { en: "Jenin", coords: [32.4615, 35.3009] },
    { en: "Tubas", coords: [32.3167, 35.3667] },
    { en: "Tulkarm", coords: [32.3104, 35.0286] },
    { en: "Qalqilya", coords: [32.1896, 34.9706] },
    { en: "Salfit", coords: [32.0833, 35.1833] },
    { en: "Jericho", coords: [31.8667, 35.4500] },
    { en: "Bethlehem", coords: [31.7054, 35.2024] },
    { en: "Hebron", coords: [31.5353, 35.0998] },
    { en: "Al-Arroub", coords: [31.60, 35.13] },
    { en: "Wadi al-Far'a", coords: [32.24, 35.39] },
    { en: "Kardala", coords: [32.39, 35.54] },
    { en: "Duma", coords: [32.04, 35.37] },
    { en: "Gaza", coords: [31.5017, 34.4668] },
    { en: "Deir al-Balah", coords: [31.4178, 34.3503] },
    { en: "Khan Yunis", coords: [31.3469, 34.3063] },
    { en: "Rafah", coords: [31.2972, 34.2436] }
];

function loadWeatherWithClustering() {
    weatherCluster.clearLayers();
    weatherStations.forEach(station => {
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${station.en}&units=metric&lang=en&appid=${apiKey}`)
            .then(response => response.json())
            .then(data => {
                if (data.cod !== 200) {
                    console.warn(`Could not fetch weather for: ${station.en}`);
                    return;
                }
                const temp = Math.round(data.main.temp);
                const feels = Math.round(data.main.feels_like);
                const humidity = data.main.humidity;
                const wind = data.wind.speed;
                const desc = data.weather[0].description;
                const icon = data.weather[0].icon;

                const popupContent = `
                    <div class="weather-popup">
                        <h3 style="margin:0 0 5px;">${station.en}</h3>
                        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" style="width:60px; height:60px;">
                        <div class="temp">${temp}°C</div>
                        <div class="desc">${desc}</div>
                        <div class="details">
                            <span>💧 ${humidity}%</span>
                            <span>💨 ${wind} m/s</span>
                            <span>🌡️ ${feels}°C</span>
                        </div>
                    </div>`;

                const marker = L.marker(station.coords).bindPopup(popupContent);
                weatherCluster.addLayer(marker);
            })
            .catch(error => console.error(`Error loading weather for ${station.en}:`, error));
    });
}

loadWeatherWithClustering();
setInterval(loadWeatherWithClustering, 600000); // refresh every 10 minutes

// ---------- 10. Palestinian Grid Coordinate Box (E and N only) ----------
const CoordinatesControl = L.Control.extend({
    onAdd: function() {
        this._div = L.DomUtil.create('div', 'leaflet-coordinates-box');
        this.updateText(0, 0);
        return this._div;
    },
    updateText: function(east, north) {
        this._div.innerHTML = `
            <span style="margin-right:5px;">E: <span class="coordinate-value">${east}</span></span>
            <span>N: <span class="coordinate-value">${north}</span></span>
        `;
    }
});

const coordControl = new CoordinatesControl({ position: 'topleft' }).addTo(map);

map.on('mousemove', function(e) {
    if (!window.proj4) return;
    try {
        const palestineCoords = proj4("WGS84", "EPSG:28191", [e.latlng.lng, e.latlng.lat]);
        coordControl.updateText(palestineCoords[0].toFixed(2), palestineCoords[1].toFixed(2));
    } catch (error) {
        coordControl.updateText("Out of range", "Out of range");
    }
});

// ---------- 11. Find My Location Button ----------
const LocateControl = L.Control.extend({
    onAdd: function() {
        const btn = L.DomUtil.create('div', 'leaflet-custom-locate-btn');
        btn.innerHTML = '📍';
        btn.title = 'Find my location';
        L.DomEvent.disableClickPropagation(btn);
        btn.addEventListener('click', () => map.locate({ enableHighAccuracy: true }));
        return btn;
    }
});
new LocateControl({ position: 'topleft' }).addTo(map);

// Custom red marker for user location
const redMarkerIcon = L.divIcon({
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#d32f2f" width="36px" height="36px">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>`,
    className: 'custom-red-pin',
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -18]
});

map.on('locationfound', function(e) {
    const lat = e.latlng.lat.toFixed(6);
    const lng = e.latlng.lng.toFixed(6);

    let message = `<b>You are here</b><br>Lat: ${lat}, Lng: ${lng}`;
    if (window.proj4) {
        try {
            const pc = proj4("WGS84", "EPSG:28191", [e.latlng.lng, e.latlng.lat]);
            message += `<br>E: ${pc[0].toFixed(2)} N: ${pc[1].toFixed(2)}`;
        } catch(err) {}
    }

    const userMarker = L.marker(e.latlng, { icon: redMarkerIcon }).addTo(map);
    userMarker.bindPopup(message).openPopup();
    map.flyTo(e.latlng, 16);
});

map.on('locationerror', function(e) {
    alert("Could not determine your location. Please enable GPS and allow browser access.");
});