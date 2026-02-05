import { useState, useCallback, useEffect } from 'react';

export interface Lead {
    id: number;
    email: string;
    source: string;
    domain: string;
    confidence: number;
    firstName?: string;
    lastName?: string;
    company?: string;
    position?: string;
    createdAt: string;
}

const API_URL = 'http://localhost:3000/api';

export const useHunter = () => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchLeads = useCallback(async () => {
        try {
            const res = await fetch(`${API_URL}/leads`);
            if (!res.ok) throw new Error('Failed to fetch leads');
            const data = await res.json();
            setLeads(data);
        } catch (err) {
            console.error(err);
            // Don't set error state for background fetches to avoid UI disruption
        }
    }, []);

    const hunt = async (domain: string) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_URL}/hunt`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ domain }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Hunt failed');
            }

            const data = await res.json();
            await fetchLeads(); // Refresh leads
            return data.lead;
        } catch (err: any) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, [fetchLeads]);

    return {
        leads,
        loading,
        error,
        hunt,
        fetchLeads,
    };
};
