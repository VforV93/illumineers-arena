import https from 'https';
import http from 'http';
import type { ISetCode } from './utils/cardData/CardDataInterfaces';

export function escapeRegex(regex: string): string {
    return regex.replace(/[-[\]/{}()*+?.\\^$|]/g, '\\$&');
}

export function httpRequest(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const lib = url.startsWith('https') ? https : http;
        const request = lib.get(url, (response) => {
            if (response.statusCode < 200 || response.statusCode > 299) {
                return reject(new Error('Failed to request, status code: ' + response.statusCode));
            }

            const body = [];

            response.on('data', (chunk) => {
                body.push(chunk);
            });

            response.on('end', () => {
                resolve(body.join(''));
            });
        });

        request.on('error', (err) => reject(err));
    });
}

export function stringArraysEqual(ara1: string[], ara2: string[]): boolean {
    if ((ara1 == null || ara2 == null) && (ara1 !== ara2)) {
        return false;
    }

    if (ara1.length !== ara2.length) {
        return false;
    }

    ara1.sort();
    ara2.sort();

    for (let i = 0; i < ara1.length; i++) {
        if (ara1[i] !== ara2[i]) {
            return false;
        }
    }

    return true;
}

export function wrapAsync(fn: any): any {
    return function (req, res, next) {
        fn(req, res, next).catch(next);
    };
}

export function detectBinary(state: unknown, path = '', results = []): { path: string; type: string }[] {
    if (!state) {
        return results;
    }

    const type = state.constructor.name;
    if (
        type !== 'Array' &&
        type !== 'Boolean' &&
        type !== 'Date' &&
        type !== 'Number' &&
        type !== 'Object' &&
        type !== 'String'
    ) {
        results.push({ path: path, type });
    }

    if (type === 'Object') {
        for (const key in state as object) {
            detectBinary(state[key], `${path}.${key}`, results);
        }
    } else if (type === 'Array') {
        for (let i = 0; i < (state as unknown[]).length; ++i) {
            detectBinary(state[i], `${path}[${i}]`, results);
        }
    }

    return results;
}

export function setCodeToString(setCodeObj: ISetCode): string {
    return `${setCodeObj.number}_${setCodeObj.set}`;
}

/**
 * Makes an HTTP POST request with form data
 * @param url The URL to post to
 * @param formData The FormData object to send
 * @returns Promise resolving to the response body
 */
export function httpPostFormData(url: string, formData: any): Promise<string> {
    return new Promise((resolve, reject) => {
        // Parse the URL to extract components
        const urlObj = new URL(url);
        const lib = urlObj.protocol === 'https:' ? https : http;

        // Get the form data as a buffer and the necessary headers
        const formDataBuffer = formData.getBuffer();
        const formDataHeaders = formData.getHeaders();

        // Prepare request options with parsed URL components
        const options = {
            hostname: urlObj.hostname,
            port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
            path: urlObj.pathname + urlObj.search,
            method: 'POST',
            headers: {
                ...formDataHeaders
            }
        };

        const req = lib.request(options, (response) => {
            const body: Buffer[] = [];

            response.on('data', (chunk) => {
                body.push(chunk);
            });

            response.on('end', () => {
                const responseBody = Buffer.concat(body).toString();
                if (response.statusCode < 200 || response.statusCode > 299) {
                    return reject(new Error(`Failed to request, status code: ${response.statusCode}. Response: ${responseBody}`));
                }
                resolve(responseBody);
            });
        });

        req.on('error', (err) => reject(err));

        // Write the form data to the request
        req.write(formDataBuffer);
        req.end();
    });
}
