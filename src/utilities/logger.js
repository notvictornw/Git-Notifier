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

function safeArgs(args) {
  return args.map((arg) => safeLogValue(arg));
}

export const logger = {
  info(message, ...args) {
    console.log(`[${new Date().toISOString()}] [INFO] %s`, safeLogValue(message), ...safeArgs(args));
  },
  warn(message, ...args) {
    console.warn(`[${new Date().toISOString()}] [WARN] %s`, safeLogValue(message), ...safeArgs(args));
  },
  error(message, ...args) {
    console.error(`[${new Date().toISOString()}] [ERROR] %s`, safeLogValue(message), ...safeArgs(args));
  },
  debug(message, ...args) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[${new Date().toISOString()}] [DEBUG] %s`, safeLogValue(message), ...safeArgs(args));
    }
  }
};

export default logger;
