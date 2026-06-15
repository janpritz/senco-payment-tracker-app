// components/attendance/ScannedStudentsList.tsx
import { avatarColors, avatarTextColors, formatScanTime, getInitials } from './utils';

interface ScannedStudent {
    id?: string | number | undefined;
    name: string;
    scannedAt: number;
    avatarUrl?: string;
}

interface ScannedStudentsListProps {
    scannedStudents: ScannedStudent[];
}

export default function ScannedStudentsList({ scannedStudents }: ScannedStudentsListProps) {
    return (
        <div className="as-card">
            <div className="as-list-header">
                <div className="as-list-title">Scanned Students</div>
                <span className="as-list-count">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {scannedStudents.length} present
                </span>
            </div>

            {scannedStudents.length === 0 ? (
                <div className="as-list-empty">
                    <div className="as-list-empty-icon">🎓</div>
                    <div className="as-list-empty-text">No students scanned yet — start scanning to see them here.</div>
                </div>
            ) : (
                <div className="as-list-scroll">
                    {[...scannedStudents].reverse().map((student, i) => {
                        const colorIdx = i % avatarColors.length;
                        const num = scannedStudents.length - i;

                        return (
                            <div className="as-student-row" key={student.id}>
                                <span className="as-row-num">{num}</span>
                                {student.avatarUrl ? (
                                    <img
                                        src={student.avatarUrl}
                                        alt={student.name}
                                        className="as-avatar"
                                        style={{ objectFit: 'cover' }}
                                    />
                                ) : (
                                    <div
                                        className="as-avatar"
                                        style={{
                                            background: avatarColors[colorIdx],
                                            color: avatarTextColors[colorIdx],
                                        }}
                                    >
                                        {getInitials(student.name)}
                                    </div>
                                )}
                                <div className="as-student-info">
                                    <div className="as-student-name">{student.name}</div>
                                    <div className="as-student-time">
                                        Scanned at {formatScanTime(student.scannedAt)}
                                    </div>
                                </div>
                                <div className="as-student-check">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}