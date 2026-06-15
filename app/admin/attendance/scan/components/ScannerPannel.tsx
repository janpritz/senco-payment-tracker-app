// components/attendance/ScannerPanel.tsx
import { Scanner, outline } from '@yudiel/react-qr-scanner';

interface ScannerPanelProps {
    isScanning: boolean;
    message: string;
    error: string | null;
    startCamera: () => void;
    stopCamera: () => void;
    handleScan: (result: any) => void;
    handleError: (error: any) => void;
    allowScan?: boolean;
}

export default function ScannerPanel({
    isScanning,
    message,
    error,
    startCamera,
    stopCamera,
    handleScan,
    handleError,
    allowScan = false,
}: ScannerPanelProps) {
    return (
        <div className="as-card">
            <div className="as-scanner-controls">
                <button onClick={startCamera} disabled={isScanning || !allowScan} className="as-btn as-btn-start">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
                    </svg>
                    Start Camera
                </button>
                <button onClick={stopCamera} disabled={!isScanning} className="as-btn as-btn-stop">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                    </svg>
                    Stop Camera
                </button>
            </div>

            {isScanning && (
                <div>
                    <span className="as-scanning-badge">
                        <span className="as-scanning-badge-dot" />
                        Camera Active
                    </span>
                </div>
            )}

            {isScanning && (
                <div className="as-viewfinder-wrap">
                    <Scanner
                        onScan={handleScan}
                        onError={handleError}
                        allowMultiple={true}
                        scanDelay={800}
                        tracker={outline}
                        constraints={{
                            facingMode: { ideal: 'environment' },
                            width: { ideal: 1280 },
                            height: { ideal: 720 },
                        }}
                        styles={{
                            container: { width: '100%', height: '300px' },
                            video: { borderRadius: '14px' },
                        }}
                    />
                </div>
            )}

            <div className={`as-status ${error ? 'as-status-error' : message ? 'as-status-success' : 'as-status-idle'}`}>
                <span className="as-status-icon">
                    {error ? '⚠️' : message ? '✅' : '💡'}
                </span>
                <span className="as-status-text">
                    {error || message || 'Start the camera and point it at a QR code to scan.'}
                </span>
            </div>
        </div>
    );
}