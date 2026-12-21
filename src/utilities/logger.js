function safeLogValue(value) {
  return String(value ?? '').replace(/[\r\n\u2028\u2029]/g, ' ').replace(/[\x00-\x1f\x7f]/g, '');
}

export const logger = {
  info(message, ...args) {
    console.log(`[${new Date().toISOString()}] [INFO] %s`, safeLogValue(message), ...args);
  },
  warn(message, ...args) {
    console.warn(`[${new Date().toISOString()}] [WARN] %s`, safeLogValue(message), ...args);
  },
  error(message, ...args) {
    console.error(`[${new Date().toISOString()}] [ERROR] %s`, safeLogValue(message), ...args);
  },
  debug(message, ...args) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[${new Date().toISOString()}] [DEBUG] %s`, safeLogValue(message), ...args);
    }
  }
};

export default logger;
