// email.js
// Envio de e-mails pela API HTTP do Brevo (sem SMTP, sem nodemailer)

// Escapa caracteres HTML para evitar injeção no template
function escaparHtml(texto) {
    return String(texto || '').replace(/[<>&"']/g, (c) => ({
        '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;'
    })[c]);
}

async function enviarEmailConfirmacao(para, nome, link) {
    const apiKey = process.env.BREVO_API_KEY;
    const remetente = process.env.EMAIL_FROM;

    if (!apiKey || !remetente) {
        throw new Error('Brevo não configurado (BREVO_API_KEY e EMAIL_FROM no .env).');
    }

    const nomeSeguro = escaparHtml(nome);
    const linkSeguro = escaparHtml(link);

    const resposta = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': apiKey,          // chave de API, não a SMTP
            'Content-Type': 'application/json',
            'accept': 'application/json'
        },
        body: JSON.stringify({
            sender: { name: 'AraraPost', email: remetente },
            to: [{ email: para, name: nome || undefined }],
            subject: 'Confirme seu e-mail no AraraPost',
            textContent: `Olá, ${nome || ''}!\n\nConfirme seu e-mail para ativar sua conta no AraraPost:\n${link}\n\nO link vale por 24 horas. Se não foi você, ignore esta mensagem.`,
            htmlContent: `<div style="background:#F0F8FF;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#404040">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
    <div style="background:#7EFF89;padding:24px;text-align:center;font-size:24px;font-weight:bold;color:#404040">AraraPost</div>
    <div style="padding:28px 24px;text-align:center">
      <h2 style="margin:0 0 12px;font-size:20px">Olá, ${nomeSeguro}!</h2>
      <p style="margin:0 0 24px;line-height:1.5">Falta só um passo para ativar sua conta. Confirme seu e-mail clicando no botão abaixo.</p>
      <a href="${linkSeguro}" style="display:inline-block;background:#44C4FF;color:#404040;text-decoration:none;font-weight:bold;padding:12px 28px;border-radius:8px">Confirmar meu e-mail</a>
      <p style="margin:24px 0 0;font-size:12px;color:#777;line-height:1.5">O link vale por 24 horas. Se não foi você, ignore esta mensagem.</p>
    </div>
  </div>
</div>`
        })
    });

    if (!resposta.ok) {
        const detalhes = await resposta.text();
        throw new Error(`Falha ao enviar e-mail pelo Brevo (${resposta.status}): ${detalhes}`);
    }

    return await resposta.json(); // { messageId: "..." }
}

module.exports = { enviarEmailConfirmacao };