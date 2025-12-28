import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { mockEngineers } from '../data/mockData';
import { Maximize, Minimize } from 'lucide-react'; // Using lucide for fullscreen icon
import { isDateInRange } from '../utils/dateUtils';

// Fix Leaflet's default icon path issues
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Component to handle map center updates
function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.flyTo(center, 13);
        }
    }, [center, map]);
    return null;
}

// Component to handle coordinates and zoom display
function MouseCoordinates() {
    const map = useMap();
    const [coords, setCoords] = useState({ lat: 0, lng: 0 });
    const [zoom, setZoom] = useState(map.getZoom());

    useEffect(() => {
        if (!map) return;

        const onMouseMove = (e) => {
            setCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
        };

        const onZoom = () => {
            setZoom(map.getZoom());
        };

        map.on('mousemove', onMouseMove);
        map.on('zoomend', onZoom);

        return () => {
            map.off('mousemove', onMouseMove);
            map.off('zoomend', onZoom);
        };
    }, [map]);

    return (
        <div style={{
            position: 'absolute',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            padding: '6px 12px',
            borderRadius: '20px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            fontSize: '13px',
            color: '#334155',
            pointerEvents: 'none', // Allow clicking through map
            whiteSpace: 'nowrap'
        }}>
            {coords.lat.toFixed(4)}°N, {coords.lng.toFixed(4)}°E | Zoom: {zoom}
        </div>
    );
}

const createCustomIcon = (color) => {
    return L.divIcon({
        className: 'custom-icon',
        html: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4)); display: block;">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="${color}" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="12" cy="7.5" r="2" fill="white"/>
      <path d="M12 11c-1.67 0-5 0.83-5 2.5V14h10v-0.5c0-1.67-3.33-2.5-5-2.5z" fill="white"/>
    </svg>`,
        iconSize: [48, 48],
        iconAnchor: [24, 44], // Tip alignment
        popupAnchor: [0, -44]
    });
};

const createWorkIcon = (number) => L.divIcon({
    className: 'work-icon',
    html: `<div style="
        background-color: #f59e0b;
        width: 20px;
        height: 20px;
        border-radius: 4px;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 11px;
        font-weight: bold;
    ">
        ${number}
    </div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
});

// Sub-component for individual work markers to handle popup opening
function WorkMarker({ position, icon, children, isAutoOpen }) {
    const markerRef = useRef(null);

    useEffect(() => {
        if (isAutoOpen && markerRef.current) {
            markerRef.current.openPopup();
        }
    }, [isAutoOpen]);

    return (
        <Marker ref={markerRef} position={position} icon={icon}>
            {children}
        </Marker>
    );
}

