const dns = require('dns').promises;

const REGEX_EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

// Domínios de e-mail descartável (lista curta; acrescente outros se precisar)
const DOMINIOS_DESCARTAVEIS = new Set([
    'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', '10minutemail.com',
    'tempmail.com', 'temp-mail.org', 'yopmail.com', 'trashmail.com', 'getnada.com',
    'sharklasers.com', 'throwawaymail.com', 'dispostable.com', 'maildrop.cc',
    'fakeinbox.com', 'mintemail.com', 'mohmal.com', 'emailondeck.com'
]);

const TEMPO_DNS_MS = 4000;

function comTimeout(promessa) {
    return Promise.race([
        promessa,
        new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'ETIMEOUT' })), TEMPO_DNS_MS))
    ]);
}

/**
 * Verifica se o e-mail "parece real":
 *  1. formato válido;
 *  2. domínio não é de e-mail descartável;
 *  3. o domínio existe e recebe e-mails (registro MX, ou A como alternativa).
 * Não prova que a caixa existe nem que pertence à pessoa (isso só com e-mail de confirmação).
 * Se o DNS falhar por motivo temporário (timeout/rede), NÃO bloqueia o cadastro.
 *
 * Retorna { valido: boolean, motivo?: string }
 */
async function verificarEmail(email) {
    const texto = String(email || '').trim().toLowerCase();

    if (texto.length > 254 || !REGEX_EMAIL.test(texto)) {
        return { valido: false, motivo: 'Digite um endereço de e-mail válido.' };
    }

    const [local, dominio] = texto.split('@');

    if (local.length > 64) {
        return { valido: false, motivo: 'Digite um endereço de e-mail válido.' };
    }

    if (DOMINIOS_DESCARTAVEIS.has(dominio)) {
        return { valido: false, motivo: 'E-mails temporários não são aceitos.' };
    }

    const inexistente = (erro) => ['ENOTFOUND', 'ENODATA', 'ENOTIMP'].includes(erro.code);

    try {
        const mx = await comTimeout(dns.resolveMx(dominio));
        if (mx && mx.length > 0) return { valido: true };
    } catch (erro) {
        if (!inexistente(erro)) {
            console.warn('Verificação de e-mail ignorada (DNS):', erro.code || erro.message);
            return { valido: true };
        }
    }

    // Sem MX: o padrão SMTP aceita o registro A/AAAA do domínio como destino
    try {
        const a = await comTimeout(dns.resolve4(dominio));
        if (a && a.length > 0) return { valido: true };
    } catch (erro) {
        if (!inexistente(erro)) {
            console.warn('Verificação de e-mail ignorada (DNS):', erro.code || erro.message);
            return { valido: true };
        }
    }

    return { valido: false, motivo: 'Este domínio de e-mail não existe ou não recebe mensagens.' };
}

module.exports = { verificarEmail };
