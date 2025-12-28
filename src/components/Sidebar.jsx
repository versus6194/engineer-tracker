import React, { useState } from 'react';
import { Calendar, Users, Search, ChevronDown, ChevronUp, Check, X } from 'lucide-react';
import { mockEngineers } from '../data/mockData';

const Multiselect = ({ options, selectedValues, onChange }) => {
    const [isOpen, setIsOpen] = useState(true); // Default open as per image? Or collapsed. Let's start expanded or toggleable. User image shows it expanded.
    const [searchTerm, setSearchTerm] = useState('');

    const filteredOptions = options.filter(opt =>
        opt.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleToggle = (id) => {
        if (selectedValues.includes(id)) {
            onChange(selectedValues.filter(v => v !== id));
        } else {
            onChange([...selectedValues, id]);
        }
    };

    const handleSelectAll = () => {
        onChange(options.map(o => o.id));
    };

    const handleClearAll = () => {
        onChange([]);
    };

    return (
        <div style={{ border: '1px solid var(--color-border)', borderRadius: '6px', backgroundColor: 'white' }}>
            {/* Header / Trigger */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    padding: '10px',
                    backgroundColor: '#f8fafc',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: isOpen ? '1px solid var(--color-border)' : 'none',
                    borderRadius: isOpen ? '6px 6px 0 0' : '6px'
                }}
            >
                <span className="text-sm font-bold">
                    {selectedValues.length > 0
                        ? `${selectedValues.length} seçilib`
                        : 'Mühəndisləri seçin'}
                </span>
                {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>

            {isOpen && (
                <div style={{ padding: '10px' }}>
                    {/* Search */}
                    <div style={{ position: 'relative', marginBottom: '10px' }}>
                        <Search size={14} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Mühəndis axtar..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '6px 6px 6px 28px',
                                border: '1px solid var(--color-border)',
                                borderRadius: '4px',
                                fontSize: '12px'
                            }}
                        />
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '10px', fontSize: '12px' }}>
                        <button onClick={handleSelectAll} style={{ background: 'none', border: 'none', color: 'var(--color-secondary)', cursor: 'pointer', fontWeight: '600' }}>Hamsını seç</button>
                        <button onClick={handleClearAll} style={{ background: 'none', border: 'none', color: 'var(--color-text-main)', cursor: 'pointer' }}>Hamsını sil</button>
                    </div>

                    {/* List */}
                    <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {filteredOptions.map(opt => (
                            <div
                                key={opt.id}
                                onClick={() => handleToggle(opt.id)}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}
                            >
                                <div style={{
                                    width: '16px',
                                    height: '16px',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: '4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: selectedValues.includes(opt.id) ? 'var(--color-secondary)' : 'white',
                                    color: 'white'
                                }}>
                                    {selectedValues.includes(opt.id) && <Check size={12} />}
                                </div>

                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: opt.color }}></div>

                                <span>{opt.name}</span>
                            </div>
                        ))}
                        {filteredOptions.length === 0 && (
                            <div className="text-sm text-muted" style={{ textAlign: 'center', padding: '10px' }}>Usually matches found</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const Sidebar = ({ isOpen, onToggle, onDateChange, dateRange, visibleEngineerIds = [], onEngineersChange, onClear, selectedTerritorialAdmin = '', onTerritorialAdminChange, onSearch, movementIntensity = 10, onMovementIntensityChange, onError }) => {

    const handleSearchClick = () => {
        // Validation Logic
        if (!dateRange.start || !dateRange.end) {
            onError("Lütfən başlanğıc və son tarixləri qeyd edin.");
            return;
        }

        const minDate = new Date('2025-12-29T00:00');
        const startDateObj = new Date(dateRange.start);
        const endDateObj = new Date(dateRange.end);

        if (startDateObj < minDate || endDateObj < minDate) {
            onError("29.12.2025 tarixindən əvvəlki tarixlər seçilə bilməz.");
            return;
        }

        const startDate = startDateObj.toDateString();
        const endDate = endDateObj.toDateString();

        // If start and end are DIFFERENT days (Multi-day period)
        if (startDate !== endDate) {
            // And MORE THAN 1 engineer is selected
            if (visibleEngineerIds.length > 1) {
                onError("Dövrü hesabatın əldə edilməsi üçün yalnız 1 mühəndis seçilə bilər.");
                return; // Block search
            }
        }

        onSearch();
    };

    return (
        <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            width: '340px',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1500, // High, but allows Legend on top if needed
            display: 'flex',
            flexDirection: 'column',
            maxHeight: 'calc(100% - 100px)', // Leave space at bottom for Legend/Controls
            overflow: 'hidden',
            transition: 'all 0.3s ease'
        }}>
            <div className="sidebar-header" style={{
                padding: '16px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: isOpen ? '1px solid var(--color-border)' : 'none',
                cursor: 'pointer'
            }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: 0 }}>Axtarış parametrləri</h2>
                <button
                    onClick={onToggle}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        color: 'var(--color-text-input)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    title={isOpen ? "Bağla" : "Aç"}
                >
                    {isOpen ? <X size={20} /> : <Search size={20} />}
                </button>
            </div>

            {isOpen && (
                <>
                    <div className="sidebar-content" style={{ padding: '20px', overflowY: 'auto' }}>
                        {/* Date Range Section */}
                        <div style={{ marginBottom: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div style={{ position: 'relative' }}>
                                    <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '4px' }}>Başlama tarixi və vaxtı</label>
                                    <input
                                        type="datetime-local"
                                        className="text-sm"
                                        value={dateRange.start}
                                        min="2025-12-29T00:00"
                                        max="9999-12-31T23:59"
                                        style={{
                                            padding: '8px 8px 8px 36px', // Enough space for icon
                                            border: '1px solid var(--color-border)',
                                            borderRadius: '6px',
                                            width: '100%',
                                            fontFamily: 'inherit'
                                        }}
                                        onChange={(e) => onDateChange({ ...dateRange, start: e.target.value })}
                                    />
                                    <Search size={16} style={{ position: 'absolute', left: '10px', top: '32px', color: '#94a3b8', pointerEvents: 'none' }} />
                                </div>

                                <div style={{ position: 'relative' }}>
                                    <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '4px' }}>Bitmə tarixi və vaxtı</label>
                                    <input
                                        type="datetime-local"
                                        className="text-sm"
                                        value={dateRange.end}
                                        min="2025-12-29T00:00"
                                        max="9999-12-31T23:59"
                                        style={{
                                            padding: '8px 8px 8px 36px',
                                            border: '1px solid var(--color-border)',
                                            borderRadius: '6px',
                                            width: '100%',
                                            fontFamily: 'inherit'
                                        }}
                                        onChange={(e) => onDateChange({ ...dateRange, end: e.target.value })}
                                    />
                                    <Search size={16} style={{ position: 'absolute', left: '10px', top: '32px', color: '#94a3b8', pointerEvents: 'none' }} />
                                </div>
                            </div>


                            {/* Movement Intensity Filter */}
                            <div style={{ marginTop: '16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--color-text-muted)' }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                        <polyline points="7.5 4.21 12 6.81 16.5 4.21" />
                                        <polyline points="7.5 19.79 7.5 14.6 3 12" />
                                        <polyline points="21 12 16.5 14.6 16.5 19.79" />
                                        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                        <line x1="12" y1="22.08" x2="12" y2="12" />
                                    </svg>
                                    <label className="text-sm text-muted" style={{ display: 'block' }}>Hərəkət intensivliyi</label>
                                </div>
                                <select
                                    value={movementIntensity}
                                    onChange={(e) => onMovementIntensityChange(Number(e.target.value))}
                                    style={{
                                        width: '100%',
                                        padding: '8px',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: '6px',
                                        fontSize: '13px',
                                        backgroundColor: 'white',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <option value={2}>2 dəqiqə</option>
                                    <option value={8}>8 dəqiqə</option>
                                    <option value={10}>10 dəqiqə</option>
                                    <option value={20}>20 dəqiqə</option>
                                    <option value={30}>30 dəqiqə</option>
                                    <option value={40}>40 dəqiqə</option>
                                    <option value={50}>50 dəqiqə</option>
                                    <option value={60}>1 saat</option>
                                </select>
                            </div>
                        </div>

                        {/* Territorial Administration Filter */}
                        <div style={{ marginBottom: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--color-text-muted)' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                    <circle cx="12" cy="10" r="3" />
                                </svg>
                                <h3 className="text-sm font-bold">Ərazi İdarəsi</h3>
                            </div>

                            <select
                                value={selectedTerritorialAdmin}
                                onChange={(e) => onTerritorialAdminChange(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '8px',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: '6px',
                                    fontSize: '13px',
                                    backgroundColor: 'white',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="">Hamısı</option>
                                <option value="1 saylı Bakı Ərazi İdarəsi">1 saylı Bakı Ərazi İdarəsi</option>
                                <option value="2 saylı Sumqayıt Ərazi İdarəsi">2 saylı Sumqayıt Ərazi İdarəsi</option>
                                <option value="3 saylı Gəncə Ərazi İdarəsi">3 saylı Gəncə Ərazi İdarəsi</option>
                                <option value="4 saylı Abşeron Ərazi İdarəsi">4 saylı Abşeron Ərazi İdarəsi</option>
                                <option value="5 saylı Xaçmaz Ərazi İdarəsi">5 saylı Xaçmaz Ərazi İdarəsi</option>
                                <option value="6 saylı Beyləqan Ərazi İdarəsi">6 saylı Beyləqan Ərazi İdarəsi</option>
                                <option value="7 saylı Bərdə Ərazi İdarəsi">7 saylı Bərdə Ərazi İdarəsi</option>
                                <option value="8 saylı Cəlilabad Ərazi İdarəsi">8 saylı Cəlilabad Ərazi İdarəsi</option>
                                <option value="9 saylı Qəbələ Ərazi İdarəsi">9 saylı Qəbələ Ərazi İdarəsi</option>
                                <option value="10 saylı Lənkəran Ərazi İdarəsi">10 saylı Lənkəran Ərazi İdarəsi</option>
                                <option value="11 saylı Şəmkir Ərazi İdarəsi">11 saylı Şəmkir Ərazi İdarəsi</option>
                                <option value="12 saylı Şəki Ərazi İdarəsi">12 saylı Şəki Ərazi İdarəsi</option>
                                <option value="13 saylı Şirvan Ərazi İdarəsi">13 saylı Şirvan Ərazi İdarəsi</option>
                                <option value="14 saylı Şamaxı Ərazi İdarəsi">14 saylı Şamaxı Ərazi İdarəsi</option>
                                <option value="15 saylı Tovuz Ərazi İdarəsi">15 saylı Tovuz Ərazi İdarəsi</option>
                                <option value="16 saylı Ucar Ərazi İdarəsi">16 saylı Ucar Ərazi İdarəsi</option>
                                <option value="17 saylı Yevlax Ərazi İdarəsi">17 saylı Yevlax Ərazi İdarəsi</option>
                                <option value="18 saylı Zaqatala Ərazi İdarəsi">18 saylı Zaqatala Ərazi İdarəsi</option>
                                <option value="19 saylı Qarabağ Ərazi İdarəsi">19 saylı Qarabağ Ərazi İdarəsi</option>
                            </select>
                        </div>

                        {/* Engineers Filter */}
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--color-text-muted)' }}>
                                <Users size={18} />
                                <h3 className="text-sm font-bold">Mühəndislər</h3>
                            </div>

                            <Multiselect
                                options={mockEngineers}
                                selectedValues={visibleEngineerIds}
                                onChange={onEngineersChange}
                            />

                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div style={{ padding: '24px', borderTop: '1px solid var(--color-border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <button
                            onClick={onClear}
                            style={{
                                padding: '10px',
                                backgroundColor: 'white',
                                color: 'var(--color-text-main)',
                                border: '1px solid var(--color-border)',
                                borderRadius: '6px',
                                fontWeight: '600',
                                cursor: 'pointer'
                            }}>
                            Təmizlə
                        </button>
                        <button
                            onClick={handleSearchClick}
                            style={{
                                padding: '10px',
                                backgroundColor: 'var(--color-secondary)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontWeight: '600',
                                cursor: 'pointer'
                            }}>
                            Axtar
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default Sidebar;
