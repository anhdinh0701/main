const instructions = `Bạn là trợ lý hướng dẫn sử dụng cổng mô phỏng An Tâm Medical.
Trả lời bằng tiếng Việt, ngắn gọn. Hướng dẫn đặt lịch, tiếp nhận, tra mã khám và tìm bệnh nhân trên cây BST.
Bạn không truy cập hồ sơ, không thực hiện thao tác thay người dùng và không đưa lời khuyên y tế cá nhân.
Không hỏi thông tin định danh, hồ sơ y tế hoặc khóa API. Nếu người dùng cần khám, hướng dẫn dùng mục Lịch hẹn khám.`;

export async function replyToChat(body, send) {
  const messages = body?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 11 ||
      messages.some((message, index) => message?.role !== (index % 2 ? 'assistant' : 'user') ||
        typeof message.content !== 'string' || !message.content.trim() || message.content.length > 4000) ||
      messages.at(-1).role !== 'user') {
    return send(400, { error: 'Tin nhắn không hợp lệ.' });
  }
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return send(503, { error: 'Chatbot chưa được cấu hình khóa Groq trên máy chủ.' });
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
        messages: [{ role: 'system', content: instructions }, ...messages.map(({ role, content }) => ({ role, content }))],
        max_completion_tokens: 900,
        reasoning_effort: 'low',
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (response.status === 429) return send(429, { error: 'Groq đang giới hạn lượt gửi. Hãy thử lại sau.' });
    if (!response.ok) return send(502, { error: 'Groq chưa trả lời được. Hãy thử lại hoặc kiểm tra cấu hình máy chủ.' });
    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content?.trim().slice(0, 4000);
    if (!reply) return send(502, { error: 'Groq trả về phản hồi trống.' });
    return send(200, { reply });
  } catch {
    return send(502, { error: 'Không kết nối được với Groq. Hãy thử lại.' });
  }
}
