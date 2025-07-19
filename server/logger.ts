import * as winston from 'winston';


const isRunningInAWS = !!process.env.AWS_EXECUTION_ENV;

const logFormatter = winston.format.printf((info) => {
    const { timestamp, level, message, stack, ...rest } = info;
    const baseLog = `${timestamp} [${level}]: ${message}`;

    let errorOutput = '';
    let meta = '';

    if (rest && Object.keys(rest).length > 0) {
        // Pull out the error if it's present
        const { error, ...otherFields } = rest;
        if (error && typeof error === 'object') {
            // Type guard to check if error has Error-like properties
            const errorObj = error as { stack?: string; name?: string; message?: string };
            if (errorObj.stack) {
                errorOutput = `\n${errorObj.stack}`;
            } else {
                errorOutput = `\n${errorObj.name || 'Error'}: ${errorObj.message}`;
            }
        }

        if (Object.keys(otherFields).length > 0) {
            meta = ` | ${JSON.stringify(otherFields)}`;
        }
    }

    // Stack from the root error (if not nested under "error")
    if (stack && typeof stack === 'string' && !meta.includes(stack)) {
        errorOutput += `\n${stack}`;
    }

    return `${baseLog}${meta}${errorOutput}`;
});

export const logger = winston.createLogger({
    transports: [new winston.transports.Console()],
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        isRunningInAWS ? winston.format.json() : logFormatter
    )
});
