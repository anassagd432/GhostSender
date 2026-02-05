import { useState, useCallback, useEffect } from 'react';

export interface SmtpAccount {
    id: number;
    host: string;
    port: number;
    user: string;
    fromEmail: string;
    createdAt: string;
}

const API_URL = 'http://localhost:3000/api';

export const useGhostMail = () => {
    const [accounts, setAccounts] = useState<SmtpAccount[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchAccounts = useCallback(async () => {
        try {
            const res = await fetch(`${API_URL}/smtp`);
            if (!res.ok) throw new Error('Failed to fetch SMTP accounts');
            const data = await res.json();
            setAccounts(data);
        } catch (err) {
            console.error(err);
        }
    }, []);

    const addAccount = async (account: Omit<SmtpAccount, 'id' | 'createdAt'>) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_URL}/smtp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(account),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to add account');
            }

            await fetchAccounts();
            return true;
        } catch (err: any) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const sendEmail = async (to: string, subject: string, body: string, leadId?: number) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_URL}/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ to, subject, body, leadId }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to send email');
            }

            return await res.json();
        } catch (err: any) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, [fetchAccounts]);

    return {
        accounts,
        loading,
        error,
        addAccount,
        sendEmail,
        fetchAccounts
    };
};