const MapView = ({ engineers, selectedEngineerId, onEngineerSelect, selectedHistoryPoint, searchedEngineerIds = [], movementIntensity = 10, isSidebarOpen, isInfoPanelOpen, dateRange }) => {
    const bakuCenter = [40.4093, 49.8671];
    const mapRef = useRef(null);
    const [mapType, setMapType] = useState('street'); // 'street' or 'satellite'
    const [isFullscreen, setIsFullscreen] = useState(false);
    const mapContainerRef = useRef(null);
    const historyMarkerRef = useRef(null); // Ref for history point marker




    const selectedEngineer = engineers.find(e => e.id === selectedEngineerId);

    // Calculate active works grouped by date
    const dailyRoutes = (() => {
        if (!selectedEngineer) return [];
        const hasDateRange = dateRange && dateRange.start && dateRange.end;

        const calculateRouteSummary = (works) => {
            if (works.length < 2) return { distance: 0, duration: '0 dəq' };
            const toRad = (x) => (x * Math.PI) / 180;
            const R = 6371;
            let totalDist = 0;

            for (let i = 0; i < works.length - 1; i++) {
                const p1 = works[i].coords;
                const p2 = works[i + 1].coords;
                const dLat = toRad(p2[0] - p1[0]);
                const dLon = toRad(p2[1] - p1[1]);
                const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(toRad(p1[0])) * Math.cos(toRad(p2[0])) *
                    Math.sin(dLon / 2) * Math.sin(dLon / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                totalDist += R * c;
            }

            const totalDurationMinutes = works.reduce((sum, w) => {
                const parts = w.duration.split(' ');
                let mins = 0;
                if (parts[1] === 'saat') mins += parseInt(parts[0]) * 60 + (parts[2] ? parseInt(parts[2]) : 0);
                else mins += parseInt(parts[0]);
                return sum + mins;
            }, 0);

            let durationStr = '';
            if (totalDurationMinutes >= 60) {
                const h = Math.floor(totalDurationMinutes / 60);
                const m = totalDurationMinutes % 60;
                durationStr = `${h} saat${m > 0 ? ` ${m} dəq` : ''}`;
            } else {
                durationStr = `${totalDurationMinutes} dəq`;
            }

            return { distance: totalDist.toFixed(1), duration: durationStr };
        };

        if (hasDateRange && selectedEngineer.dailyData) {
            const dailyEntries = Object.entries(selectedEngineer.dailyData)
                .filter(([date]) => isDateInRange(date, dateRange));

            return dailyEntries.map(([date, data]) => ({
                date,
                works: data.executedWorks,
                summary: calculateRouteSummary(data.executedWorks)
            }));
        }

        const works = selectedEngineer.executedWorks || [];
        return works.length > 0 ? [{
            date: 'Ümumi',
            works,
            summary: calculateRouteSummary(works)
        }] : [];
    })();

    const activeWorks = dailyRoutes.flatMap(r => r.works);

    // Determine the center: Priority to history point, then engineer, then default
    const mapCenter = selectedHistoryPoint?.coords || (selectedEngineer ? selectedEngineer.currentLocation : bakuCenter);

    // Auto-open popup when history point is selected
    useEffect(() => {
        if (selectedHistoryPoint && historyMarkerRef.current) {
            // Small delay to ensure marker is rendered
            setTimeout(() => {
                historyMarkerRef.current?.openPopup();
            }, 100);
        }
    }, [selectedHistoryPoint]);



    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            mapContainerRef.current.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };





    // Listen for fullscreen change events (ESC key etc)
    useEffect(() => {
        const handleChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleChange);
        return () => document.removeEventListener('fullscreenchange', handleChange);
    }, []);

    // Function to sample history points based on intensity
    // Lower intensity value (e.g., 2 min) = MORE points (Detailed/Complex)
    // Higher intensity value (e.g., 40 min) = FEWER points (Simple/Sparse)
    const sampleHistoryPoints = (history, intensity) => {
        const MIN_POINTS = 25;

        // If history is small, return as is
        if (history.length <= MIN_POINTS) {
            return history;
        }

        // Calculate target points based on intensity
        // intensity = 2: Keep almost all points (high detail)
        // intensity = 40: Keep few points (low detail)

        let targetPoints;

        // Invert the ratio logic
        // 2 min -> close to 100%
        // 40 min -> close to 20%

        if (intensity <= 2) {
            return history; // Max detail
        } else {
            // As intensity increases, ratio decreases
            // 40 -> 0.2
            // 20 -> 0.4
            // 10 -> 0.6
            // 8 -> ~0.7

            // Formula: 1 - (intensity / 50) roughly? 
            // Let's use specific buckets for cleaner logic
            let ratio = 1;
            if (intensity >= 40) ratio = 0.15;
            else if (intensity >= 20) ratio = 0.3;
            else if (intensity >= 10) ratio = 0.5;
            else if (intensity >= 8) ratio = 0.7;

            targetPoints = Math.max(MIN_POINTS, Math.floor(history.length * ratio));
        }

        targetPoints = Math.min(targetPoints, history.length);

        // If we need all or most points, return original
        if (targetPoints >= history.length - 2) {
            return history;
        }

        // Sample points evenly
        const sampledPoints = [];
        const step = (history.length - 1) / (targetPoints - 1);

        for (let i = 0; i < targetPoints; i++) {
            const index = Math.round(i * step);
            sampledPoints.push(history[index]);
        }

        return sampledPoints;
    };


    return (
        <div ref={mapContainerRef} style={{ height: '100%', width: '100%', position: 'relative' }}>
            {/* Dynamic style to shift standard Leaflet controls */}
            <style>
                {`
                    .leaflet-right {
                        right: ${(isInfoPanelOpen && !isFullscreen) ? '410px' : '0px'} !important;
                    }
                `}
            </style>

            <MapContainer
                center={bakuCenter}
                zoom={12}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false} // We will add it manually to position it
            >
                {/* Layer Logic */}
                {mapType === 'street' ? (
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                ) : (
                    <TileLayer
                        attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    />
                )}

                <ZoomControl position="topright" />

                <MapUpdater center={mapCenter} />

                {/* Selected History Point Marker - Only show if it's NOT a work task (to avoid overlap) */}
                {selectedHistoryPoint && selectedHistoryPoint.type !== 'work' && (
                    <Marker
                        ref={historyMarkerRef}
                        position={selectedHistoryPoint.coords}
                        icon={L.divIcon({
                            className: 'history-point-icon',
                            html: `<div style="
                                background-color: #3b82f6;
                                width: 12px;
                                height: 12px;
                                border-radius: 50%;
                                border: 2px solid white;
                                box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.3);
                            "></div>`,
                            iconSize: [12, 12],
                            iconAnchor: [6, 6]
                        })}
                    >
                        <Popup offset={[0, -6]}>
                            <div style={{ minWidth: '200px' }}>
                                <div style={{
                                    fontWeight: 'bold',
                                    fontSize: '15px',
                                    marginBottom: '10px',
                                    paddingBottom: '8px',
                                    color: '#0f172a',
                                    borderBottom: '2px solid #e2e8f0', // The requested underline
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    {selectedHistoryPoint.type === 'work' ? selectedHistoryPoint.id : 'Seçilmiş nöqtə'}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                                    {selectedHistoryPoint.type === 'work' ? (
                                        <>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ color: '#64748b' }}>Əmlak növü:</span>
                                                <span style={{ fontWeight: '600', color: '#0f172a' }}>
                                                    {selectedHistoryPoint.propertyType}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ color: '#64748b' }}>İcra etmə müddəti:</span>
                                                <span style={{ fontWeight: '600', color: '#0f172a' }}>
                                                    {selectedHistoryPoint.duration}
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ color: '#64748b' }}>Tarix və vaxt:</span>
                                            <span style={{ fontWeight: '600', color: '#0f172a' }}>
                                                {selectedHistoryPoint.time}
                                            </span>
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ color: '#64748b' }}>Koordinatlar:</span>
                                        <span style={{ fontWeight: '600', color: '#0f172a' }}>
                                            {selectedHistoryPoint.coords[0].toFixed(4)}, {selectedHistoryPoint.coords[1].toFixed(4)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                )}

                {engineers.map(eng => {
                    const isSelected = eng.id === selectedEngineerId;
                    return (
                        <React.Fragment key={eng.id}>
                            {/* Path History */}
                            <Polyline
                                positions={sampleHistoryPoints(eng.history, movementIntensity)}
                                pathOptions={{
                                    color: eng.color,
                                    weight: isSelected ? 5 : 3,
                                    opacity: isSelected ? 1 : 0.6
                                }}
                            />

                            {/* Current Location Marker */}
                            <Marker
                                position={eng.currentLocation}
                                icon={createCustomIcon(eng.color)}
                                eventHandlers={{
                                    click: () => onEngineerSelect(eng.id),
                                }}
                            >
                                <Popup>
                                    <div style={{ minWidth: '150px' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '8px', borderBottom: `2px solid ${eng.color}`, paddingBottom: '4px' }}>
                                            {eng.name}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: '#64748b' }}>Qət edilən məsafə:</span>
                                                <span style={{ fontWeight: '500' }}>{eng.distance} km</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: '#64748b' }}>Son yenilənmə:</span>
                                                <span style={{ fontWeight: '500' }}>2 dəq əvvəl</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <span style={{ color: '#64748b' }}>Koordinatlar:</span>
                                                <span style={{ fontWeight: '500' }}>
                                                    {eng.currentLocation[0].toFixed(4)}, {eng.currentLocation[1].toFixed(4)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>

                            {/* Render Executed Works for Selected Engineer */}
                            {isSelected && activeWorks.length > 0 && (
                                <>
                                    {/* Optimal Route Lines - One for each day */}
                                    {dailyRoutes.map((route, rIdx) => (
                                        <Polyline
                                            key={`route-${rIdx}`}
                                            positions={route.works.map(w => w.coords)}
                                            pathOptions={{
                                                color: '#334155', // Slate-700
                                                weight: 3,
                                                dashArray: '10, 10',
                                                opacity: 0.8
                                            }}
                                            eventHandlers={{
                                                click: (e) => {
                                                    L.DomEvent.stopPropagation(e);
                                                }
                                            }}
                                        >
                                            <Popup offset={[0, -6]} className="custom-popup">
                                                <style>{`
                                                    .custom-popup .leaflet-popup-content-wrapper {
                                                        padding: 0 !important;
                                                        border-radius: 12px !important;
                                                        overflow: hidden !important;
                                                        width: 400px !important;
                                                        max-width: none !important;
                                                        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
                                                    }
                                                    .custom-popup .leaflet-popup-content {
                                                        margin: 0 !important;
                                                        width: 400px !important;
                                                        max-width: none !important;
                                                    }
                                                    .custom-popup .leaflet-popup-close-button {
                                                        top: 12px !important;
                                                        right: 12px !important;
                                                        color: #94a3b8 !important;
                                                    }
                                                `}</style>
                                                <div style={{ width: '100%', fontFamily: "'Averta CY', sans-serif" }}>
                                                    {/* Header */}
                                                    <div style={{
                                                        fontSize: '17px',
                                                        fontWeight: '700',
                                                        padding: '14px 20px',
                                                        color: '#0f172a',
                                                        borderBottom: '2px solid #e2e8f0',
                                                        backgroundColor: '#fff'
                                                    }}>
                                                        Marşrut xətti məlumatları
                                                    </div>

                                                    {/* Content - Robust Grid Layout */}
                                                    <div style={{ padding: '20px', fontSize: '14px' }}>
                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px 20px', alignItems: 'center' }}>
                                                            <div style={{ color: '#64748b', fontWeight: '500' }}>Təyin olunmuş gün:</div>
                                                            <div style={{ fontWeight: '600', color: '#0f172a', textAlign: 'right' }}>
                                                                {route.date}
                                                            </div>

                                                            <div style={{ color: '#64748b', fontWeight: '500' }}>İcra olunmuş tapşırıq sayı:</div>
                                                            <div style={{ fontWeight: '600', color: '#0f172a', textAlign: 'right' }}>{route.works.length}</div>

                                                            <div style={{ color: '#64748b', fontWeight: '500' }}>Ümumi qət etməli olduğu məsafə:</div>
                                                            <div style={{ fontWeight: '600', color: '#0f172a', textAlign: 'right' }}>{route.summary.distance} km</div>

                                                            <div style={{ color: '#64748b', fontWeight: '500' }}>Ümumi yola sərf etməli olduğu müddət:</div>
                                                            <div style={{ fontWeight: '600', color: '#0f172a', textAlign: 'right' }}>{route.summary.duration}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Popup>
                                        </Polyline>
                                    ))}

                                    {activeWorks.map((work, idx) => {
                                        return (
                                            <WorkMarker
                                                key={`work-${idx}`}
                                                position={work.coords}
                                                icon={createWorkIcon(idx + 1)}
                                                isAutoOpen={selectedHistoryPoint?.type === 'work' && selectedHistoryPoint?.id === work.id}
                                            >
                                                <Popup offset={[0, -6]} className="custom-popup">
                                                    <div style={{ minWidth: '300px', padding: '0' }}>
                                                        {/* Header */}
                                                        <div style={{
                                                            fontSize: '17px',
                                                            fontWeight: '700',
                                                            padding: '14px 18px',
                                                            color: '#0f172a',
                                                            borderBottom: '2px solid #e2e8f0'
                                                        }}>
                                                            {work.id}
                                                        </div>

                                                        {/* Content - Horizontal Layout */}
                                                        <div style={{ padding: '16px 18px', fontSize: '14px' }}>
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                                {/* Property Type */}
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <span style={{ color: '#64748b', fontWeight: '500' }}>Əmlak növü:</span>
                                                                    <span style={{ fontWeight: '600', color: '#0f172a' }}>{work.propertyType}</span>
                                                                </div>

                                                                {/* Duration */}
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <span style={{ color: '#64748b', fontWeight: '500' }}>İcra etmə müddəti:</span>
                                                                    <span style={{ fontWeight: '600', color: '#0f172a' }}>{work.duration}</span>
                                                                </div>

                                                                {/* Coordinates */}
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <span style={{ color: '#64748b', fontWeight: '500' }}>Koordinatlar:</span>
                                                                    <span style={{ fontWeight: '600', color: '#0f172a', fontSize: '13px' }}>
                                                                        {work.coords[0].toFixed(4)}, {work.coords[1].toFixed(4)}
                                                                    </span>
                                                                </div>

                                                                {/* Next Task Info */}
                                                                {(() => {
                                                                    const nextWork = activeWorks[idx + 1];

                                                                    let distResultText = '--';
                                                                    let durationResultText = '--';

                                                                    if (nextWork) {
                                                                        // Calculate distance
                                                                        const toRad = (x) => (x * Math.PI) / 180;
                                                                        const R = 6371;
                                                                        const distResult = (() => {
                                                                            const dLat = toRad(nextWork.coords[0] - work.coords[0]);
                                                                            const dLon = toRad(nextWork.coords[1] - work.coords[1]);
                                                                            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                                                                                Math.cos(toRad(work.coords[0])) * Math.cos(toRad(nextWork.coords[0])) *
                                                                                Math.sin(dLon / 2) * Math.sin(dLon / 2);
                                                                            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                                                                            return R * c;
                                                                        })();

                                                                        const durationResult = Math.round((distResult / 40) * 60);

                                                                        distResultText = `${distResult.toFixed(0)} km`;
                                                                        durationResultText = `${durationResult} dəq`;
                                                                    }

                                                                    return (
                                                                        <>
                                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                                <span style={{ color: '#64748b', fontWeight: '500' }}>Növbəti tapşırığa olan məsafə:</span>
                                                                                <span style={{ fontWeight: '600', color: '#0f172a' }}>{distResultText}</span>
                                                                            </div>
                                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                                <span style={{ color: '#64748b', fontWeight: '500' }}>Növbəti tapşırığa olan müddət:</span>
                                                                                <span style={{ fontWeight: '600', color: '#0f172a' }}>{durationResultText}</span>
                                                                            </div>
                                                                        </>
                                                                    );
                                                                })()}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Popup>
                                            </WorkMarker>
                                        )
                                    })}
                                </>
                            )}
                        </React.Fragment>
                    );
                })}

            </MapContainer>

            {/* Custom Controls Overlay */}



            {/* Fullscreen Button - Top Right (under Zoom) */}
            <button
                onClick={toggleFullscreen}
                style={{
                    position: 'absolute',
                    top: '90px',
                    right: (isInfoPanelOpen && !isFullscreen) ? '420px' : '10px', // Shift left when info panel is open
                    zIndex: 2500, // Above Engineer Info panel
                    backgroundColor: 'white',
                    border: '2px solid rgba(0,0,0,0.2)',
                    borderRadius: '4px',
                    width: '34px',
                    height: '34px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#475569'
                }}
                title="Full Screen"
            >
                {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>

            {/* Map Style Switcher - Bottom Right */}
            <div
                onClick={() => setMapType(mapType === 'street' ? 'satellite' : 'street')}
                style={{
                    position: 'absolute',
                    bottom: '24px',
                    right: (isInfoPanelOpen && !isFullscreen) ? '420px' : '24px', // Shift left when info panel is open
                    width: '80px',
                    height: '80px',
                    borderRadius: '8px',
                    border: '2px solid white',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                    cursor: 'pointer',
                    zIndex: 2500, // Above Engineer Info panel
                    overflow: 'hidden',
                    backgroundColor: '#fff'
                }}
                title="Dəyişdir"
            >
                {/* Show the OPPOSITE map type as preview */}
                {mapType === 'street' ? (
                    // Show Satellite Preview
                    <div style={{ width: '100%', height: '100%', background: 'url(https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/10/390/615) center/cover no-repeat' }}>
                        <span style={{ position: 'absolute', bottom: '4px', left: '4px', color: 'white', fontSize: '10px', fontWeight: 'bold', textShadow: '0 1px 2px black' }}>Satellit</span>
                    </div>
                ) : (
                    // Show Street Preview
                    <div style={{ width: '100%', height: '100%', background: 'url(https://a.tile.openstreetmap.org/12/2645/1585.png) center/cover no-repeat' }}>
                        <span style={{ position: 'absolute', bottom: '4px', left: '4px', color: 'black', fontSize: '10px', fontWeight: 'bold', textShadow: '0 0 2px white' }}>Xəritə</span>
                    </div>
                )}
            </div>




            {/* Legend Overlay - Bottom Left */}
            <div style={{
                position: 'absolute',
                bottom: '24px',
                left: (isSidebarOpen && !isFullscreen) ? '380px' : '24px', // Move based on sidebar state
                backgroundColor: 'white',
                padding: '12px',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                zIndex: 2000,
                maxHeight: '400px',
                width: '220px',
                overflowY: 'auto'
            }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 'bold' }}>Mühəndislər</h4>
                {searchedEngineerIds.length === 0 ? (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '32px 16px',
                        textAlign: 'center'
                    }}>
                        <div style={{
                            fontSize: '48px',
                            marginBottom: '12px',
                            opacity: 0.3
                        }}>📋</div>
                        <div style={{
                            fontSize: '16px',
                            fontWeight: 'bold',
                            color: '#3b82f6',
                            marginBottom: '4px'
                        }}>Məlumat yoxdur!</div>
                        <div style={{
                            fontSize: '12px',
                            color: '#64748b'
                        }}>Mühəndis seçib axtarın</div>
                    </div>
                ) : (
                    engineers.filter(eng => searchedEngineerIds.includes(eng.id)).map(eng => {
                        let statusColor = '#ef4444'; // red for Oflayn
                        let statusBg = '#fee2e2';
                        let statusText = 'Oflayn';

                        if (eng.status === 'Onlayn') {
                            statusColor = '#22c55e'; // green for Onlayn
                            statusBg = '#dcfce7';
                            statusText = 'Onlayn';
                        }

                        return (
                            <div
                                key={eng.id}
                                onClick={() => onEngineerSelect(eng.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginBottom: '8px',
                                    cursor: 'pointer',
                                    padding: '4px',
                                    borderRadius: '6px',
                                    backgroundColor: selectedEngineerId === eng.id ? '#f8fafc' : 'transparent',
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: eng.color }}></div>
                                    <span style={{ fontSize: '13px', fontWeight: '500' }}>{eng.name}</span>
                                </div>

                                <span style={{
                                    fontSize: '10px',
                                    fontWeight: '600',
                                    padding: '2px 6px',
                                    borderRadius: '10px',
                                    color: statusColor,
                                    backgroundColor: statusBg,
                                    textTransform: 'capitalize'
                                }}>
                                    {statusText}
                                </span>
                            </div>
                        );
                    })
                )}
            </div>
        </div >
    );
};

export default MapView;
