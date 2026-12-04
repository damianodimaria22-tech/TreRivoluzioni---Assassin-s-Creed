document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            const isHidden = mobileDrawer.hidden;
            mobileDrawer.hidden = !isHidden;
            mobileMenuBtn.setAttribute('aria-expanded', String(isHidden));
        });
    }

    document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        if (e.key === '0') window.location.href = 'index.html';
        if (e.key === '1') window.location.href = 'inglese.html';
        if (e.key === '2') window.location.href = 'americana.html';
        if (e.key === '3') window.location.href = 'industriale.html';
    });

    const mapElement = document.getElementById('miniMap');
    const placesContainer = document.getElementById('mapPlaces');
    if (!mapElement || !placesContainer) return;

    const revolutionKey = mapElement.dataset.revolutionMap;
    const revolutionMaps = {
        francese: {
            center: [47.2, 2.2], zoom: 5,
            places: [
                { name: 'Parigi · Bastiglia', era: '14 luglio 1789', coords: [48.853, 2.369], desc: 'La presa della Bastiglia divenne uno degli eventi simbolo dell’inizio della Rivoluzione.' },
                { name: 'Versailles', era: '1789', coords: [48.8049, 2.1204], desc: 'Qui si riunirono gli Stati Generali; la corte si trasferì a Parigi nell’ottobre 1789.' },
                { name: 'Parigi · Tuileries', era: '1792', coords: [48.8636, 2.3275], desc: 'Il palazzo fu assaltato il 10 agosto 1792, durante la caduta della monarchia.' },
                { name: 'Valmy', era: '20 settembre 1792', coords: [49.085, 4.77], desc: 'La vittoria francese a Valmy contribuì a fermare l’avanzata prussiana.' }
            ]
        },
        americana: {
            center: [39.8, -74.5], zoom: 5,
            places: [
                { name: 'Boston', era: '1773', coords: [42.3601, -71.0589], desc: 'Luogo del Boston Tea Party e centro della protesta contro le imposte britanniche.' },
                { name: 'Filadelfia', era: '1776 & 1787', coords: [39.9526, -75.1652], desc: 'Sede del Congresso Continentale, della Dichiarazione d’Indipendenza e della convenzione costituzionale.' },
                { name: 'Saratoga', era: '1777', coords: [43.0056, -73.6362], desc: 'La vittoria americana contribuì all’alleanza con la Francia.' },
                { name: 'Yorktown', era: '1781', coords: [37.2388, -76.5097], desc: 'La resa britannica seguì l’assedio condotto dalle forze americane e francesi.' }
            ]
        },
        industriale: {
            center: [52.9, -1.9], zoom: 6,
            places: [
                { name: 'Manchester', era: 'XVIII–XIX secolo', coords: [53.4808, -2.2426], desc: 'Importante centro della produzione tessile meccanizzata.' },
                { name: 'Liverpool', era: '1830', coords: [53.4084, -2.9916], desc: 'Porto commerciale e capolinea della ferrovia Liverpool–Manchester.' },
                { name: 'Birmingham', era: 'XVIII secolo', coords: [52.4862, -1.8904], desc: 'Centro di produzione metallurgica e innovazione industriale.' },
                { name: 'Londra', era: 'XVIII–XIX secolo', coords: [51.5074, -0.1278], desc: 'Grande centro finanziario e urbano della Gran Bretagna.' }
            ]
        }
    };

    const config = revolutionMaps[revolutionKey];
    if (!config) return;
    if (typeof L === 'undefined') {
        mapElement.innerHTML = '<div style="padding:20px;font-size:14px;">Mappa non disponibile offline. Consulta i luoghi qui a lato.</div>';
        return;
    }

    const map = L.map(mapElement, { scrollWheelZoom: false }).setView(config.center, config.zoom);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO', maxZoom: 18
    }).addTo(map);
    const pinIcon = L.divIcon({ className: '', html: '<div class="custom-pin"></div>', iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -10] });
    const markers = [];

    config.places.forEach((place, index) => {
        const marker = L.marker(place.coords, { icon: pinIcon }).addTo(map);
        marker.bindPopup(`<div class="map-popup"><h4>${place.name}</h4><p>${place.desc}</p></div>`);
        markers.push(marker);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'place-btn' + (index === 0 ? ' active' : '');
        btn.innerHTML = `<div class="place-btn-head"><strong>${place.name}</strong><span>${place.era}</span></div><p>${place.desc}</p>`;
        btn.addEventListener('click', () => {
            placesContainer.querySelectorAll('.place-btn').forEach(el => el.classList.remove('active'));
            btn.classList.add('active');
            map.flyTo(place.coords, config.zoom + 2, { duration: 0.7 });
            marker.openPopup();
        });
        marker.on('click', () => {
            placesContainer.querySelectorAll('.place-btn').forEach(el => el.classList.remove('active'));
            btn.classList.add('active');
        });
        placesContainer.appendChild(btn);
    });
    setTimeout(() => { map.invalidateSize(); if (markers[0]) markers[0].openPopup(); }, 150);
});
