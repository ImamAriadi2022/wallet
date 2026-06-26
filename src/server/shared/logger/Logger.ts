type LogLevel = 'INFO' | 'WARN' | 'ERROR';

const formatTimestamp = () => new Date().toISOString();
const PREFIX = '[NEXAI]';

const sensitiveKeys = ['password', 'token', 'secret', 'credential', 'pin', 'authorization'];

function sanitize(data: any): any {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data)) return data.map(sanitize);
  const cleaned: any = {};
  for (const [key, value] of Object.entries(data)) {
    if (sensitiveKeys.some(k => key.toLowerCase().includes(k))) {
      cleaned[key] = '***REDACTED***';
    } else if (typeof value === 'object' && value !== null) {
      cleaned[key] = sanitize(value);
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

function log(level: LogLevel, module: string, message: string, data?: any) {
  const ts = formatTimestamp();
  const dataStr = data !== undefined ? ` | data=${JSON.stringify(sanitize(data))}` : '';
  const line = `${PREFIX}[${ts}][${level}][${module}] ${message}${dataStr}`;

  switch (level) {
    case 'ERROR':
      console.error(line);
      break;
    case 'WARN':
      console.warn(line);
      break;
    default:
      console.log(line);
  }
}

export const logger = {
  info: (module: string, message: string, data?: any) => log('INFO', module, message, data),
  warn: (module: string, message: string, data?: any) => log('WARN', module, message, data),
  error: (module: string, message: string, data?: any) => log('ERROR', module, message, data),
};
