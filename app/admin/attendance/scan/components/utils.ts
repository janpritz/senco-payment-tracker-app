// components/attendance/utils.ts
export const formatDateTime = (isoString?: string) => {
    if (!isoString) return '—';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return 'Invalid Time';
    return new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(date);
};

export const formatScanTime = (isoString: string | number) => {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    }).format(date);
};

export const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

export const avatarColors = [
    '#EEF2FF', '#FEF3C7', '#ECFDF5', '#FDF4FF', '#FFF1F2', '#F0F9FF',
];
export const avatarTextColors = [
    '#4338CA', '#92400E', '#065F46', '#7E22CE', '#BE123C', '#0369A1',
];