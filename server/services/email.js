const nodemailer = require('nodemailer');

let transporte = null;

function obterTransporte() {
    if (transporte) return transporte;

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        throw new Error('SMTP não configurado (SMTP_HOST, SMTP_USER e SMTP_PASS no .env).');
    }

    const porta = Number(SMTP_PORT) || 587;

    transporte = nodemailer.createTransport({
        host: SMTP_HOST,
        port: porta,
        secure: porta === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS }
    });

    return transporte;
}

async function enviarEmailConfirmacao(para, nome, link) {
    const remetente = process.env.EMAIL_FROM || process.env.SMTP_USER;
    const nomeSeguro = String(nome || '').replace(/[<>&"]/g, '');

    await obterTransporte().sendMail({
        from: `"AraraPost" <${remetente}>`,
        to: para,
        subject: 'Confirme seu e-mail no AraraPost',
        text: `Olá, ${nomeSeguro}!\n\nConfirme seu e-mail para ativar sua conta no AraraPost:\n${link}\n\nO link vale por 24 horas. Se não foi você, ignore esta mensagem.`,
        html: `<div style="background:#F0F8FF;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#404040">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
    <div style="background:#7EFF89;padding:24px;text-align:center;font-size:24px;font-weight:bold;color:#404040">AraraPost</div>
    <div style="padding:28px 24px;text-align:center">
      <h2 style="margin:0 0 12px;font-size:20px">Olá, ${nomeSeguro}!</h2>
      <p style="margin:0 0 24px;line-height:1.5">Falta só um passo para ativar sua conta. Confirme seu e-mail clicando no botão abaixo.</p>
      <a href="${link}" style="display:inline-block;background:#44C4FF;color:#404040;text-decoration:none;font-weight:bold;padding:12px 28px;border-radius:8px">Confirmar meu e-mail</a>
      <p style="margin:24px 0 0;font-size:12px;color:#777;line-height:1.5">O link vale por 24 horas. Se não foi você, ignore esta mensagem.</p>
    </div>
  </div>
</div>`
    });
}

module.exports = { enviarEmailConfirmacao };
