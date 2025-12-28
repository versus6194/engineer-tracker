import React from 'react';
import { Clock, MapPin, Route, X, Activity, ClipboardCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { mockEngineers } from '../data/mockData';
import { isDateInRange } from '../utils/dateUtils';

const EngineerInfo = ({ engineerId, onClose, onHistoryPointSelect, dateRange }) => {
    const engineer = mockEngineers.find(e => e.id === engineerId);

    if (!engineer) return null;

    // Helper to format mock times based on index
    const getMockTime = (index, total) => {
        const startHour = 8;
        const intervalMinutes = 45;
        const totalMinutes = startHour * 60 + (index * intervalMinutes);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        return `16.12.2025 ${timeStr}`;
    };

    // Translate status
    const getStatusText = (status) => {
        switch (status) {
            case 'Onlayn': return 'Onlayn';
            case 'Oflayn': return 'Oflayn';
            default: return status;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Onlayn': return { bg: '#dcfce7', text: '#22c55e' }; // green
            case 'Oflayn': return { bg: '#fee2e2', text: '#ef4444' }; // red
            default: return { bg: '#f1f5f9', text: '#475569' };
        }
    };

    const statusStyle = getStatusColor(engineer.status);
    const [isWorksOpen, setIsWorksOpen] = React.useState(true);
    const [isHistoryOpen, setIsHistoryOpen] = React.useState(true);

    const hasDateRange = dateRange && dateRange.start && dateRange.end;
    const dailyDataEntries = (hasDateRange && engineer.dailyData)
        ? Object.entries(engineer.dailyData).filter(([date]) => isDateInRange(date, dateRange))
        : null;

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            backgroundColor: '#f0f2f5', // Light gray background
            overflow: 'hidden',
            minHeight: 0 // Crucial for nested flex scrolling
        }}>
            {/* Header / Top Profile Section */}
            <div style={{ padding: '24px 24px 16px 24px', backgroundColor: '#f0f2f5' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <div style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '50%',
                            backgroundColor: '#3b82f6', // Bright blue like image
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '24px',
                            fontWeight: '600',
                            flexShrink: 0
                        }}>
                            {engineer.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                            <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 4px 0', color: '#1e293b' }}>
                                {engineer.name}
                            </h2>
                            <span style={{
                                display: 'inline-block',
                                padding: '4px 12px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: '500',
                                backgroundColor: statusStyle.bg,
                                color: statusStyle.text,
                            }}>
                                {getStatusText(engineer.status)}
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#64748b',
                            padding: '4px'
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Scrollable Content */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                minHeight: 0, // Enable shrinking for scroll
                padding: '0 24px 24px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
            }}>

                {/* Stats Card */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {/* Distance */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b' }}>
                                <Route size={18} />
                                <span style={{ fontSize: '14px' }}>Qət edilən məsafə</span>
                            </div>
                            <span style={{ fontWeight: '600', fontSize: '16px', color: '#0f172a' }}>
                                {engineer.distance} km
                            </span>
                        </div>

                        {/* Last Update */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b' }}>
                                <Clock size={18} />
                                <span style={{ fontSize: '14px' }}>Son yenilənmə</span>
                            </div>
                            <span style={{ fontWeight: '600', fontSize: '16px', color: '#0f172a' }}>
                                2 dəq əvvəl
                            </span>
                        </div>

                        {/* Location */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b' }}>
                                <MapPin size={18} />
                                <span style={{ fontSize: '14px' }}>Cari yeri</span>
                            </div>
                            <span style={{ fontWeight: '600', fontSize: '14px', color: '#0f172a' }}>
                                {engineer.currentLocation[0].toFixed(4)}, {engineer.currentLocation[1].toFixed(4)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Optimal Route Card - Multi-day or Single-day */}
                {(dailyDataEntries || (engineer.executedWorks && engineer.executedWorks.length > 1)) && (() => {
                    const calculateDistance = (coord1, coord2) => {
                        const toRad = (x) => (x * Math.PI) / 180;
                        const R = 6371;
                        const dLat = toRad(coord2[0] - coord1[0]);
                        const dLon = toRad(coord2[1] - coord1[1]);
                        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                            Math.cos(toRad(coord1[0])) * Math.cos(toRad(coord2[0])) *
                            Math.sin(dLon / 2) * Math.sin(dLon / 2);
                        return R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 2;
                    };

                    let totalDistance = 0;
                    let totalMinutes = 0;

                    if (dailyDataEntries) {
                        dailyDataEntries.forEach(([date, data]) => {
                            for (let i = 0; i < data.executedWorks.length - 1; i++) {
                                const dist = calculateDistance(data.executedWorks[i].coords, data.executedWorks[i + 1].coords);
                                totalDistance += dist;
                                totalMinutes += Math.round((dist / 40) * 60);
                            }
                        });
                    } else {
                        for (let i = 0; i < engineer.executedWorks.length - 1; i++) {
                            const dist = calculateDistance(engineer.executedWorks[i].coords, engineer.executedWorks[i + 1].coords);
                            totalDistance += dist;
                            totalMinutes += Math.round((dist / 40) * 60);
                        }
                    }

                    const finalHours = Math.floor(totalMinutes / 60);
                    const finalMinutes = totalMinutes % 60;

                    return (
                        <div style={{
                            backgroundColor: 'white',
                            borderRadius: '12px',
                            padding: '20px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                            marginTop: '12px',
                            borderTop: '1px solid #e2e8f0'
                        }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', rowGap: '16px', columnGap: '24px' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#64748b' }}>
                                    <Route size={18} style={{ transform: 'rotate(90deg)', marginTop: '2px', flexShrink: 0 }} />
                                    <span style={{ fontSize: '15px', lineHeight: '1.4' }}>Qət etməli olduğu məsafə:</span>
                                </div>
                                <span style={{ fontWeight: '600', color: '#0f172a', fontSize: '16px', textAlign: 'right' }}>{totalDistance.toFixed(1)} km</span>

                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#64748b' }}>
                                    <Clock size={18} style={{ marginTop: '2px', flexShrink: 0 }} />
                                    <span style={{ fontSize: '15px', lineHeight: '1.4' }}>Yola sərf etməli olduğu müddət:</span>
                                </div>
                                <span style={{ fontWeight: '600', color: '#0f172a', fontSize: '16px', textAlign: 'right' }}>
                                    {finalHours > 0 ? `${finalHours} saat ` : ''}{finalMinutes} dəqiqə
                                </span>
                            </div>
                        </div>
                    );
                })()}

                {/* Executed Works Card */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                    <div
                        onClick={() => setIsWorksOpen(!isWorksOpen)}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: isWorksOpen ? '16px' : '0',
                            cursor: 'pointer',
                            userSelect: 'none'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b' }}>
                            <ClipboardCheck size={18} />
                            <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#0f172a' }}>İcra olunmuş işlər</span>
                        </div>
                        {isWorksOpen ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
                    </div>

                    {isWorksOpen && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {dailyDataEntries ? (
                                dailyDataEntries.map(([date, data]) => (
                                    <div key={date} style={{ marginBottom: '8px' }}>
                                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>{date}</div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            {data.executedWorks.map((work, idx) => (
                                                <div
                                                    key={idx}
                                                    onClick={() => onHistoryPointSelect && onHistoryPointSelect({ coords: work.coords, type: 'work', id: work.id, propertyType: work.propertyType, duration: work.duration })}
                                                    style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', cursor: 'pointer' }}
                                                >
                                                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#334155' }}>{work.id} - {work.propertyType}</div>
                                                    <div style={{ fontSize: '11px', color: '#64748b' }}>{work.coords[0].toFixed(4)}, {work.coords[1].toFixed(4)}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            ) : (!engineer.executedWorks || engineer.executedWorks.length === 0) ? (
                                <div style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontSize: '13px', fontStyle: 'italic', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                                    İcra olunmuş iş yoxdur
                                </div>
                            ) : (
                                engineer.executedWorks.map((work, index) => (
                                    <div
                                        key={index}
                                        onClick={() => onHistoryPointSelect && onHistoryPointSelect({ coords: work.coords, type: 'work', id: work.id, propertyType: work.propertyType, duration: work.duration })}
                                        style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', cursor: 'pointer' }}
                                    >
                                        <div style={{ fontSize: '13px', fontWeight: '600', color: '#334155' }}>{work.id} - {work.propertyType}</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>{work.coords[0].toFixed(4)}, {work.coords[1].toFixed(4)}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>



                {/* History Card */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    flex: isHistoryOpen ? 1 : 0,
                    transition: 'flex 0.3s'
                }}>
                    <div
                        onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: isHistoryOpen ? '20px' : '0',
                            cursor: 'pointer',
                            userSelect: 'none'
                        }}
                    >
                        <h3 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, color: '#0f172a' }}>
                            Hərəkət tarixçəsi
                        </h3>
                        {isHistoryOpen ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
                    </div>

                    {isHistoryOpen && (
                        <div style={{ position: 'relative', paddingLeft: '8px' }}>
                            <div style={{ position: 'absolute', left: '15px', top: '10px', bottom: '30px', width: '2px', backgroundColor: '#e2e8f0', zIndex: 0 }}></div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {dailyDataEntries ? (
                                    dailyDataEntries.map(([date, data]) => (
                                        <div key={date}>
                                            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '12px', position: 'relative', zIndex: 1, backgroundColor: 'white', padding: '2px 0' }}>{date}</div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                {data.history.slice(0, 10).map((point, idx) => (
                                                    <div key={idx} onClick={() => onHistoryPointSelect && onHistoryPointSelect({ coords: point, time: `${date} 09:00` })} style={{ display: 'flex', gap: '16px', position: 'relative', zIndex: 1, cursor: 'pointer' }}>
                                                        <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: 'white', border: '3px solid #3b82f6', flexShrink: 0 }}></div>
                                                        <div>
                                                            <div style={{ fontWeight: '600', fontSize: '14px' }}>09:{(idx * 15).toString().padStart(2, '0')}</div>
                                                            <div style={{ fontSize: '12px', color: '#64748b' }}>{point[0].toFixed(4)}, {point[1].toFixed(4)}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    engineer.history.slice(0, 20).map((point, index) => {
                                        const fullTime = getMockTime(index, engineer.history.length);
                                        return (
                                            <div key={index} onClick={() => onHistoryPointSelect && onHistoryPointSelect({ coords: point, time: fullTime })} style={{ display: 'flex', gap: '16px', position: 'relative', zIndex: 1, cursor: 'pointer' }}>
                                                <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: 'white', border: '3px solid #3b82f6', flexShrink: 0 }}></div>
                                                <div>
                                                    <div style={{ fontWeight: '600', fontSize: '15px', color: '#0f172a', marginBottom: '4px' }}>{fullTime}</div>
                                                    <div style={{ fontSize: '13px', color: '#64748b' }}>{point[0].toFixed(4)}, {point[1].toFixed(4)}</div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    )}
                </div>

            </div>

            {/* Footer */}
            <div style={{
                padding: '16px 24px',
                borderTop: '1px solid #e2e8f0',
                textAlign: 'center',
                color: '#94a3b8',
                fontSize: '13px'
            }}>
                Son sinxronizasiya: 21:45:31
            </div>
        </div >
    );
};

export default EngineerInfo;
