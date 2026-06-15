import { useState } from 'react';
import { IDetectedBarcode } from '@yudiel/react-qr-scanner';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, formatQueueToScannedStudent, type ScannedStudent } from '@/lib/db'; // Adjust this path according to your folder layout structure

export const useAttendanceScanner = (currentEventId?: string) => {
  const [message, setMessage] = useState('Click "Start Camera" to begin');
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Automatically streams items out of Dexie dynamically whenever table rows update
  const scannedStudents: ScannedStudent[] = useLiveQuery(
    async () => {
      if (!currentEventId) return [];

      const items = await db.queue_sync
        .where('event_id')
        .equals(currentEventId)
        .toArray();

      // Sort and cleanly map properties over into the UI contract interface
      return items
        .sort((a, b) => b.timestamp - a.timestamp)
        .map(formatQueueToScannedStudent);
    },
    [currentEventId]
  ) || [];

  const handleScan = async (detectedCodes: IDetectedBarcode[]) => {
    if (!detectedCodes?.length) return;

    const qrData = detectedCodes[0].rawValue;
    if (!qrData || qrData === lastScanned) return;

    setLastScanned(qrData);
    setMessage('Processing attendance...');

    try {
      const studentId = qrData;

      // Attempt to look up the student details from your local cached data pool
      const localStudent = await db.students.get(studentId);

      const studentPayload = {
        student_id: studentId,
        full_name: localStudent?.full_name || 'Unknown Student',
        college: localStudent?.college || 'Unknown College',
        event_id: currentEventId,
        timestamp: Date.now(),
      };

      // Instantly push item into the Dexie queue_sync table
      await db.queue_sync.add(studentPayload);

      // Direct Online/Offline handling instead of Service Worker Sync
      if (navigator.onLine) {
        try {
          const response = await fetch("/api/attendance/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({
              student_id: studentPayload.student_id,
              full_name: studentPayload.full_name,
              college: studentPayload.college,
              scanned_at: new Date(studentPayload.timestamp).toISOString(),
            }),
          });

          if (response.ok) {
            setMessage(`✅ Checked In: ${studentPayload.full_name}`);
          } else {
            setMessage(`⚠️ Logged locally, but server rejected live sync.`);
          }
        } catch (fetchErr) {
          console.error('Failed to hit API live:', fetchErr);
          setMessage(`💾 Network error: Saved locally for ${studentPayload.full_name}.`);
        }
      } else {
        setMessage(`💾 Offline: Saved locally for ${studentPayload.full_name}.`);
      }

    } catch (err) {
      console.error('Scan handling failure:', err);
      setMessage('❌ Processing failure encountered locally');
    }

    setTimeout(() => {
      setMessage('Ready for next student • Point camera at QR code');
      setLastScanned(null);
    }, 1800);
  };

  const startCamera = () => {
    setError(null);
    setIsScanning(true);
    setMessage('Scanning Attendance...');
  };

  const stopCamera = () => {
    setIsScanning(false);
    setMessage('Camera stopped');
  };

  const handleError = (err: any) => {
    console.error('Scanner Error:', err);
    if (err?.kind === 'overconstrained') {
      setError('Camera constraints issue.');
    } else if (err?.kind === 'permission-denied') {
      setError('Camera permission denied.');
    } else if (err?.kind === 'no-camera') {
      setError('No camera detected.');
    } else {
      setError('Camera error.');
    }
  };

  return {
    message,
    isScanning,
    error,
    startCamera,
    stopCamera,
    handleScan,
    handleError,
    scannedStudents,
  };
};