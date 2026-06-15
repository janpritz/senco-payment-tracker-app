// components/attendance/EventCard.tsx
import { CurrentEvent } from '../hooks/useCurrentEvent';
import { formatDateTime } from './utils';

interface EventCardProps {
    currentEvent: CurrentEvent | null;
    loading: boolean;
}

export default function EventCard({ currentEvent, loading }: EventCardProps) {
    if (loading) {
        return (
            <div className="as-card">
                <div className="as-event-loading">Loading today's event…</div>
            </div>
        );
    }

    return (
        <div className="as-card">
            {currentEvent ? (
                <>
                    <div className="as-event-eyebrow">
                        <span className="as-event-eyebrow-dot" />
                        Today's Event
                    </div>
                    <div className="as-event-title">{currentEvent.title}</div>
                    <div className="as-event-meta">
                        <div className="as-event-meta-row">
                            <div className="as-event-meta-icon">🕒</div>
                            <span>
                                {formatDateTime(currentEvent?.start_date)} – {formatDateTime(currentEvent?.end_date)}
                            </span>
                        </div>
                    </div>
                    {currentEvent.notice_text && (
                        <>
                            <hr className="as-event-divider" />
                            <p className="as-event-notice">{currentEvent.notice_text}</p>
                        </>
                    )}
                </>
            ) : (
                <div className="as-event-empty">
                    <div className="as-event-empty-icon">📅</div>
                    <div className="as-event-empty-title">No event scheduled today</div>
                    <div className="as-event-empty-sub">Check back when an event is active.</div>
                </div>
            )}
        </div>
    );
}