import Dexie, { Table } from 'dexie';

/**
 * INTERFACES
 */
export interface ReceiptClaim {
    id: number;
    student_id: string;
    full_name: string;
    is_claimed: boolean;
    is_exported: boolean;
    released_by: string;
    claimed_at: string;
    updated_at: string;
}

export interface QueueSync {
    id?: number;
    student_id: string;
    full_name: string;
    college: string;
    event_id?: string;
    timestamp: number;
}

// Added to satisfy the UI signature type error requirements
export interface ScannedStudent {
    id?: string | number | undefined;
    student_id: string;
    name: string; // Maps to full_name
    college: string;
    event_id?: string;
    scannedAt: number; // Maps to timestamp
}

export interface Student {
    student_id: string;
    full_name: string;
    college: string;
    course: string;
    balance: number;
}

export interface Payment {
    id?: number;
    laravel_id?: number;
    reference_number: string;
    student_id: string;
    full_name: string;
    amount: number;
    created_at: string;
    date: string;
    sync_status: 'synced' | 'pending' | 'failed';
}

/**
 * DATABASE CLASS
 */
export class SencoDatabase extends Dexie {
    students!: Table<Student>;
    payments!: Table<Payment>;
    queue_sync!: Table<QueueSync>;
    receipt_claims!: Table<ReceiptClaim>;

    constructor() {
        super('SencoDB');

        this.version(7).stores({
            students: 'student_id, full_name, college',
            payments: '++id, laravel_id, student_id, reference_number, date, sync_status, [student_id+date]',
            queue_sync: '++id, student_id',
            receipt_claims: 'id, student_id, full_name, is_claimed, is_exported, released_by, claimed_at, updated_at'
        });

        this.version(8).stores({
            students: 'student_id, full_name, college',
            payments: '++id, laravel_id, student_id, reference_number, date, sync_status, [student_id+date]',
            queue_sync: '++id, student_id, event_id, [student_id+event_id]',
            receipt_claims: 'id, student_id, full_name, is_claimed, is_exported, released_by, claimed_at, updated_at'
        });

        this.version(9).stores({
            students: 'student_id, full_name, college',
            payments: '++id, laravel_id, student_id, reference_number, date, sync_status, [student_id+date]',
            queue_sync: '++id, student_id, event_id, [student_id+event_id]',
            receipt_claims: 'id, student_id, full_name, is_claimed, is_exported, released_by, claimed_at, updated_at'
        });
    }

    async wipeEverything(confirm: boolean = false) {
        if (!confirm) {
            throw new Error('wipeEverything requires confirmation = true');
        }
        await this.delete();
        return this.open();
    }
}

export const db = new SencoDatabase();

/**
 * FORMATTERS
 */

export const formatPaymentForDexie = (laravelData: any): Payment => {
    const rawDate = laravelData.created_at || new Date().toISOString();
    const manilaDate = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date(rawDate));

    return {
        laravel_id: Number(laravelData.id),
        student_id: String(laravelData.student_id),
        full_name: laravelData.full_name || 'Unknown Student',
        amount: Number(laravelData.amount),
        reference_number: laravelData.reference_number || `REF-${laravelData.id}`,
        date: manilaDate,
        created_at: rawDate,
        sync_status: 'synced'
    };
};

/**
 * Formatter for Claims
 * Handles backend string "1" -> number 1 conversion
 */
export const formatClaimForDexie = (claim: any): ReceiptClaim => {
    const rawClaimedDate = claim.claimed_at || new Date().toISOString();

    const formattedClaimedAt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: 'long',   
        day: 'numeric',  
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true     
    }).format(new Date(rawClaimedDate));

    return {
        id: Number(claim.id),
        student_id: String(claim.student_id),
        full_name: typeof claim.full_name === 'string'
            ? claim.full_name
            : (claim.student?.full_name || ""),
        is_claimed: Boolean(claim.is_claimed),
        is_exported: Boolean(claim.is_exported),
        released_by: claim.released_by ? String(claim.released_by) : "System",
        claimed_at: formattedClaimedAt,
        updated_at: claim.updated_at || new Date().toISOString()
    };
};

/**
 * NEW: Formatter to convert QueueSync database rows to UI ScannedStudent types
 */
export const formatQueueToScannedStudent = (item: QueueSync): ScannedStudent => {
    return {
        id: item.id,
        student_id: item.student_id,
        name: item.full_name,       // Map database full_name to UI name
        college: item.college,
        event_id: item.event_id,
        scannedAt: item.timestamp,  // Map database timestamp to UI scannedAt
    };
};