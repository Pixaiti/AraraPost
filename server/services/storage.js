// Camada de acesso ao bucket (Neon Object Storage, compatível com S3).
// Fluxo: back-end recebe o arquivo -> envia ao bucket -> monta a URL -> (controller) grava a URL no banco.

const path = require('path');
const dotenv = require('dotenv');
const { randomUUID } = require('crypto');
const {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand
} = require('@aws-sdk/client-s3');

dotenv.config({
    path: path.resolve(__dirname, '../../.env'),
    quiet: true
});

const PASTAS_VALIDAS = ['perfis', 'capas'];
const TAMANHO_MAXIMO = 5 * 1024 * 1024; // 5 MB

// Chaves geradas por nós: <pasta>/<uuid>.<extensão>
const REGEX_CHAVE = /^(perfis|capas)\/[A-Za-z0-9-]{36}\.(jpg|png|webp|gif)$/;

class ErroImagem extends Error {
    constructor(mensagem) {
        super(mensagem);
        this.name = 'ErroImagem';
        this.codigo = 'IMAGEM_INVALIDA';
    }
}

// Descobre o tipo real do arquivo pelos primeiros bytes (não confia no nome nem no mimetype enviados pelo cliente)
function detectarTipoImagem(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

    if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
        return { mime: 'image/png', ext: 'png' };
    }
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return { mime: 'image/jpeg', ext: 'jpg' };
    }
    const cabecalho = buffer.subarray(0, 6).toString('latin1');
    if (cabecalho === 'GIF87a' || cabecalho === 'GIF89a') {
        return { mime: 'image/gif', ext: 'gif' };
    }
    if (
        buffer.subarray(0, 4).toString('latin1') === 'RIFF' &&
        buffer.subarray(8, 12).toString('latin1') === 'WEBP'
    ) {
        return { mime: 'image/webp', ext: 'webp' };
    }
    return null;
}

let clienteS3 = null;

function obterConfig() {
    const endpoint = (process.env.AWS_ENDPOINT_URL_S3 || '').replace(/\/+$/, '');
    const bucket = process.env.S3_BUCKET;

    if (!endpoint || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
        throw new Error('Credenciais do bucket (AWS_*) não encontradas no .env');
    }
    if (!bucket) {
        throw new Error('S3_BUCKET não definido no .env (nome do bucket criado na Neon)');
    }

    return { endpoint, bucket };
}

function obterCliente() {
    if (clienteS3) return clienteS3;

    const { endpoint } = obterConfig();

    clienteS3 = new S3Client({
        endpoint,
        region: process.env.AWS_REGION || 'us-east-2',
        forcePathStyle: true, // a Neon só aceita path-style
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
        }
    });

    return clienteS3;
}

// Base pública da API (usada quando o bucket é privado e o back-end serve as imagens)
function baseApi() {
    return (process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 3000}`)
        .replace(/\/+$/, '');
}

// Prefixo das URLs que gravamos no banco
function prefixoUrl() {
    if (process.env.S3_PUBLIC === 'true') {
        const { endpoint, bucket } = obterConfig();
        return `${endpoint}/${bucket}/`; // bucket "public_read": URL direta do bucket
    }
    return `${baseApi()}/api/arquivos/`; // bucket privado: o back-end lê do bucket e entrega
}

// Cria a URL final que vai para o banco
function montarUrl(chave) {
    return `${prefixoUrl()}${chave}`;
}

// Faz o caminho inverso: da URL guardada no banco para a chave do objeto (ou null se não for nossa)
function chaveDaUrl(url) {
    if (typeof url !== 'string') return null;

    const prefixos = [`${baseApi()}/api/arquivos/`];
    try {
        prefixos.push(prefixoUrl());
    } catch (_) { /* sem config de bucket: só o prefixo da API */ }

    for (const prefixo of prefixos) {
        if (url.startsWith(prefixo)) {
            const chave = url.slice(prefixo.length);
            return REGEX_CHAVE.test(chave) ? chave : null;
        }
    }
    return null;
}

function chaveValida(chave) {
    return REGEX_CHAVE.test(chave);
}

// Envia a imagem ao bucket e devolve { chave, url }
async function enviarImagem(buffer, pasta) {
    if (!PASTAS_VALIDAS.includes(pasta)) {
        throw new Error(`Pasta inválida: ${pasta}`);
    }

    const tipo = detectarTipoImagem(buffer);
    if (!tipo) {
        throw new ErroImagem('Arquivo inválido. Envie uma imagem JPG, PNG, WEBP ou GIF.');
    }
    if (buffer.length > TAMANHO_MAXIMO) {
        throw new ErroImagem('A imagem deve ter no máximo 5 MB.');
    }

    const { bucket } = obterConfig();
    const chave = `${pasta}/${randomUUID()}.${tipo.ext}`;

    await obterCliente().send(new PutObjectCommand({
        Bucket: bucket,
        Key: chave,
        Body: buffer,
        ContentType: tipo.mime,
        CacheControl: 'public, max-age=31536000, immutable' // a chave é única, então o cache é seguro
    }));

    return { chave, url: montarUrl(chave) };
}

// Lê um objeto do bucket (usado pela rota que entrega as imagens)
async function lerObjeto(chave) {
    const { bucket } = obterConfig();

    return obterCliente().send(new GetObjectCommand({
        Bucket: bucket,
        Key: chave
    }));
}

async function removerPorChave(chave) {
    if (!chaveValida(chave)) return;

    const { bucket } = obterConfig();

    await obterCliente().send(new DeleteObjectCommand({
        Bucket: bucket,
        Key: chave
    }));
}

// Remove do bucket a imagem apontada por uma URL do banco. Nunca lança erro:
// falhar ao limpar uma imagem antiga não pode quebrar a operação principal.
async function removerPorUrl(url) {
    try {
        const chave = chaveDaUrl(url);
        if (chave) await removerPorChave(chave);
    } catch (erro) {
        console.error('Aviso: não foi possível remover a imagem antiga do bucket:', erro.message);
    }
}

module.exports = {
    TAMANHO_MAXIMO,
    ErroImagem,
    enviarImagem,
    lerObjeto,
    montarUrl,
    chaveDaUrl,
    chaveValida,
    removerPorChave,
    removerPorUrl
};
