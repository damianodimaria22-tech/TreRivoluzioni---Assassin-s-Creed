document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarBackdrop = document.getElementById('sidebarBackdrop');
    const sidebarItems = Array.from(document.querySelectorAll('.sidebar-item'));
    const viewPanels = Array.from(document.querySelectorAll('.view-panel'));

    // Dati geografici delle mappe per ogni rivoluzione
    const mapConfigs = {
        home: {
            elementId: 'map-home',
            center: [46.5, -36.0],
            zoom: 3,
            places: [
                {
                    name: 'Rivoluzione Inglese (1642–1689)',
                    coords: [51.5045, -0.1262],
                    desc: 'Londra & Inghilterra: processo al Re, Guerra Civile e nascita del Parlamento moderno.',
                    goto: 'inglese'
                },
                {
                    name: 'Rivoluzione Americana (1765–1783)',
                    coords: [39.9526, -75.1652],
                    desc: 'Filadelfia, Boston & Tredici Colonie: Dichiarazione d’Indipendenza e Costituzione USA.',
                    goto: 'americana'
                },
                {
                    name: 'Rivoluzione Industriale (1760–1840)',
                    coords: [53.4808, -2.2426],
                    desc: 'Manchester, Birmingham & Gran Bretagna: fabbriche tessili, carbone, vapore e ferrovie.',
                    goto: 'industriale'
                }
            ]
        },
        inglese: {
            elementId: 'map-inglese',
            placesContainerId: 'places-inglese',
            center: [51.85, -1.3],
            zoom: 6,
            places: [
                {
                    name: 'Londra · Whitehall',
                    era: '1649 & 1689',
                    coords: [51.5045, -0.1262],
                    desc: 'Sede del Parlamento di Westminster, luogo della decapitazione di Carlo I (1649) e della firma del Bill of Rights (1689).'
                },
                {
                    name: 'Naseby',
                    era: '14 Giugno 1645',
                    coords: [52.4167, -0.9833],
                    desc: 'Campo della battaglia decisiva in cui il New Model Army di Oliver Cromwell sconfisse l’esercito realista.'
                },
                {
                    name: 'Putney',
                    era: '1647',
                    coords: [51.4614, -0.2163],
                    desc: 'Qui si tennero i celebri Dibattiti di Putney su sovranità popolare, legge e rappresentanza.'
                },
                {
                    name: 'Torbay · Brixham',
                    era: '1688',
                    coords: [50.3955, -3.5142],
                    desc: 'Porto dello sbarco di Guglielmo d’Orange che diede inizio alla Gloriosa Rivoluzione senza spargimento di sangue.'
                }
            ]
        },
        americana: {
            elementId: 'map-americana',
            placesContainerId: 'places-americana',
            center: [39.8, -74.5],
            zoom: 5,
            places: [
                {
                    name: 'Boston',
                    era: '1773',
                    coords: [42.3601, -71.0589],
                    desc: 'Porto del celebre Boston Tea Party (1773) e centro della protesta contro le tasse britanniche senza rappresentanza.'
                },
                {
                    name: 'Filadelfia',
                    era: '1776 & 1787',
                    coords: [39.9526, -75.1652],
                    desc: 'Sede del Congresso Continentale: qui furono firmate la Dichiarazione d’Indipendenza (1776) e la Costituzione USA (1787).'
                },
                {
                    name: 'Saratoga',
                    era: '1777',
                    coords: [43.0056, -73.6362],
                    desc: 'Vittoria militare strategica dei coloni che convinse la Francia e la Spagna a intervenire contro la Gran Bretagna.'
                },
                {
                    name: 'Yorktown',
                    era: '1781',
                    coords: [37.2388, -76.5097],
                    desc: 'Assedio finale dove l’esercito di George Washington e gli alleati francesi costrinsero il generale Cornwallis alla resa.'
                }
            ]
        },
        industriale: {
            elementId: 'map-industriale',
            placesContainerId: 'places-industriale',
            center: [52.9, -1.9],
            zoom: 6,
            places: [
                {
                    name: 'Manchester',
                    era: 'Dal 1780',
                    coords: [53.4808, -2.2426],
                    desc: 'Soprannominata "Cottonopolis", fu la capitale mondiale delle fabbriche tessili meccanizzate e della nascita della classe operaia.'
                },
                {
                    name: 'Liverpool',
                    era: '1830',
                    coords: [53.4084, -2.9916],
                    desc: 'Grande porto atlantico per il cotone grezzo e capolinea della prima ferrovia passeggeri interurbana Liverpool–Manchester.'
                },
                {
                    name: 'Birmingham',
                    era: '1769–1775',
                    coords: [52.4862, -1.8904],
                    desc: 'Cuore della metallurgia e della Soho Manufactory, dove James Watt e Matthew Boulton costruirono le macchine a vapore.'
                },
                {
                    name: 'Londra',
                    era: '1760–1840',
                    coords: [51.5074, -0.1278],
                    desc: 'Centro finanziario globale che canalizzò i capitali coloniali e ospitò la crescita delle prime Trade Unions.'
                }
            ]
        }
    };

    const mapInstances = {};

    const createPinIcon = () => {
        return L.divIcon({
            className: '',
            html: '<div class="custom-pin"></div>',
            iconSize: [18, 18],
            iconAnchor: [9, 9],
            popupAnchor: [0, -10]
        });
    };

    const initMapForView = (viewKey) => {
        const config = mapConfigs[viewKey];
        if (!config) return;

        const container = document.getElementById(config.elementId);
        if (!container) return;

        // Fallback elegante se Leaflet non fosse disponibile offline
        if (typeof L === 'undefined') {
            container.innerHTML = '<div style="padding:24px;font-size:15px;">Impossibile caricare la mappa interattiva in assenza di connessione. Consulta l’elenco dei luoghi a lato.</div>';
            return;
        }

        // Se la mappa esiste già, aggiorna le dimensioni per evitare riquadri grigi
        if (mapInstances[viewKey]) {
            setTimeout(() => {
                mapInstances[viewKey].invalidateSize();
            }, 60);
            return;
        }

        const map = L.map(container, {
            scrollWheelZoom: false
        }).setView(config.center, config.zoom);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap &copy; CARTO',
            maxZoom: 18
        }).addTo(map);

        const markers = [];
        const placesEl = config.placesContainerId
            ? document.getElementById(config.placesContainerId)
            : null;

        if (placesEl) placesEl.innerHTML = '';

        config.places.forEach((place, index) => {
            const marker = L.marker(place.coords, { icon: createPinIcon() }).addTo(map);

            const popupNode = document.createElement('div');
            popupNode.className = 'map-popup';
            popupNode.innerHTML = `
                <h4>${place.name}</h4>
                <p>${place.desc}</p>
            `;

            if (place.goto) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'map-popup-btn';
                btn.textContent = 'Apri Rivoluzione →';
                btn.addEventListener('click', () => switchView(place.goto));
                popupNode.appendChild(btn);
            }

            marker.bindPopup(popupNode);
            markers.push(marker);

            // Crea la lista interattiva dei luoghi accanto alla mappa
            if (placesEl) {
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
                    placesEl.querySelectorAll('.place-btn').forEach(el => el.classList.remove('active'));
                    btn.classList.add('active');
                    map.flyTo(place.coords, Math.max(config.zoom + 2, 7), { duration: 0.7 });
                    marker.openPopup();
                });

                marker.on('click', () => {
                    placesEl.querySelectorAll('.place-btn').forEach(el => el.classList.remove('active'));
                    btn.classList.add('active');
                });

                placesEl.appendChild(btn);
            }
        });

        // Su una rivoluzione appena aperta mostra il primo popup
        if (viewKey !== 'home' && markers[0]) {
            setTimeout(() => {
                map.invalidateSize();
                markers[0].openPopup();
            }, 120);
        } else {
            setTimeout(() => map.invalidateSize(), 120);
        }

        mapInstances[viewKey] = map;
    };

    // Gestione drawer mobile
    const closeMobileSidebar = () => {
        if (!sidebar) return;
        sidebar.classList.remove('is-open');
        if (sidebarBackdrop) sidebarBackdrop.hidden = true;
        if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', 'false');
    };

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            const isOpen = sidebar.classList.toggle('is-open');
            if (sidebarBackdrop) sidebarBackdrop.hidden = !isOpen;
            sidebarToggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    if (sidebarBackdrop) {
        sidebarBackdrop.addEventListener('click', closeMobileSidebar);
    }

    // Cambio vista dalla barra laterale o dai pulsanti interni
    const switchView = (targetKey) => {
        const targetPanel = document.getElementById(`view-${targetKey}`);
        if (!targetPanel) return;

        viewPanels.forEach(panel => {
            panel.hidden = panel !== targetPanel;
            panel.classList.toggle('active', panel === targetPanel);
        });

        sidebarItems.forEach(item => {
            item.classList.toggle('active', item.dataset.view === targetKey);
        });

        closeMobileSidebar();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        initMapForView(targetKey);
    };

    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            switchView(item.dataset.view);
        });
    });

    document.querySelectorAll('[data-goto]').forEach(btn => {
        btn.addEventListener('click', () => {
            switchView(btn.getAttribute('data-goto'));
        });
    });

    // Scorciatoie da tastiera: 0 (Home), 1 (Inglese), 2 (Americana), 3 (Industriale)
    document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

        if (e.key === '0') switchView('home');
        if (e.key === '1') switchView('inglese');
        if (e.key === '2') switchView('americana');
        if (e.key === '3') switchView('industriale');
    });

    // Avvio iniziale su "Cos'è questo sito"
    switchView('home');
});
