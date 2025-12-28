import React, { useState, useRef, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import MapView from '../components/MapView';
import EngineerInfo from '../components/EngineerInfo';
import { mockEngineers } from '../data/mockData';
import { getDayDifference } from '../utils/dateUtils';

const EngineerTracking = () => {
    const [selectedEngineerId, setSelectedEngineerId] = useState(null);
    const [selectedHistoryPoint, setSelectedHistoryPoint] = useState(null);
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [selectedTerritorialAdmin, setSelectedTerritorialAdmin] = useState('');
    const [movementIntensity, setMovementIntensity] = useState(10);
    const [appliedMovementIntensity, setAppliedMovementIntensity] = useState(10);

    // Engineers selected in the filter (not yet searched)
    const [visibleEngineerIds, setVisibleEngineerIds] = useState([]);

    // Engineers that have been searched and should appear in legend/map
    const [searchedEngineerIds, setSearchedEngineerIds] = useState([]);

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);
    const [moveTrigger, setMoveTrigger] = useState(0); // Counter to trigger map movements
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Listen for fullscreen change events
    useEffect(() => {
        const handleChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleChange);
        return () => document.removeEventListener('fullscreenchange', handleChange);
    }, []);

    const filteredEngineers = mockEngineers.filter(e => searchedEngineerIds.includes(e.id));

    const handleShowError = (msg) => {
        setErrorMsg(msg);
        // Clear existing timeout if any
        setTimeout(() => {
            setErrorMsg(null);
        }, 5000);
    };

    const handleSearch = () => {
        if (!dateRange.start || !dateRange.end) {
            handleShowError('Lütfən başlanğıc və son tarixləri qeyd edin.');
            return;
        }

        const minDate = new Date('2025-12-29T00:00');
        if (new Date(dateRange.start) < minDate || new Date(dateRange.end) < minDate) {
            handleShowError('29.12.2025 tarixindən əvvəlki tarixlər seçilə bilməz.');
            return;
        }

        const dayCount = getDayDifference(dateRange);

        if (dayCount > 1 && visibleEngineerIds.length > 1) {
            handleShowError('Çoxgünlük axtarış zamanı yalnız bir mühəndis seçə bilərsiniz.');
            return;
        }

        if (visibleEngineerIds.length === 0) {
            handleShowError('Ən azı bir mühəndis seçilməlidir.');
            return;
        }

        setSearchedEngineerIds(visibleEngineerIds);
        setAppliedMovementIntensity(movementIntensity);
    };


    const handleClear = () => {
        setDateRange({ start: '', end: '' });
        setSelectedTerritorialAdmin('');
        setVisibleEngineerIds([]);
        setSearchedEngineerIds([]);
        setSelectedEngineerId(null);
        setSelectedHistoryPoint(null);
        setMovementIntensity(10);
    };

    const handleEngineerSelect = (id) => {
        setSelectedEngineerId(id);
        setSelectedHistoryPoint(null); // Reset history point when changing engineer
        setMoveTrigger(prev => prev + 1); // Trigger map movement to engineer
    };

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
            <div className="map-container" style={{ width: '100%', height: '100%', position: 'relative' }}>
                {errorMsg && (
                    <div style={{
                        position: 'absolute',
                        top: '20px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 2000,
                        backgroundColor: '#ef4444',
                        color: 'white',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                        fontWeight: '600',
                        fontSize: '14px',
                        textAlign: 'center',
                        minWidth: '300px',
                        pointerEvents: 'none'
                    }}>
                        {errorMsg}
                    </div>
                )}
                <Sidebar
                    isOpen={isSidebarOpen}
                    onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
                    onDateChange={setDateRange}
                    dateRange={dateRange}
                    visibleEngineerIds={visibleEngineerIds}
                    onEngineersChange={setVisibleEngineerIds}
                    onClear={handleClear}
                    selectedTerritorialAdmin={selectedTerritorialAdmin}
                    onTerritorialAdminChange={setSelectedTerritorialAdmin}
                    onSearch={handleSearch}
                    movementIntensity={movementIntensity}
                    onMovementIntensityChange={setMovementIntensity}
                    onError={handleShowError}
                />
                <MapView
                    isSidebarOpen={isSidebarOpen}
                    isInfoPanelOpen={!!selectedEngineerId}
                    engineers={filteredEngineers}
                    selectedEngineerId={selectedEngineerId}
                    onEngineerSelect={handleEngineerSelect}
                    selectedHistoryPoint={selectedHistoryPoint}
                    onClearHistoryPoint={() => setSelectedHistoryPoint(null)}
                    moveTrigger={moveTrigger}
                    isFullscreen={isFullscreen}
                    onFullscreenChange={setIsFullscreen}
                    searchedEngineerIds={searchedEngineerIds}
                    movementIntensity={appliedMovementIntensity}
                    dateRange={dateRange} // Pass dateRange to MapView
                />
            </div>

            {/* Engineer Info Panel - Absolutely positioned overlay */}
            {selectedEngineerId && (
                <aside className="info-panel" style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: '400px',
                    height: '100%',
                    borderLeft: '1px solid #e2e8f0',
                    backgroundColor: 'white',
                    zIndex: 1600,
                    boxShadow: '-4px 0 12px rgba(0,0,0,0.1)'
                }}>
                    <EngineerInfo
                        engineerId={selectedEngineerId}
                        onClose={() => setSelectedEngineerId(null)}
                        onHistoryPointSelect={(point) => {
                            setSelectedHistoryPoint(point);
                            setMoveTrigger(prev => prev + 1); // Trigger map movement to point
                        }}
                        dateRange={dateRange} // Pass dateRange to EngineerInfo
                    />
                </aside>
            )}
        </div>
    );
};

export default EngineerTracking;
