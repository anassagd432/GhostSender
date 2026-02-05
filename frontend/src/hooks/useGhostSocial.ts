import { useState } from 'react';

const API_URL = 'http://localhost:3000/api';

export const useGhostSocial = () => {
    const [analysis, setAnalysis] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const analyzeHandle = async (handle: string) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_URL}/social/analyze`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ handle }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Analysis failed');
            }

            const data = await res.json();
            setAnalysis(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return {
        analysis,
        loading,
        error,
        analyzeHandle
    };
};
