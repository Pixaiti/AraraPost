create table if not exists usuario(
	idUsuario serial primary key,
    authId char(36) unique not null,
    nome varchar(150) not null,
    email varchar (150) unique not null,
    gitHub varchar(1000),
    linkedIn varchar(1000),
    dataCriacao TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    situacaoUsuario boolean not null,
    cargo varchar(150) not null,
    perfil varchar(1500) not null
);

create table if not exists projeto(
	idProjeto serial primary key,
    tipo varchar(150) not null,
	estagio varchar(150) not null,
    dataPublicacao TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    dataAtualizacao TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    numeroVizualizacoes int not null default 0,
	numeroCurtido int not null default 0,
    visibilidade varchar(20) not null default 'publico',
	situacaoProjeto varchar(30) not null default 'ativo',
    titulo varchar(150) not null,
    descricao text not null,
    capa varchar(1500) not null
);

create table if not exists links_projetos(
    idLink serial primary key,
    idProjeto int not null,
    titulo varchar(150),
    url varchar(1500) not null,

    foreign key (idProjeto) references projeto(idProjeto)
);

create table if not exists arquivos_projetos(
    idArquivo serial primary key,
    idProjeto int not null,
    nomeArquivo varchar(255) not null,
    caminhoArquivo varchar(1500) not null,
    dataEnvio TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    foreign key (idProjeto) references projeto(idProjeto)
);

create table if not exists interacoesMod_Projeto(
    idIntervencao serial primary key,
    idAdmin int not null,
    idProjeto int not null,

    tipoIntervencao varchar(150) not null,
    dataIntervencao TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    justificativa text not null,

    foreign key (idAdmin) references usuario(idUsuario),
    foreign key (idProjeto) references projeto(idProjeto)
);

create table if not exists donoProjeto(
    idUsuario int not null,
    idProjeto int not null,
    cargo varchar(150) not null,
    
	primary key (idUsuario, idProjeto),

	foreign key (idUsuario) references usuario(idUsuario),
    foreign key (idProjeto) references projeto(idProjeto)
);

create table if not exists interacoesUsuario_Projeto(
    idUsuario int not null,
    idProjeto int not null,
    curtida boolean not null default false,
    vizualizacao boolean not null default false,

    primary key (idUsuario, idProjeto),

    foreign key (idUsuario) references usuario(idUsuario),
    foreign key (idProjeto) references projeto(idProjeto)
);

create table if not exists tag(
	idTag serial primary key,
    nomeTag varchar (25) unique not null
);

CREATE TABLE if not exists projeto_tag (
    idProjeto INT NOT NULL,
    idTag INT NOT NULL,

    PRIMARY KEY (idProjeto, idTag),

    FOREIGN KEY (idProjeto) REFERENCES projeto(idProjeto),
    FOREIGN KEY (idTag) REFERENCES tag(idTag)
);

CREATE TABLE if not exists usuario_tag (
    idUsuario INT NOT NULL,
    idTag INT NOT NULL,
    peso DECIMAL(3,1) NOT NULL DEFAULT 0.0,

    PRIMARY KEY (idUsuario, idTag),

    FOREIGN KEY (idUsuario) REFERENCES usuario(idUsuario),
    FOREIGN KEY (idTag) REFERENCES tag(idTag)
);

ALTER TABLE usuario
    ALTER COLUMN situacaoUsuario SET DEFAULT TRUE,
    ALTER COLUMN cargo SET DEFAULT 'user',
    ALTER COLUMN perfil SET DEFAULT '';