const requestLimit = 128 * 1024;

module.exports = async function chat(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Send a POST request.' });
  }
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
    return res.status(415).json({ error: 'Send a JSON request.' });
  }
  if (Number(req.headers['content-length']) > requestLimit) {
    return res.status(413).json({ error: 'The request is too large.' });
  }

  let body = req.body;
  try {
    if (typeof body === 'string') body = JSON.parse(body);
  } catch {
    return res.status(400).json({ error: 'The JSON request is invalid.' });
  }
  const { message, history } = body ?? {};
  if (typeof message !== 'string' || !message.trim() || message.length > 8000) {
    return res.status(400).json({ error: 'Enter a message of 1 to 8,000 characters.' });
  }
  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error: 'Meck AI is currently unavailable.' });

  const messages = [{ role: 'system', content: 'You are Meck AI, a robotics and AI workshop assistant.' }];
  if (Array.isArray(history)) {
    for (const entry of history.slice(-12)) {
      if (entry && ['user', 'assistant'].includes(entry.role) && typeof entry.content === 'string') {
        messages.push({ role: entry.role, content: entry.content.slice(0, 4000) });
      }
    }
  }
  messages.push({ role: 'user', content: message.trim() });

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', messages, max_completion_tokens: 1500 })
    });
    if (response.status === 429) return res.status(429).json({ error: 'Meck AI is busy. Try again shortly.' });
    if (!response.ok) return res.status(502).json({ error: 'Meck AI could not reach its provider.' });
    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) {
      return res.status(502).json({ error: 'Meck AI received an empty reply.' });
    }
    return res.json({ response: reply });
  } catch (error) {
    const timedOut = error.name === 'TimeoutError';
    return res.status(timedOut ? 504 : 502).json({
      error: timedOut ? 'Meck AI took too long to reply. Try again.' : 'Meck AI could not reach its provider.'
    });
  }
};
