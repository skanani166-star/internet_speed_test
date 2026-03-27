import * as Network from 'expo-network';
import { useCallback, useRef, useState } from 'react';

export interface SpeedTestResult {
    latency: number;
    jitter: number;
    downloadSpeed: number;
    uploadSpeed: number;
    networkType: string;
}

export type TestPhase = 'idle' | 'latency' | 'download' | 'upload' | 'finished' | 'error';

export const useSpeedTest = () => {
    const [phase, setPhase] = useState<TestPhase>('idle');
    const [progress, setProgress] = useState(0);
    const [currentSpeed, setCurrentSpeed] = useState(0); // Mbps
    const [result, setResult] = useState<SpeedTestResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const xhrRef = useRef<XMLHttpRequest | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    const reset = useCallback(() => {
        setPhase('idle');
        setProgress(0);
        setCurrentSpeed(0);
        setResult(null);
        setError(null);
        if (xhrRef.current) {
            xhrRef.current.abort();
            xhrRef.current = null;
        }
    }, []);

    const getNetworkType = async (): Promise<string> => {
        try {
            const state = await Network.getNetworkStateAsync();
            switch (state.type) {
                case Network.NetworkStateType.WIFI: return 'WiFi';
                case Network.NetworkStateType.CELLULAR: return 'Cellular';
                case Network.NetworkStateType.ETHERNET: return 'Ethernet';
                default: return 'Online';
            }
        } catch (e) {
            return 'Connected';
        }
    };

    const testLatency = async (): Promise<{ latency: number; jitter: number }> => {
        const latencies: number[] = [];
        const iterations = 5;

        for (let i = 0; i < iterations; i++) {
            const start = performance.now();
            try {
                // Using 1.1.1.1 is good, but let's try a direct cloudflare endpoint
                await fetch('https://1.1.1.1/cdn-cgi/trace', {
                    cache: 'no-store',
                    signal: abortControllerRef.current?.signal,
                    mode: 'no-cors'
                });
                const end = performance.now();
                latencies.push(end - start);
                setProgress((i + 1) / iterations);
            } catch (e) {
                if ((e as Error).name === 'AbortError') throw e;
                console.warn('Latency fetch failed', e);
            }
        }

        if (latencies.length === 0) throw new Error('Network timeout or no connection');

        const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
        const jitter = Math.max(...latencies) - Math.min(...latencies);

        return { latency: Math.round(avgLatency), jitter: Math.round(jitter) };
    };

    const testDownload = (): Promise<number> => {
        return new Promise((resolve, reject) => {
            const size = 5000000; // 5MB
            const url = `https://speed.cloudflare.com/__down?bytes=${size}&_=${Date.now()}`;
            const xhr = new XMLHttpRequest();
            xhrRef.current = xhr;
            const start = performance.now();

            xhr.open('GET', url);
            xhr.timeout = 45000; // 45 seconds

            xhr.onprogress = (event) => {
                if (event.lengthComputable) {
                    const loaded = event.loaded;
                    const total = event.total;
                    const currentTime = performance.now();
                    const elapsed = (currentTime - start) / 1000;

                    if (elapsed > 0) {
                        const bitsLoaded = loaded * 8;
                        const speedMbps = (bitsLoaded / elapsed) / 1000000;
                        setCurrentSpeed(speedMbps);
                        setProgress(loaded / total);
                    }
                }
            };

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    const totalElapsed = (performance.now() - start) / 1000;
                    const finalSpeed = (size * 8 / totalElapsed) / 1000000;
                    resolve(finalSpeed);
                } else {
                    reject(new Error(`Download failed (Status: ${xhr.status})`));
                }
            };

            xhr.ontimeout = () => reject(new Error('Download timed out after 45s'));
            xhr.onerror = () => reject(new Error('Download network error. Check connection.'));
            xhr.onabort = () => reject(new Error('AbortError'));
            xhr.send();
        });
    };

    const testUpload = (): Promise<number> => {
        return new Promise((resolve, reject) => {
            // Using 512KB for better reliability across environments
            const size = 512000;
            const data = new Uint8Array(size);
            // Postman Echo is extremely permissive with CORS and payloads
            const url = 'https://postman-echo.com/post';
            const xhr = new XMLHttpRequest();
            xhrRef.current = xhr;
            const start = performance.now();

            xhr.open('POST', url);
            xhr.timeout = 45000;
            xhr.setRequestHeader('Content-Type', 'application/octet-stream');

            xhr.upload.onprogress = (event) => {
                if (event.lengthComputable) {
                    const loaded = event.loaded;
                    const total = event.total;
                    const currentTime = performance.now();
                    const elapsed = (currentTime - start) / 1000;

                    if (elapsed > 0) {
                        const bitsLoaded = loaded * 8;
                        const speedMbps = (bitsLoaded / elapsed) / 1000000;
                        setCurrentSpeed(speedMbps);
                        setProgress(loaded / total);
                    }
                }
            };

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    const totalElapsed = (performance.now() - start) / 1000;
                    const finalSpeed = (size * 8 / totalElapsed) / 1000000;
                    resolve(finalSpeed);
                } else {
                    reject(new Error(`Upload failed (Status: ${xhr.status})`));
                }
            };

            xhr.ontimeout = () => reject(new Error('Upload timed out after 45s'));
            xhr.onerror = () => reject(new Error('Upload network error. Check CORS/Origin.'));
            xhr.onabort = () => reject(new Error('AbortError'));
            xhr.send(data);
        });
    };

    const startTest = useCallback(async () => {
        reset();
        setPhase('latency');
        abortControllerRef.current = new AbortController();

        try {
            const networkType = await getNetworkType();
            const { latency, jitter } = await testLatency();

            setPhase('download');
            setProgress(0);
            const downloadSpeed = await testDownload();

            setPhase('upload');
            setProgress(0);
            setCurrentSpeed(0);
            const uploadSpeed = await testUpload();

            setResult({
                latency,
                jitter,
                downloadSpeed: Number(downloadSpeed.toFixed(2)),
                uploadSpeed: Number(uploadSpeed.toFixed(2)),
                networkType,
            });
            setPhase('finished');
            setProgress(1);
        } catch (e) {
            if ((e as Error).message !== 'AbortError') {
                setError(`${(e as Error).message}`);
                setPhase('error');
            }
        } finally {
            xhrRef.current = null;
        }
    }, [reset]);

    const stopTest = useCallback(() => {
        abortControllerRef.current?.abort();
        if (xhrRef.current) {
            xhrRef.current.abort();
            xhrRef.current = null;
        }
        setPhase('idle');
    }, []);

    return {
        phase,
        progress,
        currentSpeed,
        result,
        error,
        startTest,
        stopTest,
        reset
    };
};
