function safeLogValue(value) {
  let text;
  if (value instanceof Error) {
    text = value.stack || value.message || String(value);
  } else if (typeof value === 'string') {
    text = value;
  } else {
    try {
      text = JSON.stringify(value);
    } catch {
      text = String(value ?? '');
    }
  }
  return String(text ?? '').replace(/[\r\n\u2028\u2029]/g, ' ').replace(/[\x00-\x1f\x7f]/g, '');
}

function formatLine(level, message, args) {
  const parts = [safeLogValue(message)];
  for (const a of (Array.isArray(args) ? args : [])) parts.push(safeLogValue(a));
  return `[${new Date().toISOString()}] [${level}] ${parts.join(' ')}`;
}

export const logger = {
  info(message, ...args) {
    process.stdout.write(formatLine('INFO', message, args) + '\n');
  },
  warn(message, ...args) {
    process.stderr.write(formatLine('WARN', message, args) + '\n');
  },
  error(message, ...args) {
    process.stderr.write(formatLine('ERROR', message, args) + '\n');
  },
  debug(message, ...args) {
    if (process.env.NODE_ENV !== 'production') {
      process.stdout.write(formatLine('DEBUG', message, args) + '\n');
    }
  }
};

export default logger;
