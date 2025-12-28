import React from 'react';
import {
    Users,
    BarChart2,
    ClipboardList,
    Send,
    FileText,
    Mail,
    Map,
    Search,
    Bell,
    LogOut,
    User
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
    const menuItems = [
        { iconPath: '/icons/menu-1.png', label: 'Mühəndislər' },
        { iconPath: '/icons/menu-2.png', label: 'İş statusu hesabatları' },
        { iconPath: '/icons/menu-3.png', label: 'Müraciətlərin siyahısı' },
        { iconPath: '/icons/menu-5.png', label: 'Yönləndirilmiş ərizələr' },
        { iconPath: '/icons/menu-4.png', label: 'Hesabat modulu' },
        { icon: Mail, label: 'Mesajlar' },
        { iconPath: '/icons/menu-active.png', label: 'Mühəndislərin izlənməsi', active: true },
    ];

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', backgroundColor: '#f8fafc' }}>
            {/* Sidebar */}
            <aside style={{
                width: '280px',
                backgroundColor: 'white',
                borderRight: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                zIndex: 50
            }}>
                {/* Logo Area */}
                <div style={{ padding: '24px', borderBottom: '1px solid transparent' }}>
                    <img src="/logo.png" alt="Logo" style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />
                </div>

                {/* Menu */}
                <nav style={{ flex: 1, padding: '24px 12px', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {menuItems.map((item, idx) => (
                            <div
                                key={idx}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '12px 16px',
                                    borderRadius: '8px',
                                    cursor: item.active ? 'default' : 'pointer',
                                    backgroundColor: item.active ? '#fbf8f3' : 'transparent', // Light beige/gold bg
                                    color: item.active ? '#b4923e' : '#64748b', // Gold text vs Slate
                                    fontWeight: item.active ? '600' : '500',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {item.iconPath ? (
                                    <img src={item.iconPath} alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                                ) : (
                                    <item.icon size={20} />
                                )}
                                <span style={{ fontSize: '14px' }}>{item.label}</span>
                            </div>
                        ))}
                    </div>
                </nav>

                {/* Sidebar Footer */}
                <div style={{ padding: '24px', borderTop: '1px solid #e2e8f0' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        color: '#64748b'
                    }}>
                        <LogOut size={20} />
                        <span style={{ fontSize: '14px', fontWeight: '500' }}>Çıxış</span>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
                {/* Header */}
                <header style={{
                    height: '72px',
                    backgroundColor: 'white',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 32px'
                }}>
                    <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                        Rəqəmsal Mərzçəkmə və İnventarlaşdırma informasiya sistemi
                    </h1>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        <div style={{ position: 'relative' }}>
                            <Bell size={20} color="#64748b" style={{ cursor: 'pointer' }} />
                            <span style={{ position: 'absolute', top: '-1px', right: '-1px', width: '8px', height: '8px', backgroundColor: '#ef4444', borderRadius: '50%' }}></span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <User size={18} color="#64748b" />
                            </div>
                        </div>
                        <button style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            backgroundColor: '#fbf8f3',
                            color: '#b4923e',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer'
                        }}>
                            <Search size={16} />
                            Ərizə axtar
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                    <div style={{ width: '100%', height: '100%', padding: '24px' }}>
                        <div style={{ width: '100%', height: '100%', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            {/* Inner Header for the Module */}
                            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
                                <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0, color: '#0f172a' }}>Mühəndislərin izlənməsi</h2>
                            </div>

                            {/* The Map App Container */}
                            <div style={{ flex: 1, position: 'relative' }}>
                                {children}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
