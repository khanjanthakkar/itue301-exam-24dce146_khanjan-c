// Global logger: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  // 'finish' fires after the response is sent, so the final status code is known
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(
      `${new Date().toISOString()} [${req.method}] [${req.originalUrl}] [${res.statusCode}] [${ms.toFixed(2)} ms]`
    );
  });

  next();
}

module.exports = requestLogger;
