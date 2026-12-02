document.addEventListener('DOMContentLoaded', () => {
    // Menu mobile nella barra superiore
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            const isHidden = mobileDrawer.hidden;
            mobileDrawer.hidden = !isHidden;
            mobileMenuBtn.setAttribute('aria-expanded', String(isHidden));
        });
    }

    // Scorciatoie da tastiera per passare rapidamente tra le pagine
    document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

        if (e.key === '0') window.location.href = 'index.html';
        if (e.key === '1') window.location.href = 'inglese.html';
        if (e.key === '2') window.location.href = 'americana.html';
        if (e.key === '3') window.location.href = 'industriale.html';
    });

    // Inizializzazione della piccola mappa nelle pagine delle rivoluzioni
    const mapElement = document.getElementById('miniMap');
    const placesContainer = document.getElementById('mapPlaces');

    if (!mapElement || !placesContainer) return;

    const revolutionKey = mapElement.dataset.revolutionMap;

    const revolutionMaps = {
        inglese: {
            center: [51.8, -1.3],
            zoom: 6,
            places: [
                {
                    name: 'Londra · Whitehall',
                    era: '1649 & 1689',
                    coords: [51.5045, -0.1262],
                    desc: 'Sede del Parlamento di Westminster, decapitazione di Carlo I (1649) e firma del Bill of Rights (1689).'
                },
                {
                    name: 'Naseby',
                    era: '1645',
                    coords: [52.4167, -0.9833],
                    desc: 'Battaglia decisiva in cui il New Model Army di Oliver Cromwell sconfisse l’esercito del re.'
                },
                {
                    name: 'Putney',
                    era: '1647',
                    coords: [51.4614, -0.2163],
                    desc: 'Sede dei celebri Dibattiti di Putney su sovranità popolare e potere del Parlamento.'
                },
                {
                    name: 'Torbay · Brixham',
                    era: '1688',
                    coords: [50.3955, -3.5142],
                    desc: 'Punto di sbarco di Guglielmo d’Orange all’inizio della Gloriosa Rivoluzione.'
                }
            ]
        },
        americana: {
            center: [39.8, -74.5],
            zoom: 5,
            places: [
                {
                    name: 'Boston',
                    era: '1773',
                    coords: [42.3601, -71.0589],
                    desc: 'Porto del Boston Tea Party (1773) e cuore della protesta antifiscale contro Londra.'
                },
                {
                    name: 'Filadelfia',
                    era: '1776 & 1787',
                    coords: [39.9526, -75.1652],
                    desc: 'Sede del Congresso Continentale, della Dichiarazione d’Indipendenza e della Costituzione USA.'
                },
                {
                    name: 'Saratoga',
                    era: '1777',
                    coords: [43.0056, -73.6362],
                    desc: 'Vittoria decisiva che convinse Francia e Spagna ad allearsi con i coloni americani.'
                },
                {
                    name: 'Yorktown',
                    era: '1781',
                    coords: [37.2388, -76.5097],
                    desc: 'Assedio finale dove le truppe britanniche si arresero a George Washington.'
                }
            ]
        },
        industriale: {
            center: [52.9, -1.9],
            zoom: 6,
            places: [
                {
                    name: 'Manchester',
                    era: 'Dal 1780',
                    coords: [53.4808, -2.2426],
                    desc: 'Capitale mondiale delle fabbriche tessili meccanizzate ("Cottonopolis") e della classe operaia.'
                },
                {
                    name: 'Liverpool',
                    era: '1830',
                    coords: [53.4084, -2.9916],
                    desc: 'Porto atlantico del cotone e capolinea della celebre ferrovia Liverpool–Manchester.'
                },
                {
                    name: 'Birmingham',
                    era: '1769–1775',
                    coords: [52.4862, -1.8904],
                    desc: 'Centro della metallurgia e officina di James Watt e Boulton per le macchine a vapore.'
                },
                {
                    name: 'Londra',
                    era: '1760–1840',
                    coords: [51.5074, -0.1278],
                    desc: 'Cuore finanziario dell’impero coloniale e sede della nascita delle prime Trade Unions.'
                }
            ]
        }
    };

    const config = revolutionMaps[revolutionKey];
    if (!config) return;

    if (typeof L === 'undefined') {
        mapElement.innerHTML = '<div style="padding:20px;font-size:14px;">Mappa non disponibile offline. Consulta i luoghi qui a lato.</div>';
        return;
    }

    const map = L.map(mapElement, {
        scrollWheelZoom: false
    }).setView(config.center, config.zoom);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 18
    }).addTo(map);

    const pinIcon = L.divIcon({
        className: '',
        html: '<div class="custom-pin"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -10]
    });

    const markers = [];

    config.places.forEach((place, index) => {
        const marker = L.marker(place.coords, { icon: pinIcon }).addTo(map);
        marker.bindPopup(`
            <div class="map-popup">
                <h4>${place.name}</h4>
                <p>${place.desc}</p>
            </div>
        `);
        markers.push(marker);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'place-btn' + (index === 0 ? ' active' : '');
        btn.innerHTML = `
            <div class="place-btn-head">
                <strong>${place.name}</strong>
                <span>${place.era}</span>
            </div>
            <p>${place.desc}</p>
        `;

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

    setTimeout(() => {
        map.invalidateSize();
        if (markers[0]) markers[0].openPopup();
    }, 150);
});
