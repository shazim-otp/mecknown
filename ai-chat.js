const feed = document.getElementById('ai-feed');
const input = document.getElementById('ai-input');
const send = document.getElementById('ai-send-btn');
const clear = document.getElementById('clearChatBtn');
const initialMessage = feed.firstElementChild.cloneNode(true);
const statusText = document.getElementById('status-text');
let history = [];
let pending;

function addBubble(className, text) {
  const bubble = document.createElement('div');
  bubble.className = className;
  bubble.textContent = text;
  feed.append(bubble);
  feed.scrollTop = feed.scrollHeight;
  return bubble;
}

function renderReply(bubble, text) {
  bubble.replaceChildren();
  const codeFragments = /(```[\s\S]*?```|`[^`\n]+`)/g;
  for (const fragment of text.split(codeFragments)) {
    if (fragment.startsWith('```') && fragment.endsWith('```') && fragment.length >= 6) {
      const block = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = fragment.slice(3, -3).replace(/^[\w+-]*\n/, '').trimEnd();
      block.append(code);
      bubble.append(block);
    } else if (fragment.startsWith('`') && fragment.endsWith('`') && fragment.length > 2) {
      const code = document.createElement('code');
      code.textContent = fragment.slice(1, -1);
      bubble.append(code);
    } else {
      bubble.append(document.createTextNode(fragment));
    }
  }
}

async function sendMessage() {
  const message = input.value.trim();
  if (!message || pending) return;
  const request = new AbortController();
  pending = request;
  send.disabled = true;
  addBubble('user-bubble', message);
  const reply = addBubble('bot-bubble', 'Thinking…');
  input.value = '';
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(22000)]),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history })
    });
    const data = await response.json();
    if (!response.ok || typeof data.response !== 'string') {
      throw new Error(data.error || 'Meck AI is unavailable. Try again shortly.');
    }
    if (pending !== request) return;
    renderReply(reply, data.response);
    statusText.textContent = 'Meck AI';
    history = [...history, { role: 'user', content: message }, { role: 'assistant', content: data.response }].slice(-12);
  } catch (error) {
    if (pending !== request) return;
    reply.textContent = error.name === 'TimeoutError' ? 'Meck AI took too long. Try sending your message again.' :
      error instanceof SyntaxError || error instanceof TypeError ? 'Meck AI could not connect. Try again shortly.' : error.message;
    statusText.textContent = 'Last request failed';
  } finally {
    if (pending === request) {
      pending = undefined;
      send.disabled = false;
      feed.scrollTop = feed.scrollHeight;
    }
  }
}

send.addEventListener('click', sendMessage);
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) sendMessage();
});
for (const suggestion of document.querySelectorAll('[data-prompt]')) {
  suggestion.addEventListener('click', () => {
    if (pending) return;
    input.value = suggestion.dataset.prompt;
    sendMessage();
  });
}
clear.addEventListener('click', () => {
  pending?.abort();
  pending = undefined;
  history = [];
  send.disabled = false;
  statusText.textContent = 'Meck AI';
  feed.replaceChildren(initialMessage.cloneNode(true));
  input.focus();
});
