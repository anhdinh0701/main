const chatHistory = [];
const chatDialog = $('chatDialog');
const chatInput = $('chatInput');
const chatStatus = $('chatStatus');

function plainChatReply(reply) {
  return reply
    .replace(/^(\s*)\*\s+/gm, '$1• ')
    .replace(/\*{2,3}([^*\r\n]+)\*{2,3}/g, '$1')
    .replace(/(?<!\*)\*([^*\r\n]+)\*(?!\*)/g, '$1');
}

function appendChat(label, content) {
  const item = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = label;
  const message = document.createElement('p');
  message.textContent = content;
  item.append(title, message);
  const log = $('chatLog');
  log.append(item);
  log.scrollTop = log.scrollHeight;
}

$('chatButton').addEventListener('click', () => {
  chatDialog.showModal();
  chatInput.focus();
});
$('chatClose').addEventListener('click', () => chatDialog.close());
$('chatForm').addEventListener('submit', async event => {
  event.preventDefault();
  const submit = $('chatSubmit');
  const content = chatInput.value.trim();
  if (!content || submit.disabled) return;
  submit.disabled = true;
  chatInput.readOnly = true;
  chatStatus.textContent = 'Đang gửi tới Groq…';
  const message = { role: 'user', content };
  try {
    const { reply } = await request('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ messages: [...chatHistory.slice(-10), message] }),
    });
    chatHistory.push(message, { role: 'assistant', content: reply });
    appendChat('Bạn', content);
    appendChat('An Tâm', plainChatReply(reply));
    chatInput.value = '';
    chatStatus.textContent = '';
  } catch (error) {
    chatStatus.textContent = error.message;
  } finally {
    submit.disabled = false;
    chatInput.readOnly = false;
    if (chatDialog.open) chatInput.focus();
  }
});
