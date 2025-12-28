// Baku Center: 40.4093, 49.8671
const BAKU_CENTER = [40.4093, 49.8671];

const generatePath = (start, points = 10) => {
    const path = [start];
    let [lat, lng] = start;
    for (let i = 0; i < points; i++) {
        lat += (Math.random() - 0.5) * 0.01;
        lng += (Math.random() - 0.5) * 0.01;
        path.push([lat, lng]);
    }
    return path;
};

const COLORS = [
    '#ef4444', // red
    '#f97316', // orange
    '#f59e0b', // amber
    '#84cc16', // lime
    '#22c55e', // green
    '#06b6d4', // cyan
    '#3b82f6', // blue
    '#6366f1', // indigo
    '#a855f7', // purple
    '#ec4899', // pink
];

export const mockEngineers = Array.from({ length: 8 }, (_, i) => {
    let startPos = [
        BAKU_CENTER[0] + (Math.random() - 0.5) * 0.1,
        BAKU_CENTER[1] + (Math.random() - 0.5) * 0.1,
    ];

    // Corrections for specific engineers to ensure land placement
    // Mühəndis 2 (Index 1) - Badamdar area
    if (i === 1) startPos = [40.3650, 49.8050];
    // Mühəndis 6 (Index 5) - Yasamal area
    if (i === 5) startPos = [40.3850, 49.8000];
    // Mühəndis 8 (Index 7) - Nasimi/Ganjlik area
    if (i === 7) startPos = [40.3950, 49.8550];

    // Ensure others are not in the sea (approx limits)
    // Max Lat: 40.48 (North), Min Lat: 40.36 (South)
    // Max Lng: 49.95 (East - careful), Min Lng: 49.75 (West)
    // If random gen puts them too far East/South, clamp or shift
    if (![1, 5, 7].includes(i)) {
        // Simple heuristic to pull away from deep sea (South-East)
        if (startPos[0] < 40.37 && startPos[1] > 49.85) {
            startPos[0] += 0.03; // move north
            startPos[1] -= 0.03; // move west
        }
    }

    const history = generatePath(startPos, 150);
    const currentPos = history[history.length - 1];

    // Territorial administrations for mock data
    const territorialAdmins = [
        '1 saylı Bakı Ərazi İdarəsi',
        '2 saylı Sumqayıt Ərazi İdarəsi',
        '3 saylı Gəncə Ərazi İdarəsi',
        '4 saylı Abşeron Ərazi İdarəsi',
        '5 saylı Xaçmaz Ərazi İdarəsi',
        '6 saylı Beyləqan Ərazi İdarəsi',
        '7 saylı Bərdə Ərazi İdarəsi',
        '8 saylı Cəlilabad Ərazi İdarəsi',
        '9 saylı Qəbələ Ərazi İdarəsi',
        '10 saylı Lənkəran Ərazi İdarəsi',
        '11 saylı Şəmkir Ərazi İdarəsi',
        '12 saylı Şəki Ərazi İdarəsi',
        '13 saylı Şirvan Ərazi İdarəsi',
        '14 saylı Şamaxı Ərazi İdarəsi',
        '15 saylı Tovuz Ərazi İdarəsi',
        '16 saylı Ucar Ərazi İdarəsi',
        '17 saylı Yevlax Ərazi İdarəsi',
        '18 saylı Zaqatala Ərazi İdarəsi',
        '19 saylı Qarabağ Ərazi İdarəsi'
    ];

    return {
        id: `eng-${i + 1}`,
        name: `Mühəndis ${i + 1}`,
        status: Math.random() > 0.5 ? 'Onlayn' : 'Oflayn',
        currentLocation: currentPos,
        history: history,
        color: COLORS[i % COLORS.length],
        distance: (Math.random() * 50 + 10).toFixed(1), // km
        lastUpdate: 'Just now',
        phone: '+994 50 123 45 67',
        territorialAdmin: territorialAdmins[i % territorialAdmins.length],
        dailyData: {
            '29.12.2025': {
                history: generatePath(startPos, 80),
                executedWorks: Array.from({ length: 8 }, (_, idx) => {
                    const refPoint = history[Math.floor(Math.random() * 40)];
                    return {
                        id: `1025${Math.floor(100000 + Math.random() * 900000)}`,
                        coords: [refPoint[0] + (Math.random() - 0.5) * 0.002, refPoint[1] + (Math.random() - 0.5) * 0.002],
                        propertyType: 'Fərdi yaşayış evi',
                        duration: '1 saat 15 dəq'
                    };
                })
            },
            '30.12.2025': {
                history: generatePath([startPos[0] + 0.02, startPos[1] + 0.02], 80),
                executedWorks: Array.from({ length: 8 }, (_, idx) => {
                    const refPoint = history[Math.floor(Math.random() * 40 + 40)];
                    return {
                        id: `1025${Math.floor(100000 + Math.random() * 900000)}`,
                        coords: [refPoint[0] + (Math.random() - 0.5) * 0.002, refPoint[1] + (Math.random() - 0.5) * 0.002],
                        propertyType: 'Torpaq sahəsi',
                        duration: '2 saat 10 dəq'
                    };
                })
            },
            '31.12.2025': {
                history: generatePath([startPos[0] + 0.04, startPos[1] + 0.04], 80),
                executedWorks: Array.from({ length: 8 }, (_, idx) => {
                    const refPoint = history[Math.floor(Math.random() * 40 + 80)];
                    return {
                        id: `1025${Math.floor(100000 + Math.random() * 900000)}`,
                        coords: [refPoint[0] + (Math.random() - 0.5) * 0.002, refPoint[1] + (Math.random() - 0.5) * 0.002],
                        propertyType: 'Bağ evi',
                        duration: '1 saat 45 dəq'
                    };
                })
            }
        },
        executedWorks: (i === 0) ? [] : Array.from({ length: 8 }, (_, idx) => {
            // Pick a random reference point from history
            const refPoint = history[Math.floor(Math.random() * history.length)];

            let coords;
            if (idx === 0) {
                // 1 point exactly on the trajectory
                coords = [...refPoint];
            } else {
                // 2 points approx 100m away (0.001 degrees is roughly 111m)
                const offsetLat = (Math.random() - 0.5) * 0.002; // Range -0.001 to 0.001
                const offsetLng = (Math.random() - 0.5) * 0.002;
                coords = [
                    refPoint[0] + offsetLat,
                    refPoint[1] + offsetLng
                ];
            }

            const propertyTypes = ['Torpaq sahəsi', 'Bağ evləri', 'Fərdi yaşayış evləri'];
            return {
                id: `1025${Math.floor(100000 + Math.random() * 900000)}`,
                coords: coords,
                propertyType: propertyTypes[Math.floor(Math.random() * propertyTypes.length)],
                duration: `${Math.floor(Math.random() * 3) + 1} saat ${Math.floor(Math.random() * 59)} dəq ${Math.floor(Math.random() * 59)} san`
            };
        })
    };
});
