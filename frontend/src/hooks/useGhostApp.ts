import { useState, useCallback, useEffect } from 'react';

const API_URL = 'http://localhost:3000/api';

export const useGhostApp = () => {
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'initializing' | 'ready'>('idle');

    const initWhatsApp = async () => {
        setLoading(true);
        setStatus('initializing');
        try {
            await fetch(`${API_URL}/whatsapp/init`, { method: 'POST' });
            // Start polling for QR
            pollQR();
        } catch (err) {
            console.error(err);
            setStatus('idle');
        } finally {
            setLoading(false);
        }
    };

    const pollQR = useCallback(() => {
        const interval = setInterval(async () => {
            try {
                const res = await fetch(`${API_URL}/whatsapp/qr`);
                if (res.ok) {
                    const data = await res.json();
                    if (data) {
                        setQrCode(data); // Assuming API returns the QR string directly or inside an object
                    }
                }
            } catch (err) {
                console.error("QR Poll failed", err);
            }
        }, 3000); // Poll every 3 seconds

        return () => clearInterval(interval);
    }, []);

    // Initial poll
    useEffect(() => {
        const cleanup = pollQR();
        return cleanup;
    }, [pollQR]);

    return {
        qrCode,
        loading,
        status,
        initWhatsApp
    };
};
