const metrics = {
  apiRequests: 0,
  failedRequests: 0,
  aiRequests: 0,
  aiFailures: 0,
  visionRequests: 0,
  visionFailures: 0,
  activeSessions: new Map(),
};

export const trackApiRequest = (req, res) => {
  metrics.apiRequests += 1;
  const path = req.originalUrl || req.url || "";
  const isAI = path.includes("/premium/assistant");
  const isVision = path.startsWith("/api/vision");
  if (isAI) metrics.aiRequests += 1;
  if (isVision) metrics.visionRequests += 1;

  if (req.user?._id || req.user?.id) {
    const id = String(req.user._id || req.user.id);
    metrics.activeSessions.set(id, Date.now());
  }

  res.on("finish", () => {
    if (res.statusCode >= 400) {
      metrics.failedRequests += 1;
      if (isAI) metrics.aiFailures += 1;
      if (isVision) metrics.visionFailures += 1;
    }
  });
};

export const trackAIProviderFailure = () => { metrics.aiFailures += 1; };

export const getRuntimeMetrics = () => {
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [id, timestamp] of metrics.activeSessions) {
    if (timestamp < cutoff) metrics.activeSessions.delete(id);
  }
  return {
    apiRequests: metrics.apiRequests,
    failedRequests: metrics.failedRequests,
    errorRate: metrics.apiRequests ? Number(((metrics.failedRequests / metrics.apiRequests) * 100).toFixed(2)) : 0,
    activeSessions: metrics.activeSessions.size,
    aiRequests: metrics.aiRequests,
    aiFailures: metrics.aiFailures,
    visionRequests: metrics.visionRequests,
    visionFailures: metrics.visionFailures,
  };
};
