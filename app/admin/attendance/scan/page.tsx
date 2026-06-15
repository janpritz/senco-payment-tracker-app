'use client';

import { useState, useEffect } from 'react';
import { useCurrentEvent } from './hooks/useCurrentEvent';
import { useAttendanceScanner } from './hooks/useAttendanceScanner';
import EventCard from './components/EventCard';
import ScannerPanel from './components/ScannerPannel';
import ScannedStudentsList from './components/ScannedStudentList';
import './styles.css';

export default function AttendanceScanner() {
    const { currentEvent, loading: loadingEvent } = useCurrentEvent();
    
    // FIX: Fallback 'null' values to 'undefined' to match the hook's optional string signature
    const eventIdParam = currentEvent?.id ? currentEvent.id.toString() : undefined;
    
    const {
        message,
        isScanning,
        error,
        startCamera,
        stopCamera,
        handleScan,
        handleError,
        scannedStudents = [],
    } = useAttendanceScanner(eventIdParam);

    // Reactive states for client-side storage to prevent SSR mismatch errors
    const [isAdmin, setIsAdmin] = useState(false);
    const [isScannerAllowed, setIsScannerAllowed] = useState(false);

    // Read initial storage configurations on component mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const adminUserStr = localStorage.getItem('admin_user');
            if (adminUserStr) {
                try {
                    const adminUser = JSON.parse(adminUserStr);
                    setIsAdmin(adminUser?.role === 'Admin');
                } catch (e) {
                    console.error("Error parsing admin_user from localStorage", e);
                }
            }
            
            setIsScannerAllowed(localStorage.getItem('allow_scan') === 'true');
        }
    }, []);

    // Toggle scanning rules statefully without a hard window reload
    const toggleScanAllow = () => {
        if (!isAdmin) return;
        const newValue = !isScannerAllowed;
        setIsScannerAllowed(newValue);
        localStorage.setItem('allow_scan', newValue.toString());
    };

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="as-page-header">
                <div className="as-page-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                        <path d="M14 14h2v2h-2zM18 14h3M18 18v3h-3z" />
                    </svg>
                </div>
                <div className="flex-1">
                    <div className="as-page-title">Attendance Scanner</div>
                    <div className="as-page-sub">Scan QR codes to mark attendance</div>
                </div>
                {isAdmin && (
                    <button
                        onClick={toggleScanAllow}
                        className={`as-btn ${isScannerAllowed ? 'as-btn-stop' : 'as-btn-start'}`}
                    >
                        {isScannerAllowed ? 'Close Scan' : 'Open Scan'}
                    </button>
                )}
            </div>

            {/* Sub-panels layout structured vertically */}
            <div className="space-y-6">
                <EventCard currentEvent={currentEvent} loading={loadingEvent} />
                <ScannerPanel
                    isScanning={isScanning}
                    message={message}
                    error={error}
                    startCamera={startCamera}
                    stopCamera={stopCamera}
                    handleScan={handleScan}
                    handleError={handleError}
                    allowScan={isScannerAllowed}
                />
            </div>

            <ScannedStudentsList scannedStudents={scannedStudents} />
        </div>
    );
}