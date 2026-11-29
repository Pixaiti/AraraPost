const cookieParser = require('cookie-parser');
const express = require('express');
const cors = require('cors');
const pool = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);
app.use(cookieParser());

const origensPermitidas = [
    'http://localhost:5173',
    'https://arara-post.vercel.app',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: origensPermitidas,
    credentials: true
}));
app.use(express.json());

const usuarioRoutes = require('./routes/usuarioRoutes');

app.use('/api/usuarios', usuarioRoutes);
app.use('/api/perfil', require('./routes/perfilRoute'));
app.use('/api/arquivos', require('./routes/arquivoRoutes')); // NOVO: entrega as imagens do bucket
app.use('/api/projetos', require('./routes/projetoRoutes')); // NOVO: rotas de projetos

app.get('/', (req, res) => {
    res.send('Servidor AraraPost funcionando!');
});

app.get('/api/health', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT NOW() AS horario, current_database() AS banco'
        );

        res.json({
            servidor: 'Funcionando',
            banco: 'Conectado',
            informacoes: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao consultar o banco:', erro);

        res.status(500).json({
            servidor: 'Funcionando',
            banco: 'Erro na conexão'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});