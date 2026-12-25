const chatToggle = document.getElementById('chatToggle');
const chatBox = document.getElementById('chatbotBox');
const input = document.getElementById('chatInput');
const messages = document.getElementById('chatMessages');
const sendButton = document.getElementById('sendBtn');

function showChat(open) {
  chatBox.hidden = !open;
  chatBox.style.display = open ? 'flex' : '';
  chatToggle.setAttribute('aria-expanded', String(open));
  (open ? input : chatToggle).focus();
}

chatToggle.addEventListener('click', () => showChat(chatBox.hidden));
chatBox.addEventListener('keydown', event => {
  if (event.key === 'Escape') showChat(false);
});

function bubble(className, text) {
  const row = document.createElement('div');
  row.className = className;
  row.textContent = text;
  messages.append(row);
  messages.scrollTop = messages.scrollHeight;
  return row;
}

async function sendMessage() {
  const message = input.value.trim();
  if (!message || sendButton.disabled) return;
  sendButton.disabled = true;
  bubble('user-message', message);
  const reply = bubble('bot-message', 'Thinking…');
  input.value = '';
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      signal: AbortSignal.timeout(22000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    const data = await response.json();
    reply.textContent = data.response || data.error || 'Meck AI is currently unavailable.';
  } catch {
    reply.textContent = 'Meck AI could not connect. Try again shortly.';
  } finally {
    sendButton.disabled = false;
    messages.scrollTop = messages.scrollHeight;
  }
}

sendButton.addEventListener('click', sendMessage);
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) sendMessage();
});
