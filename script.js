/* ================= SISTEMA GLOBAL DE NOTIFICAÇÕES (TOASTS) ================= */
(function () {
    const estilosToast = document.createElement('style');
    estilosToast.textContent = `
        #newastra-toast-container {
            position: fixed;
            top: 22px;
            right: 22px;
            z-index: 999999;
            display: flex;
            flex-direction: column;
            gap: 10px;
            pointer-events: none;
            max-width: 360px;
            width: calc(100vw - 44px);
        }
        .newastra-toast {
            pointer-events: auto;
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: flex-start;
            gap: 12px;
            padding: 14px 16px;
            border-radius: 14px;
            background: #ffffff;
            color: #0f172a;
            border: 1px solid #e2e8f0;
            box-shadow: 0 16px 36px rgba(15, 23, 42, 0.16);
            font-family: inherit;
            font-size: 13px;
            line-height: 1.45;
            transform: translateX(120%);
            opacity: 0;
            transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
        }
        .newastra-toast.show { transform: translateX(0); opacity: 1; }
        .newastra-toast-icon {
            width: 32px; height: 32px; border-radius: 10px;
            display: flex; align-items: center; justify-content: center;
            flex-shrink: 0; font-size: 15px;
        }
        .newastra-toast.sucesso .newastra-toast-icon { background: #dcfce7; color: #16a34a; }
        .newastra-toast.erro .newastra-toast-icon { background: #fee2e2; color: #dc2626; }
        .newastra-toast.info .newastra-toast-icon { background: #eef2ff; color: #29235C; }
        .newastra-toast-body { flex: 1; padding-top: 2px; }
        .newastra-toast-title { display: block; font-weight: 800; font-size: 12px; color: #0f172a; margin-bottom: 2px; }
        .newastra-toast-msg { color: #475569; font-weight: 500; }
        .newastra-toast-close { background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 14px; padding: 2px 4px; }
        .newastra-toast-progress {
            position: absolute; bottom: 0; left: 0; height: 3px; width: 100%;
            transform-origin: left; animation: newastraToastBar 3.6s linear forwards;
        }
        .newastra-toast.sucesso .newastra-toast-progress { background: #16a34a; }
        .newastra-toast.erro .newastra-toast-progress { background: #dc2626; }
        .newastra-toast.info .newastra-toast-progress { background: #4338ca; }
        @keyframes newastraToastBar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
    `;
    document.head.appendChild(estilosToast);

    function classificarMensagem(texto) {
        const t = String(texto || '').toLowerCase();
        if (/(erro|não foi possível|não encontrado|inválido|vazio|preencha|selecione|precisa manter)/.test(t)) {
            return { tipo: 'erro', titulo: 'Atenção', icone: 'fa-solid fa-circle-exclamation' };
        }
        if (/(lembrete|avisado|aguardando)/.test(t)) {
            return { tipo: 'info', titulo: 'Lembrete Ativado', icone: 'fa-solid fa-bell' };
        }
        if (/(carrinho|kit)/.test(t)) {
            return { tipo: 'sucesso', titulo: 'Carrinho Atualizado', icone: 'fa-solid fa-cart-shopping' };
        }
        if (/(favorit)/.test(t)) {
            return { tipo: 'sucesso', titulo: 'Favoritos', icone: 'fa-solid fa-heart' };
        }
        return { tipo: 'sucesso', titulo: 'Tudo certo!', icone: 'fa-solid fa-circle-check' };
    }

    window.mostrarNotificacao = function (mensagem, tipoForcado) {
        let container = document.getElementById('newastra-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'newastra-toast-container';
            document.body.appendChild(container);
        }

        const info = classificarMensagem(mensagem);
        const tipo = tipoForcado || info.tipo;
        const toast = document.createElement('div');
        toast.className = `newastra-toast ${tipo}`;
        toast.innerHTML = `
            <div class="newastra-toast-icon"><i class="${info.icone}"></i></div>
            <div class="newastra-toast-body">
                <strong class="newastra-toast-title">${info.titulo}</strong>
                <div class="newastra-toast-msg">${mensagem}</div>
            </div>
            <button type="button" class="newastra-toast-close">&times;</button>
            <div class="newastra-toast-progress"></div>
        `;

        container.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));

        const fechar = () => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 320);
        };

        toast.querySelector('.newastra-toast-close').addEventListener('click', fechar);
        setTimeout(fechar, 3600);
    };

    window.alert = function (mensagem) {
        window.mostrarNotificacao(mensagem);
    };
})();

// ================= GERENCIADOR DE PERFIL DO USUÁRIO =================
const perfilPadrao = {
    nomeExibicao: 'Lucas Mendes',
    nomeCompleto: 'Lucas Mendes',
    email: 'lucas.mendes@newastra.com',
    telefone: '(15) 99742-8130',
    cpf: '',
    nascimento: '',
    foto: './img/perfil_foto.jpg'
};

function obterPerfilUsuario() {
    const salvo = localStorage.getItem('perfilNewAstra');
    if (salvo) {
        try {
            const parsed = JSON.parse(salvo);
            return { ...perfilPadrao, ...parsed };
        } catch (e) {}
    }

    const loginSalvo = localStorage.getItem('usuarioLogado');
    if (loginSalvo) {
        try {
            const dadosLogin = JSON.parse(loginSalvo);
            if (dadosLogin.nome) {
                return { ...perfilPadrao, nomeExibicao: dadosLogin.nome, nomeCompleto: dadosLogin.nome };
            }
        } catch (e) {}
    }

    return { ...perfilPadrao };
}

function salvarPerfilUsuario(dados) {
    try {
        localStorage.setItem('perfilNewAstra', JSON.stringify(dados));
        localStorage.setItem('usuarioLogado', JSON.stringify({ nome: dados.nomeExibicao, logado: true }));
        return true;
    } catch (e) {
        console.error("Erro ao salvar perfil no localStorage:", e);
        alert("Não foi possível salvar a imagem porque o arquivo é muito grande. Tente uma imagem menor.");
        return false;
    }
}

// Redimensiona a foto escolhida antes de salvar no localStorage (evita estourar o limite de 5MB)
function redimensionarImagemAvatar(file, callback) {
    const leitor = new FileReader();
    leitor.onload = (evento) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const tamanhoMax = 250;
            let largura = img.width;
            let altura = img.height;

            if (largura > altura) {
                if (largura > tamanhoMax) {
                    altura = Math.round((altura * tamanhoMax) / largura);
                    largura = tamanhoMax;
                }
            } else {
                if (altura > tamanhoMax) {
                    largura = Math.round((largura * tamanhoMax) / altura);
                    altura = tamanhoMax;
                }
            }

            canvas.width = largura;
            canvas.height = altura;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, largura, altura);
            callback(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.src = evento.target.result;
    };
    leitor.readAsDataURL(file);
}

// ================= ATUALIZAR CABEÇALHO DA LOJA (TODAS AS PÁGINAS) =================
function atualizarCabecalhoUsuario() {
    const perfil = obterPerfilUsuario();
    const elemNomeUsuario = document.querySelector('.user-name');
    if (elemNomeUsuario && perfil.nomeExibicao) {
        elemNomeUsuario.textContent = perfil.nomeExibicao;
    }

    document.querySelectorAll('.profile-avatar').forEach(linkAvatar => {
        linkAvatar.setAttribute('href', 'perfil.html');
        linkAvatar.setAttribute('title', 'Meu Perfil');
        const imgAvatar = linkAvatar.querySelector('img');
        if (imgAvatar && perfil.foto) {
            imgAvatar.src = perfil.foto;
        }
    });
}

atualizarCabecalhoUsuario();

// ================= DEMAIS FUNCIONALIDADES DA LOJA E PRODUTOS =================
document.addEventListener('DOMContentLoaded', () => {
    const infoBannersMarcas = {
        'todas': {
            tema: 'tema-todas',
            watermark: 'ASTRA',
            selo: '<i class="fa-solid fa-award"></i> CURADORIA OFICIAL NEW ASTRA',
            titulo: 'TODAS AS MARCAS PARCEIRAS',
            desc: 'Do treino pesado na academia às quadras de padel e corridas de rua: navegue por todas as coleções oficiais disponíveis com envio imediato.',
            img: './img/tenis_principal.png'
        },
        'new-astra': {
            tema: 'tema-astra',
            watermark: 'PRO',
            selo: '<i class="fa-solid fa-star"></i> LINHA EXCLUSIVA DA CASA',
            titulo: 'NEW ASTRA PRO PERFORMANCE',
            desc: 'Desenvolvida por especialistas em esporte com tecidos de compressão UV50+, zero transparência, isolamento térmico e máxima ergonomia.',
            img: './img/conjunto_principal.png'
        },
        'adidas': {
            tema: 'tema-adidas',
            watermark: 'ADIDAS',
            selo: '<i class="fa-solid fa-bolt"></i> REVENDEDOR AUTORIZADO',
            titulo: 'ADIDAS URBAN & TRAINING',
            desc: 'Mochilas reforçadas e bolsas duffel impermeáveis projetadas para acompanhar sua rotina entre o trabalho, a academia e as viagens.',
            img: './img/mochila-principal.jpeg'
        },
        'nasa': {
            tema: 'tema-nasa',
            watermark: 'NASA',
            selo: '<i class="fa-solid fa-rocket"></i> EDIÇÃO LIMITADA',
            titulo: 'COLEÇÃO NASA ACTIVE TECH',
            desc: 'Visual streetwear inspirado na exploração espacial combinado com corta-ventos repelentes à água e fones wireless com proteção IPX5.',
            img: './img/jaqueta_principal.png'
        },
        'velocity': {
            tema: 'tema-velocity',
            watermark: 'SPEED',
            selo: '<i class="fa-solid fa-gauge-high"></i> ENGENHARIA DE CORRIDA',
            titulo: 'VELOCITY LAB RUNNING',
            desc: 'Amortecimento responsivo de alto retorno de energia e acessórios ultraleves para você bater seus recordes pessoais no asfalto.',
            img: './img/tenis_principal.png'
        },
        'court-grip': {
            tema: 'tema-court',
            watermark: 'COURT',
            selo: '<i class="fa-solid fa-medal"></i> ALTA TRAÇÃO EM QUADRA',
            titulo: 'COURT & GRIP PRO SERIES',
            desc: 'Equipamentos oficiais em fibra de carbono e microfibra de aderência superior para dominar o padel e o basquete.',
            img: './img/raquete-principal.jpeg'
        }
    };

    // ================= LÓGICA DA PÁGINA DE PROMOÇÕES (promocoes.html) =================
    const gridPromocoesEl = document.getElementById('grid-produtos-promocoes');
    if (gridPromocoesEl) {
        const catalogoPromocoes = [
            {
                slug: 'jaqueta-nasa',
                titulo: 'JAQUETA NASA ACTIVE UNISSEX',
                categoria: 'vestuario',
                subcategoria: 'VESTUÁRIO • CORTA-VENTO',
                precoAntigo: 399.90,
                preco: 279.90,
                desconto: 30,
                parcelas: 'ou 10x de R$ 27,99 sem juros',
                imagem: './img/jaqueta_principal.png'
            },
            {
                slug: 'conjunto-style',
                titulo: 'CONJUNTO STYLE COURT FEMININO',
                categoria: 'vestuario',
                subcategoria: 'MODA FITNESS • UV50+',
                precoAntigo: 199.90,
                preco: 119.90,
                desconto: 40,
                parcelas: 'ou 10x de R$ 11,99 sem juros',
                imagem: './img/conjunto_principal.png'
            },
            {
                slug: 'raquete-pro-padel-x1',
                titulo: 'RAQUETE PRO PADEL X1',
                categoria: 'equipamentos',
                subcategoria: 'PADEL • FIBRA DE CARBONO',
                precoAntigo: 469.90,
                preco: 349.90,
                desconto: 26,
                parcelas: 'ou 10x de R$ 34,99 sem juros',
                imagem: './img/raquete-principal.jpeg'
            },
            {
                slug: 'garrafa-sport-flow',
                titulo: 'GARRAFA SPORT-FLOW THERMAL',
                categoria: 'equipamentos',
                subcategoria: 'HIDRATAÇÃO • AÇO INOX',
                precoAntigo: 149.90,
                preco: 89.90,
                desconto: 40,
                parcelas: 'ou 10x de R$ 8,99 sem juros',
                imagem: './img/garrafa_principal.png'
            },
            {
                slug: 'tenis-velocity',
                titulo: 'TÊNIS VELOCITY MAX PRO',
                categoria: 'vestuario',
                subcategoria: 'CALÇADOS • CORRIDA',
                precoAntigo: 569.90,
                preco: 429.90,
                desconto: 25,
                parcelas: 'ou 10x de R$ 42,99 sem juros',
                imagem: './img/tenis_principal.png'
            },
            {
                slug: 'luva-grip-force',
                titulo: 'LUVA GRIP FORCE TRAINING',
                categoria: 'equipamentos',
                subcategoria: 'ACADEMIA • PROTEÇÃO',
                precoAntigo: 119.90,
                preco: 69.90,
                desconto: 42,
                parcelas: 'ou 10x de R$ 6,99 sem juros',
                imagem: './img/luva_principal.png'
            },
            {
                slug: 'fone-sportbeat',
                titulo: 'FONE SPORTBEAT WIRELESS',
                categoria: 'equipamentos',
                subcategoria: 'ELETRÔNICOS • IPX5',
                precoAntigo: 279.90,
                preco: 189.90,
                desconto: 32,
                parcelas: 'ou 10x de R$ 18,99 sem juros',
                imagem: './img/fone_principal.png'
            },
            {
                slug: 'viseira-speed',
                titulo: 'VISEIRA SPEED PERFORMANCE',
                categoria: 'equipamentos',
                subcategoria: 'CORRIDA & OUTDOOR',
                precoAntigo: 129.90,
                preco: 79.90,
                desconto: 38,
                parcelas: 'ou 10x de R$ 7,99 sem juros',
                imagem: './img/viseira_principal.png'
            }
        ];

        const contadorPromoEl = document.getElementById('contador-promocoes');
        const vazioPromoEl = document.getElementById('vazio-promocoes');
        const inputBuscaPromo = document.getElementById('busca-promocoes');
        const selectOrdenarPromo = document.getElementById('ordenar-promocoes');
        const chipsPromo = document.querySelectorAll('.promo-chip');
        const radiosPromoCat = document.querySelectorAll('input[name="promo-cat"]');
        const radiosPromoDesc = document.querySelectorAll('input[name="promo-desc"]');
        const radiosPromoPreco = document.querySelectorAll('input[name="promo-preco"]');

        function renderizarVitrinePromocoes() {
            const cat = document.querySelector('input[name="promo-cat"]:checked')?.value || 'todos';
            const descMin = Number(document.querySelector('input[name="promo-desc"]:checked')?.value || 0);
            const faixa = document.querySelector('input[name="promo-preco"]:checked')?.value || 'todos';
            const termo = (inputBuscaPromo?.value || '').trim().toLowerCase();
            const ordem = selectOrdenarPromo?.value || 'maior-desconto';

            let filtrados = catalogoPromocoes.filter(p => {
                if (cat !== 'todos' && p.categoria !== cat) return false;
                if (p.desconto < descMin) return false;
                if (faixa === 'ate120' && p.preco > 120) return false;
                if (faixa === '120a250' && (p.preco < 120 || p.preco > 250)) return false;
                if (faixa === 'acima250' && p.preco <= 250) return false;
                if (termo && !p.titulo.toLowerCase().includes(termo) && !p.subcategoria.toLowerCase().includes(termo)) return false;
                return true;
            });

            if (ordem === 'maior-desconto') filtrados.sort((a, b) => b.desconto - a.desconto);
            else if (ordem === 'menor-preco') filtrados.sort((a, b) => a.preco - b.preco);
            else if (ordem === 'maior-preco') filtrados.sort((a, b) => b.preco - a.preco);
            else if (ordem === 'az') filtrados.sort((a, b) => a.titulo.localeCompare(b.titulo));

            if (contadorPromoEl) {
                contadorPromoEl.innerHTML = `Exibindo <strong>${filtrados.length}</strong> ${filtrados.length === 1 ? 'oferta ativa' : 'ofertas ativas'}`;
            }

            if (filtrados.length === 0) {
                gridPromocoesEl.innerHTML = '';
                if (vazioPromoEl) vazioPromoEl.style.display = 'block';
                return;
            }

            if (vazioPromoEl) vazioPromoEl.style.display = 'none';

            gridPromocoesEl.innerHTML = filtrados.map(prod => {
                const economia = prod.precoAntigo - prod.preco;
                return `
                    <article class="card-produto-promo">
                        <div class="topo-card-promo">
                            <span class="badge-desconto-percent">-${prod.desconto}% OFF</span>
                            <span class="tag-economia">Economize ${formatarMoeda(economia)}</span>
                        </div>

                        <a href="produto.html?id=${prod.slug}" class="thumb-promo">
                            <img src="${prod.imagem}" alt="${prod.titulo}">
                        </a>

                        <div>
                            <span class="subcat-promo">${prod.subcategoria}</span>
                            <h3 class="titulo-promo">
                                <a href="produto.html?id=${prod.slug}">${prod.titulo}</a>
                            </h3>
                            <span class="preco-antigo-promo">De ${formatarMoeda(prod.precoAntigo)}</span>
                            <div class="preco-novo-promo">${formatarMoeda(prod.preco)}</div>
                            <span class="parcela-promo">${prod.parcelas}</span>

                            <div class="acoes-promo">
                                <a href="produto.html?id=${prod.slug}" class="btn-detalhes-promo">APROVEITAR OFERTA</a>
                                <button type="button" class="btn-cart-promo" data-slug="${prod.slug}" title="Adicionar ao Carrinho">
                                    <i class="fa-solid fa-cart-plus"></i>
                                </button>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');

            gridPromocoesEl.querySelectorAll('.btn-cart-promo').forEach(btn => {
                btn.addEventListener('click', () => {
                    const prod = catalogoPromocoes.find(p => p.slug === btn.dataset.slug);
                    if (!prod) return;
                    const carrinho = obterCarrinho();
                    const item = carrinho.find(i => i.slug === prod.slug);
                    if (item) item.quantidade += 1;
                    else {
                        carrinho.push({
                            id: Date.now(),
                            slug: prod.slug,
                            nome: prod.titulo,
                            tamanho: 'ÚNICO',
                            preco: prod.preco,
                            imagem: prod.imagem,
                            quantidade: 1
                        });
                    }
                    salvarCarrinho(carrinho);
                    atualizarContadorCarrinho();
                    alert(`${prod.titulo} em promoção adicionado ao carrinho!`);
                });
            });
        }

        function resetarFiltrosPromocoes() {
            document.querySelector('input[name="promo-cat"][value="todos"]').checked = true;
            document.querySelector('input[name="promo-desc"][value="0"]').checked = true;
            document.querySelector('input[name="promo-preco"][value="todos"]').checked = true;
            if (inputBuscaPromo) inputBuscaPromo.value = '';
            chipsPromo.forEach(c => c.classList.toggle('active', c.dataset.filtro === 'todos'));
            renderizarVitrinePromocoes();
        }

        chipsPromo.forEach(chip => {
            chip.addEventListener('click', () => {
                chipsPromo.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                const tipo = chip.dataset.filtro;

                document.querySelector('input[name="promo-cat"][value="todos"]').checked = true;
                document.querySelector('input[name="promo-desc"][value="0"]').checked = true;
                document.querySelector('input[name="promo-preco"][value="todos"]').checked = true;

                if (tipo === 'acima35') {
                    document.querySelector('input[name="promo-desc"][value="35"]').checked = true;
                } else if (tipo === 'ate120') {
                    document.querySelector('input[name="promo-preco"][value="ate120"]').checked = true;
                } else if (tipo === 'vestuario' || tipo === 'equipamentos') {
                    document.querySelector(`input[name="promo-cat"][value="${tipo}"]`).checked = true;
                }
                renderizarVitrinePromocoes();
            });
        });

        radiosPromoCat.forEach(r => r.addEventListener('change', renderizarVitrinePromocoes));
        radiosPromoDesc.forEach(r => r.addEventListener('change', renderizarVitrinePromocoes));
        radiosPromoPreco.forEach(r => r.addEventListener('change', renderizarVitrinePromocoes));
        selectOrdenarPromo?.addEventListener('change', renderizarVitrinePromocoes);
        inputBuscaPromo?.addEventListener('input', renderizarVitrinePromocoes);

        document.getElementById('btn-limpar-promocoes')?.addEventListener('click', resetarFiltrosPromocoes);
        document.getElementById('btn-reset-vazio-promocoes')?.addEventListener('click', resetarFiltrosPromocoes);

        // Botão copiar cupom ASTRA10
        const btnCopiarCupom = document.getElementById('btn-copiar-cupom-promo');
        if (btnCopiarCupom) {
            btnCopiarCupom.addEventListener('click', () => {
                navigator.clipboard.writeText('ASTRA10');
                btnCopiarCupom.innerHTML = '<i class="fa-solid fa-check"></i> CUPOM COPIADO!';
                setTimeout(() => {
                    btnCopiarCupom.innerHTML = '<i class="fa-regular fa-copy"></i> COPIAR CUPOM';
                }, 2500);
            });
        }

        // Cronômetro regressivo da página de promoções
        let tempoPromo = 11 * 3600 + 42 * 60 + 59;
        const elHoras = document.getElementById('promo-horas');
        const elMin = document.getElementById('promo-minutos');
        const elSeg = document.getElementById('promo-segundos');

        setInterval(() => {
            if (tempoPromo <= 0) return;
            tempoPromo--;
            if (elHoras) elHoras.textContent = String(Math.floor(tempoPromo / 3600)).padStart(2, '0');
            if (elMin) elMin.textContent = String(Math.floor((tempoPromo % 3600) / 60)).padStart(2, '0');
            if (elSeg) elSeg.textContent = String(tempoPromo % 60).padStart(2, '0');
        }, 1000);

        // Botões de lembrete do micro calendário
        document.querySelectorAll('.btn-lembrete-evento').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.classList.toggle('ativo');
                if (btn.classList.contains('ativo')) {
                    btn.innerHTML = '<i class="fa-solid fa-bell"></i> Lembrete ativado!';
                    alert(`Lembrete ativado para: ${btn.dataset.evento}. Avisaremos você quando as ofertas começarem!`);
                } else {
                    btn.innerHTML = '<i class="fa-regular fa-bell"></i> Ativar lembrete';
                }
            });
        });

        renderizarVitrinePromocoes();
    }

    // ================= LÓGICA DA PÁGINA ESPORTES EM GERAL (esportes.html) =================
    const gridEsportesEl = document.getElementById('grid-produtos-esportes');
    if (gridEsportesEl) {
        const catalogoEsportes = [
            {
                slug: 'raquete-pro-padel-x1',
                titulo: 'RAQUETE PRO PADEL X1',
                modalidade: 'padel',
                tipo: 'equipamento',
                subcategoria: 'PADEL • FIBRA DE CARBONO',
                badge: 'PRO SERIES',
                badgeCor: 'destaque',
                preco: 349.90,
                parcelas: 'ou 10x de R$ 34,99 sem juros',
                avaliacoes: 31,
                imagem: './img/raquete-principal.jpeg'
            },
            {
                slug: 'bola-basqueteball-elite',
                titulo: 'BOLA BASQUETEBALL ELITE GRIP',
                modalidade: 'basquete',
                tipo: 'equipamento',
                subcategoria: 'BASQUETE • MICROFIBRA',
                badge: 'OFICIAL GRIP',
                badgeCor: 'destaque',
                preco: 159.90,
                parcelas: 'ou 10x de R$ 15,99 sem juros',
                avaliacoes: 29,
                imagem: './img/bola-principal.jpeg'
            },
            {
                slug: 'tenis-velocity',
                titulo: 'TÊNIS VELOCITY MAX PRO',
                modalidade: 'corrida',
                tipo: 'calcado',
                subcategoria: 'CORRIDA • AMORTECIMENTO',
                badge: 'ALTA PERFORMANCE',
                badgeCor: '',
                preco: 429.90,
                parcelas: 'ou 10x de R$ 42,99 sem juros',
                avaliacoes: 63,
                imagem: './img/tenis_principal.png'
            },
            {
                slug: 'conjunto-style',
                titulo: 'CONJUNTO STYLE COURT FEMININO',
                modalidade: 'padel',
                tipo: 'vestuario',
                subcategoria: 'PADEL & TÊNIS • UV50+',
                badge: 'UV50+',
                badgeCor: '',
                preco: 119.90,
                parcelas: 'ou 10x de R$ 11,99 sem juros',
                avaliacoes: 52,
                imagem: './img/conjunto_principal.png'
            },
            {
                slug: 'viseira-speed',
                titulo: 'VISEIRA SPEED PERFORMANCE',
                modalidade: 'outdoor',
                tipo: 'acessorio',
                subcategoria: 'OUTDOOR & CORRIDA • LEVE',
                badge: 'SOLAR',
                badgeCor: '',
                preco: 79.90,
                parcelas: 'ou 10x de R$ 7,99 sem juros',
                avaliacoes: 35,
                imagem: './img/viseira_principal.png'
            },
            {
                slug: 'jaqueta-nasa',
                titulo: 'JAQUETA NASA ACTIVE UNISSEX',
                modalidade: 'outdoor',
                tipo: 'vestuario',
                subcategoria: 'OUTDOOR • CORTA-VENTO',
                badge: 'REPELENTE À ÁGUA',
                badgeCor: '',
                preco: 279.90,
                parcelas: 'ou 10x de R$ 27,99 sem juros',
                avaliacoes: 64,
                imagem: './img/jaqueta_principal.png'
            },
            {
                slug: 'fone-sportbeat',
                titulo: 'FONE SPORTBEAT WIRELESS',
                modalidade: 'corrida',
                tipo: 'acessorio',
                subcategoria: 'CORRIDA • PROVA DE SUOR',
                badge: 'IPX5',
                badgeCor: 'destaque',
                preco: 189.90,
                parcelas: 'ou 10x de R$ 18,99 sem juros',
                avaliacoes: 41,
                imagem: './img/fone_principal.png'
            },
            {
                slug: 'garrafa-sport-flow',
                titulo: 'GARRAFA SPORT-FLOW THERMAL',
                modalidade: 'outdoor',
                tipo: 'acessorio',
                subcategoria: 'HIDRATAÇÃO • AÇO INOX',
                badge: '24H GELADA',
                badgeCor: '',
                preco: 89.90,
                parcelas: 'ou 10x de R$ 8,99 sem juros',
                avaliacoes: 45,
                imagem: './img/garrafa_principal.png'
            },
            {
                slug: 'bolsa-active',
                titulo: 'BOLSA ACTIVE RUNNER DUFFEL',
                modalidade: 'basquete',
                tipo: 'acessorio',
                subcategoria: 'QUADRA & VIAGEM • 70L',
                badge: 'IMPERMEÁVEL',
                badgeCor: '',
                preco: 229.90,
                parcelas: 'ou 10x de R$ 22,99 sem juros',
                avaliacoes: 37,
                imagem: './img/bolsa_principal.jpg'
            }
        ];

        const contadorSportsEl = document.getElementById('contador-esportes');
        const vazioSportsEl = document.getElementById('vazio-esportes');
        const inputBuscaSports = document.getElementById('busca-esportes');
        const selectOrdenarSports = document.getElementById('ordenar-esportes');
        const checkFavSports = document.getElementById('check-fav-esportes');
        const chipsEsporte = document.querySelectorAll('.esporte-chip');
        const cardsHeroEsporte = document.querySelectorAll('.card-modalidade-hero');
        const radiosSportsMod = document.querySelectorAll('input[name="sports-mod"]');
        const radiosSportsTipo = document.querySelectorAll('input[name="sports-tipo"]');
        const radiosSportsPreco = document.querySelectorAll('input[name="sports-preco"]');

        function obterFavsSports() {
            try {
                return JSON.parse(localStorage.getItem('favoritosNewAstra')) || [];
            } catch (e) {
                return [];
            }
        }

        function salvarFavsSports(lista) {
            localStorage.setItem('favoritosNewAstra', JSON.stringify(lista));
        }

        function renderizarVitrineEsportes() {
            const mod = document.querySelector('input[name="sports-mod"]:checked')?.value || 'todos';
            const tipo = document.querySelector('input[name="sports-tipo"]:checked')?.value || 'todos';
            const faixa = document.querySelector('input[name="sports-preco"]:checked')?.value || 'todos';
            const termo = (inputBuscaSports?.value || '').trim().toLowerCase();
            const ordem = selectOrdenarSports?.value || 'destaque';
            const soFav = checkFavSports?.checked || false;
            const favs = obterFavsSports();

            let filtrados = catalogoEsportes.filter(p => {
                if (mod !== 'todos' && p.modalidade !== mod) return false;
                if (tipo !== 'todos' && p.tipo !== tipo) return false;
                if (faixa === 'ate150' && p.preco > 150) return false;
                if (faixa === '150a300' && (p.preco < 150 || p.preco > 300)) return false;
                if (faixa === 'acima300' && p.preco <= 300) return false;
                if (termo && !p.titulo.toLowerCase().includes(termo) && !p.subcategoria.toLowerCase().includes(termo)) return false;
                if (soFav && !favs.includes(p.slug)) return false;
                return true;
            });

            if (ordem === 'menor-preco') filtrados.sort((a, b) => a.preco - b.preco);
            else if (ordem === 'maior-preco') filtrados.sort((a, b) => b.preco - a.preco);
            else if (ordem === 'az') filtrados.sort((a, b) => a.titulo.localeCompare(b.titulo));

            if (contadorSportsEl) {
                contadorSportsEl.innerHTML = `Exibindo <strong>${filtrados.length}</strong> ${filtrados.length === 1 ? 'artigo esportivo' : 'artigos esportivos'}`;
            }

            if (filtrados.length === 0) {
                gridEsportesEl.innerHTML = '';
                if (vazioSportsEl) vazioSportsEl.style.display = 'block';
                return;
            }

            if (vazioSportsEl) vazioSportsEl.style.display = 'none';

            gridEsportesEl.innerHTML = filtrados.map(prod => {
                const isFav = favs.includes(prod.slug);
                return `
                    <article class="card-produto-sports">
                        <div class="topo-card-sports">
                            <span class="tag-sports-card ${prod.badgeCor}">${prod.badge}</span>
                            <button type="button" class="btn-fav-sports ${isFav ? 'favoritado' : ''}" data-slug="${prod.slug}" title="Favoritar">
                                <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                            </button>
                        </div>

                        <a href="produto.html?id=${prod.slug}" class="thumb-sports">
                            <img src="${prod.imagem}" alt="${prod.titulo}">
                        </a>

                        <div>
                            <span class="subcat-sports">${prod.subcategoria}</span>
                            <h3 class="titulo-sports">
                                <a href="produto.html?id=${prod.slug}">${prod.titulo}</a>
                            </h3>
                            <div class="rating-sports">★★★★★ <span>(${prod.avaliacoes})</span></div>
                            <div class="preco-sports">${formatarMoeda(prod.preco)}</div>
                            <span class="parcela-sports">${prod.parcelas}</span>

                            <div class="acoes-sports">
                                <a href="produto.html?id=${prod.slug}" class="btn-detalhes-sports">VER DETALHES</a>
                                <button type="button" class="btn-cart-sports" data-slug="${prod.slug}" title="Adicionar ao Carrinho">
                                    <i class="fa-solid fa-cart-plus"></i>
                                </button>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');

            gridEsportesEl.querySelectorAll('.btn-fav-sports').forEach(btn => {
                btn.addEventListener('click', () => {
                    const slug = btn.dataset.slug;
                    let lista = obterFavsSports();
                    lista = lista.includes(slug) ? lista.filter(f => f !== slug) : [...lista, slug];
                    salvarFavsSports(lista);
                    renderizarVitrineEsportes();
                });
            });

            gridEsportesEl.querySelectorAll('.btn-cart-sports').forEach(btn => {
                btn.addEventListener('click', () => {
                    const prod = catalogoEsportes.find(p => p.slug === btn.dataset.slug);
                    if (!prod) return;
                    const carrinho = obterCarrinho();
                    const item = carrinho.find(i => i.slug === prod.slug);
                    if (item) item.quantidade += 1;
                    else {
                        carrinho.push({
                            id: Date.now(),
                            slug: prod.slug,
                            nome: prod.titulo,
                            tamanho: 'ÚNICO',
                            preco: prod.preco,
                            imagem: prod.imagem,
                            quantidade: 1
                        });
                    }
                    salvarCarrinho(carrinho);
                    atualizarContadorCarrinho();
                    alert(`${prod.titulo} adicionado ao carrinho!`);
                });
            });
        }

        function selecionarEsporte(modalidade) {
            chipsEsporte.forEach(c => c.classList.toggle('active', c.dataset.esporte === modalidade));
            const radio = document.querySelector(`input[name="sports-mod"][value="${modalidade}"]`);
            if (radio) radio.checked = true;
            renderizarVitrineEsportes();
        }

        chipsEsporte.forEach(chip => {
            chip.addEventListener('click', () => selecionarEsporte(chip.dataset.esporte));
        });

        cardsHeroEsporte.forEach(card => {
            card.addEventListener('click', () => {
                selecionarEsporte(card.dataset.esporte);
                document.getElementById('vitrine-esportes')?.scrollIntoView({ behavior: 'smooth' });
            });
        });

        radiosSportsMod.forEach(r => r.addEventListener('change', () => selecionarEsporte(r.value)));
        radiosSportsTipo.forEach(r => r.addEventListener('change', renderizarVitrineEsportes));
        radiosSportsPreco.forEach(r => r.addEventListener('change', renderizarVitrineEsportes));
        selectOrdenarSports?.addEventListener('change', renderizarVitrineEsportes);
        inputBuscaSports?.addEventListener('input', renderizarVitrineEsportes);
        checkFavSports?.addEventListener('change', renderizarVitrineEsportes);

        function resetarFiltrosEsportes() {
            const rMod = document.querySelector('input[name="sports-mod"][value="todos"]');
            const rTipo = document.querySelector('input[name="sports-tipo"][value="todos"]');
            const rPreco = document.querySelector('input[name="sports-preco"][value="todos"]');
            if (rMod) rMod.checked = true;
            if (rTipo) rTipo.checked = true;
            if (rPreco) rPreco.checked = true;
            if (inputBuscaSports) inputBuscaSports.value = '';
            if (checkFavSports) checkFavSports.checked = false;
            chipsEsporte.forEach(c => c.classList.toggle('active', c.dataset.esporte === 'todos'));
            renderizarVitrineEsportes();
        }

        document.getElementById('btn-limpar-esportes')?.addEventListener('click', resetarFiltrosEsportes);
        document.getElementById('btn-reset-vazio-esportes')?.addEventListener('click', resetarFiltrosEsportes);

        document.getElementById('btn-fav-esportes')?.addEventListener('click', (e) => {
            e.preventDefault();
            if (checkFavSports) {
                checkFavSports.checked = !checkFavSports.checked;
                renderizarVitrineEsportes();
                document.getElementById('vitrine-esportes')?.scrollIntoView({ behavior: 'smooth' });
            }
        });

        renderizarVitrineEsportes();
    }

    atualizarCabecalhoUsuario();

    // BANCO DE DADOS DOS PRODUTOS
    const dbProdutos = {
        'raquete-pro-padel-x1': {
            titulo: "RAQUETE PRO PADEL X1",
            preco: "R$ 349,90",
            precoNum: 349.90,
            parcelas: "ou 10x de R$ 34,99 sem juros",
            descricao: "Projetada para jogadores que exigem o máximo em quadra, a Raquete Pro Padel X1 combina estrutura leve em fibra de carbono com núcleo EVA Soft. Proporciona o equilíbrio ideal entre potência e controle, minimizando as vibrações para proteger suas articrações em partidas intensas.",
            categoria: "HOME > ESPORTES > PADEL > RAQUETES > RAQUETE PRO PADEL X1",
            imgPrincipal: "./img/raquete-principal.jpeg",
            thumbs: ["./img/raquete-1.jpeg", "./img/raquete-2.jpeg", "./img/raquete-3.jpeg", "./img/raquete-4.jpeg", "./img/raquete-principal.jpeg"],
            avaliacoes: [
                { nome: "Maria Silva", texto: "Raquete excelente! Leve, resistente e com ótimo controle.", nota: 5 }
            ]
        },
        'garrafa-sport-flow': {
            titulo: "GARRAFA SPORT-FLOW THERMAL",
            preco: "R$ 89,90",
            precoNum: 89.90,
            parcelas: "ou 10x de R$ 8,99 sem juros",
            descricao: "Construída com parede dupla de aço inoxidável e isolamento a vácuo, a Garrafa Sport-Flow Thermal conserva bebidas geladas por até 24 horas. Possui tampa hermética antivazamento e bocal de fluxo rápido, perfeita para garantir sua hidratação durante treinos pesados.",
            categoria: "HOME > ESPORTES > HIDRATAÇÃO > GARRAFAS > GARRAFA SPORT-FLOW THERMAL",
            imgPrincipal: "./img/garrafa_principal.png",
            thumbs: ["./img/garrafa_principal.png", "./img/garrafa-2.jpg", "./img/garrafa-3.jpg", "./img/garrafa-4.jpg", "./img/garrafa-5.jpg"],
            avaliacoes: [
                { nome: "Ana Souza", texto: "Linda garrafa e mantém a água gelada por bastante tempo.", nota: 5 }
            ]
        },
        'bola-basqueteball-elite': {
            titulo: "BOLA BASQUETEBALL ELITE GRIP",
            preco: "R$ 159,90",
            precoNum: 159.90,
            parcelas: "ou 10x de R$ 15,99 sem juros",
            descricao: "A Bola Basqueteball Elite Grip apresenta revestimento em microfibra com canais profundos que otimizam o controle e a aderência das mãos. Desenvolvida para alta durabilidade e quique preciso, garante performance consistente tanto em quadras internas quanto no streetball.",
            categoria: "HOME > ESPORTES > BASQUETE > BOLA BASQUETEBALL ELITE GRIP",
            imgPrincipal: "./img/bola-principal.jpeg",
            thumbs: ["./img/bola-principal.jpeg", "./img/bola-1.jpeg", "./img/bola-2.jpeg", "./img/bola-3.jpeg", "./img/bola-4.jpeg"],
            avaliacoes: [
                { nome: "Carlos M.", texto: "Ótimo quique e facilidade de pegada.", nota: 5 }
            ]
        },
        'tenis-velocity': {
            titulo: "TÊNIS VELOCITY MAX PRO",
            preco: "R$ 429,90",
            precoNum: 429.90,
            parcelas: "ou 10x de R$ 42,99 sem juros",
            descricao: "O Tênis Velocity Max Pro conta com tecnologia de amortecimento responsivo de alta absorção de impacto e cabedal em tecido respirável. Oferece encaixe anatômico, estabilidade nas pisadas e máxima leveza para suas corridas e treinos funcionais.",
            categoria: "HOME > ESPORTES > CALÇADOS > TÊNIS ESPORTIVOS > TÊNIS VELOCITY MAX PRO",
            imgPrincipal: "./img/tenis_principal.png",
            thumbs: ["./img/tenis_principal.png", "./img/tenis-2.png", "./img/tenis-3.png", "./img/tenis-4.png", "./img/tenis-5.png"],
            avaliacoes: [
                { nome: "Maria Silva", texto: "Tênis excelente! Leve, resistente e com ótimo amortecimento.", nota: 5 },
                { nome: "João Pereira", texto: "Melhorou muito meu desempenho nas partidas. Recomendo!", nota: 5 }
            ]
        },
        'conjunto-style': {
            titulo: "CONJUNTO STYLE COURT FEMININO",
            preco: "R$ 119,90",
            precoNum: 119.90,
            parcelas: "ou 10x de R$ 11,99 sem juros",
            descricao: "Unindo sofisticação e funcionalidade, o Conjunto Style Court Feminino é confeccionado em tecido tecnológico com proteção UV50+ e secagem rápida. Seu design moderno garante total liberdade de movimento e ajuste firme ao corpo sem comprimir em excesso.",
            categoria: "HOME > ESPORTES > VESTUÁRIO > FEMININO > CONJUNTO STYLE COURT FEMININO",
            imgPrincipal: "./img/conjunto_principal.png",
            thumbs: ["./img/conjunto_principal.png", "./img/conjunto-2.png", "./img/conjunto-3.png", "./img/conjunto-4.png", "./img/conjunto-5.png"],
            avaliacoes: [
                { nome: "Larissa M.", texto: "Conjunto muito bonito e confortável! Vestiu perfeitamente!", nota: 5 }
            ]
        },
        'bolsa-active': {
            titulo: "BOLSA ACTIVE RUNNER DUFFEL",
            preco: "R$ 229,90",
            precoNum: 229.90,
            parcelas: "ou 10x de R$ 22,99 sem juros",
            descricao: "Compacta por fora e espaçosa por dentro, a Bolsa Active Runner Duffel possui compartimento exclusivo e ventilado para calçados, bolsos organizadores e material impermeável. A escolha ideal para organizar suas roupas de treino e acessórios do dia a dia.",
            categoria: "HOME > ESPORTES > ACESSÓRIOS > BOLSAS > ACTIVE RUNNER DUFFEL",
            imgPrincipal: "./img/bolsa_principal.jpg",
            thumbs: ["./img/bolsa_principal.jpg", "./img/bag-2.png", "./img/bag-3.png", "./img/bag-4.png", "./img/bag-5.png"],
            avaliacoes: [
                { nome: "Mariana C.", texto: "Bolsa linda, espaçosa e muito confortável de carregar. Recomendo!", nota: 5 }
            ]
        },
        'mochila-adidas-urban': {
            titulo: "MOCHILA ADIDAS URBAN SPORT",
            preco: "R$ 299,90",
            precoNum: 299.90,
            parcelas: "ou 10x de R$ 29,99 sem juros",
            descricao: "Versátil para a rotina urbana e esportiva, a Mochila Adidas Urban Sport traz divisória acolchoada para notebook, alças ajustáveis com tecnologia de alívio de peso e base reforçada contra desgaste. Praticidade e durabilidade para acompanhar seu ritmo.",
            categoria: "HOME > ESPORTES > ACESSÓRIOS > MOCHILA ADIDAS URBAN SPORT",
            imgPrincipal: "./img/mochila-principal.jpeg",
            thumbs: ["./img/mochila-principal.jpeg", "./img/mochila-1.jpeg", "./img/mochila-2.jpeg", "./img/mochila-3.jpeg", "./img/mochila-4.jpeg"],
            avaliacoes: [
                { nome: "Felipe T.", texto: "Excelente acabamento e super espaçosa.", nota: 5 }
            ]
        },
        'legging-motion-fit': {
            titulo: "LEGGING MOTION FIT FEMININA",
            preco: "R$ 149,90",
            precoNum: 149.90,
            parcelas: "ou 10x de R$ 14,99 sem juros",
            descricao: "Desenvolvida em poliamida de alta gramatura, a Legging Motion Fit garante zero transparência mesmo em agachamentos intensos. Seu cós alto modela a cintura com firmeza, enquanto o tecido de toque frio auxilia na regulação térmica corporal.",
            categoria: "HOME > ESPORTES > VESTUÁRIO > LEGGING MOTION FIT FEMININA",
            imgPrincipal: "./img/calça_principal.png",
            thumbs: ["./img/calça_principal.png", "./img/calça-1.png", "./img/calça-2.png", "./img/calça-3.png", "./img/calça-4.png"],
            avaliacoes: [
                { nome: "Beatriz L.", texto: "Cós firme e não fica transparente.", nota: 5 }
            ]
        },
        'luva-grip-force': {
            titulo: "LUVA GRIP FORCE TRAINING",
            preco: "R$ 69,90",
            precoNum: 69.90,
            parcelas: "ou 10x de R$ 6,99 sem juros",
            descricao: "Proteja suas mãos contra calos e lesões com a Luva Grip Force Training. Possui palma acolchoada com textura antiderrapante para firmeza nas pegadas, dorsos respiráveis em mesh e fechamento em velcro para um ajuste seguro ao pulso.",
            categoria: "HOME > ESPORTES > ACESSÓRIOS > LUVA GRIP FORCE TRAINING",
            imgPrincipal: "./img/luva_principal.png",
            thumbs: ["./img/luva_principal.png", "./img/luva-2.png", "./img/luva-3.png", "./img/luva-4.png", "./img/luva-5.png"],
            avaliacoes: [
                { nome: "Diego F.", texto: "Confortável e evita calos no treino pesado.", nota: 5 }
            ]
        },
        'jaqueta-nasa': {
            titulo: "JAQUETA NASA ACTIVE UNISSEX",
            preco: "R$ 279,90",
            precoNum: 279.90,
            parcelas: "ou 10x de R$ 27,99 sem juros",
            descricao: "Com visual streetwear e funcionalidade esportiva, a Jaqueta NASA Active é confeccionada em tecido corta-vento leve e resistente à água. Apresenta capuz ajustável, bolsos funcionais e forro interno macio para proteger você nos dias frios e chuvosos.",
            categoria: "HOME > ESPORTES > VESTUÁRIO > UNISSEX > JAQUETA NASA",
            imgPrincipal: "./img/jaqueta_principal.png",
            thumbs: ["./img/jaqueta_principal.png", "./img/jaqueta_nasa-2.jpg", "./img/jaqueta_nasa-3.jpg", "./img/jaqueta_nasa-4.jpg", "./img/jaqueta_nasa-5.jpg"],
            avaliacoes: [
                { nome: "Lucas M.", texto: "Muito confortável e quentinha. Ótimo acabamento!", nota: 5 }
            ]
        },
        'fone-sportbeat': {
            titulo: "FONE SPORTBEAT WIRELESS",
            preco: "R$ 189,90",
            precoNum: 189.90,
            parcelas: "ou 10x de R$ 18,99 sem juros",
            descricao: "Projetado para resistir ao suor e a treinos intensos (certificação IPX5), o Fone Sportbeat entrega áudio HD com graves encorpados e conexão Bluetooth 5.3 ultraestável. Suas hastes ergonômicas de silicone garantem que ele não caia durante corridas.",
            categoria: "HOME > ESPORTES > ACESSÓRIOS > ELETRÔNICOS > FONE SPORTBEAT",
            imgPrincipal: "./img/fone_principal.png",
            thumbs: ["./img/fone_principal.png", "./img/fone-2.png", "./img/fone-3.png", "./img/fone-4.png", "./img/fone-5.png"],
            avaliacoes: [
                { nome: "Pedro A.", texto: "Não cai da orelha na corrida. Bateria dura muito!", nota: 5 }
            ]
        },
        'viseira-speed': {
            titulo: "VISEIRA SPEED PERFORMANCE",
            preco: "R$ 79,90",
            precoNum: 79.90,
            parcelas: "ou 10x de R$ 7,99 sem juros",
            descricao: "Ideal para esportes ao ar livre como corrida e tênis, a Viseira Speed conta com aba curvada para proteção contra raios solares e faixa interna atoalhada para absorção contínua do suor. Leve, ajustável e ultra-respirável.",
            categoria: "HOME > ESPORTES > ACESSÓRIOS > VISEIRA SPEED",
            imgPrincipal: "./img/viseira_principal.png",
            thumbs: ["./img/viseira_principal.png", "./img/viseira-2.png", "./img/viseira-3.png", "./img/viseira-4.png", "./img/viseira-5.png"],
            avaliacoes: [
                { nome: "Camila R.", texto: "Leve e absorve muito bem o suor.", nota: 5 }
            ]
        }
    };

    dbProdutos['raquete-padel'] = dbProdutos['raquete-pro-padel-x1'];
    dbProdutos['garrafa-sport'] = dbProdutos['garrafa-sport-flow'];

    // CARREGAR DETALHES DO PRODUTO PELA URL
    const params = new URLSearchParams(window.location.search);
    const rawId = params.get('id');
    let produtoId = rawId ? rawId.trim().toLowerCase() : null;

    const elemTitulo = document.getElementById('prodTitulo');
    if (elemTitulo) {
        if (!produtoId || !dbProdutos[produtoId]) {
            produtoId = 'raquete-pro-padel-x1';
        }

        const prod = dbProdutos[produtoId];
        document.title = `${prod.titulo} - New Astra`;

        const elemPreco = document.getElementById('prodPreco');
        const elemParcelas = document.getElementById('prodParcelas');
        const elemDesc = document.getElementById('prodDescricao');
        const elemImg = document.getElementById('prodImgPrincipal');
        const elemCat = document.getElementById('prodCategoria');

        elemTitulo.textContent = prod.titulo;
        if (elemPreco) elemPreco.textContent = prod.preco;
        if (elemParcelas) elemParcelas.textContent = prod.parcelas;
        if (elemDesc) elemDesc.textContent = prod.descricao;
        if (elemImg) {
            elemImg.src = prod.imgPrincipal;
            elemImg.alt = prod.titulo;
        }
        if (elemCat) elemCat.textContent = prod.categoria;

        const containerThumbs = document.getElementById('containerThumbs');
        if (containerThumbs && prod.thumbs) {
            containerThumbs.innerHTML = prod.thumbs.map((thumb, index) => `
                <img src="${thumb}" class="thumb-img ${index === 0 ? 'active' : ''}" alt="Miniatura ${index + 1}">
            `).join('');

            const thumbsElementos = containerThumbs.querySelectorAll('.thumb-img');
            thumbsElementos.forEach(thumb => {
                thumb.addEventListener('click', () => {
                    if (elemImg) elemImg.src = thumb.src;
                    thumbsElementos.forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                });
            });
        }

        // Botões "Comprar Agora" e "Adicionar" na página do produto
        const btnAddCart = document.querySelector('.btn-cart');
        const btnBuyNow = document.querySelector('.btn-buy');
        const inputQtdProd = document.querySelector('.quantity-selector-box input[type="number"]');

        function adicionarProdutoAtualAoCarrinho(irParaCarrinho) {
            const qtd = inputQtdProd ? Math.max(1, parseInt(inputQtdProd.value) || 1) : 1;
            const lista = obterCarrinho();
            const existente = lista.find(item => item.slug === produtoId);

            if (existente) {
                existente.quantidade += qtd;
            } else {
                lista.push({
                    id: Date.now(),
                    slug: produtoId,
                    nome: prod.titulo,
                    tamanho: "ÚNICO",
                    preco: prod.precoNum,
                    imagem: prod.imgPrincipal,
                    quantidade: qtd
                });
            }

            salvarCarrinho(lista);
            atualizarContadorCarrinho();

            if (irParaCarrinho) {
                mostrarNotificacao(`${prod.titulo} (${qtd}x) adicionado! Indo para o carrinho...`, 'sucesso');
                setTimeout(() => { window.location.href = "carrinho.html"; }, 900);
            } else {
                mostrarNotificacao(`${prod.titulo} (${qtd}x) adicionado ao carrinho!`, 'sucesso');
            }
        }

        if (btnAddCart) {
            btnAddCart.addEventListener('click', () => adicionarProdutoAtualAoCarrinho(false));
        }
        if (btnBuyNow) {
            btnBuyNow.addEventListener('click', () => adicionarProdutoAtualAoCarrinho(true));
        }

        // Botão "Adicionar aos Favoritos" na página do produto (produto.html)
        const btnFavProduto = document.querySelector(
            '#btnFavoritoProduto, .btn-favorito-produto, .btn-fav-produto, .btn-wishlist, [data-action="favoritar"]'
        ) || Array.from(document.querySelectorAll('button, a')).find(el =>
            !el.closest('header, nav, .top-header') && /favorit/i.test(el.textContent || el.title || '')
        );

        if (btnFavProduto) {
            const STORAGE_FAV = 'newastra_favoritos';

            function atualizarEstadoBotaoProduto() {
                const favs = JSON.parse(localStorage.getItem(STORAGE_FAV) || '[]');
                const jaSalvo = favs.some(f => f.nome === prod.titulo);
                btnFavProduto.classList.toggle('favoritado', jaSalvo);

                const icone = btnFavProduto.querySelector('i');
                if (icone) {
                    icone.classList.toggle('fa-solid', jaSalvo);
                    icone.classList.toggle('fa-regular', !jaSalvo);
                    icone.style.color = jaSalvo ? '#ef4444' : '';
                }

                if (btnFavProduto.textContent.trim().length > 0) {
                    btnFavProduto.innerHTML = jaSalvo
                        ? '<i class="fa-solid fa-heart" style="color:#ef4444;"></i> SALVO NOS FAVORITOS'
                        : '<i class="fa-regular fa-heart"></i> ADICIONAR AOS FAVORITOS';
                }
            }

            atualizarEstadoBotaoProduto();

            btnFavProduto.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopImmediatePropagation();

                let favs = JSON.parse(localStorage.getItem(STORAGE_FAV) || '[]');
                const idx = favs.findIndex(f => f.nome === prod.titulo);

                if (idx > -1) {
                    favs.splice(idx, 1);
                } else {
                    favs.push({
                        id: `produto.html?id=${produtoId}|${prod.titulo}`,
                        nome: prod.titulo,
                        href: `produto.html?id=${produtoId}`,
                        imagem: prod.imgPrincipal,
                        preco: prod.precoNum,
                        categoria: (prod.categoria.split('>')[2] || 'PRODUTO').trim()
                    });
                }

                localStorage.setItem(STORAGE_FAV, JSON.stringify(favs));
                localStorage.setItem('favoritosNewAstra', JSON.stringify(
                    favs.map(item => (item.href.match(/id=([^&]+)/) || [null, item.nome])[1])
                ));

                atualizarEstadoBotaoProduto();

                if (idx === -1) {
                    mostrarNotificacao(`${prod.titulo} salvo nos seus favoritos!`, 'sucesso');
                }
            }, true);
        }
    }

    // AVALIAÇÕES E LOCALSTORAGE
    function carregarAvaliacoes(prodId) {
        const chave = `avaliacoes_${prodId}`;
        try {
            const salvas = localStorage.getItem(chave);
            if (salvas !== null) {
                const avaliacoes = JSON.parse(salvas);
                if (Array.isArray(avaliacoes)) return avaliacoes;
            }
        } catch (erro) {
            console.error("Erro ao carregar avaliações:", erro);
        }
        return (dbProdutos[prodId] && dbProdutos[prodId].avaliacoes) ? dbProdutos[prodId].avaliacoes : [];
    }

    function salvarAvaliacoes(prodId, avaliacoes) {
        const chave = `avaliacoes_${prodId}`;
        try {
            localStorage.setItem(chave, JSON.stringify(avaliacoes));
            return true;
        } catch (erro) {
            console.error("Erro ao salvar avaliações:", erro);
            alert("Não foi possível salvar a avaliação.");
            return false;
        }
    }

    const listaAvaliacoes = document.getElementById('containerAvaliacoes');

    function renderizarAvaliacoes() {
        if (!listaAvaliacoes || !produtoId || !dbProdutos[produtoId]) return;
        const avaliacoes = carregarAvaliacoes(produtoId);
        listaAvaliacoes.replaceChildren();

        if (avaliacoes.length === 0) {
            const mensagem = document.createElement('p');
            mensagem.className = 'sem-avaliacoes';
            mensagem.style.fontSize = '13px';
            mensagem.style.color = '#64748b';
            mensagem.textContent = 'Ainda não há avaliações para este produto.';
            listaAvaliacoes.appendChild(mensagem);
            return;
        }

        avaliacoes.forEach((avaliacao, indice) => {
            const item = document.createElement('div');
            item.className = 'review-item';

            const avatar = document.createElement('div');
            avatar.className = 'review-avatar';
            avatar.textContent = (avaliacao.nome || '?').charAt(0).toUpperCase();

            const conteudo = document.createElement('div');
            conteudo.className = 'review-content';

            const cabecalho = document.createElement('div');
            cabecalho.className = 'review-header';

            const nome = document.createElement('div');
            nome.className = 'review-name';
            nome.textContent = avaliacao.nome || 'Usuário';

            const estrelas = document.createElement('div');
            estrelas.className = 'review-stars';
            const nota = Math.min(5, Math.max(1, Number(avaliacao.nota) || 5));
            estrelas.textContent = '★'.repeat(nota) + '☆'.repeat(5 - nota);

            const comentario = document.createElement('div');
            comentario.className = 'review-text';
            comentario.textContent = avaliacao.texto || '';

            const botaoExcluir = document.createElement('button');
            botaoExcluir.type = 'button';
            botaoExcluir.className = 'btn-excluir-avaliacao';
            botaoExcluir.title = 'Excluir avaliação';
            botaoExcluir.innerHTML = '<i class="fa-solid fa-trash"></i>';

            botaoExcluir.addEventListener('click', () => {
                excluirAvaliacao(indice);
            });

            cabecalho.append(nome, estrelas);
            conteudo.append(cabecalho, comentario, botaoExcluir);
            item.append(avatar, conteudo);
            listaAvaliacoes.appendChild(item);
        });
    }

    function excluirAvaliacao(indice) {
        if (!produtoId || !dbProdutos[produtoId]) return;
        if (!confirm('Tem certeza de que deseja excluir esta avaliação?')) return;
        const avaliacoes = carregarAvaliacoes(produtoId);
        if (indice < 0 || indice >= avaliacoes.length) return;

        avaliacoes.splice(indice, 1);
        if (salvarAvaliacoes(produtoId, avaliacoes)) {
            renderizarAvaliacoes();
        }
    }

    // ESTRELAS DO FORMULÁRIO
    let notaSelecionada = 5;
    const estrelasContainer = document.getElementById('starRatingInput');

    function atualizarEstrelas(nota) {
        if (!estrelasContainer) return;
        const estrelas = estrelasContainer.querySelectorAll('.star');
        estrelas.forEach(estrela => {
            const valor = Number(estrela.dataset.value);
            if (valor <= nota) {
                estrela.classList.add('active');
            } else {
                estrela.classList.remove('active');
            }
        });
    }

    if (estrelasContainer) {
        const estrelas = estrelasContainer.querySelectorAll('.star');
        estrelas.forEach(estrela => {
            estrela.style.cursor = 'pointer';
            estrela.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                notaSelecionada = Number(estrela.dataset.value) || 5;
                atualizarEstrelas(notaSelecionada);
            });
        });
        atualizarEstrelas(notaSelecionada);
    }

    // FORMULÁRIO DE AVALIAÇÃO
    function processarEnvioAvaliacao() {
        const campoNome = document.getElementById('nomeUsuario');
        const campoTexto = document.getElementById('textoComentario');

        const nome = campoNome ? campoNome.value.trim() : '';
        const texto = campoTexto ? campoTexto.value.trim() : '';

        if (!nome || !texto) {
            alert('Por favor, preencha o seu nome e o comentário.');
            return;
        }

        if (!produtoId || !dbProdutos[produtoId]) {
            alert('Erro ao identificar o produto.');
            return;
        }

        const novaAvaliacao = {
            nome: nome,
            texto: texto,
            nota: notaSelecionada
        };

        const avaliacoes = carregarAvaliacoes(produtoId);
        avaliacoes.push(novaAvaliacao);

        if (salvarAvaliacoes(produtoId, avaliacoes)) {
            renderizarAvaliacoes();

            if (campoNome) campoNome.value = '';
            if (campoTexto) campoTexto.value = '';

            notaSelecionada = 5;
            atualizarEstrelas(5);
            mostrarNotificacao('Avaliação publicada com sucesso!', 'sucesso');
        }
    }

    const formularioAvaliacao = document.getElementById('formAvaliacao');
    if (formularioAvaliacao) {
        formularioAvaliacao.addEventListener('submit', (e) => {
            e.preventDefault();
            processarEnvioAvaliacao();
        });
    }

    const btnEnviarAvaliacao = document.getElementById('btnEnviarAvaliacao');
    if (btnEnviarAvaliacao) {
        btnEnviarAvaliacao.addEventListener('click', (e) => {
            e.preventDefault();
            processarEnvioAvaliacao();
        });
    }

    if (listaAvaliacoes) {
        renderizarAvaliacoes();
    }

    // CARROSSEIS DE PRODUTOS
    function initCarrossel(gridId, prevBtnId, nextBtnId) {
        const productsGrid = document.getElementById(gridId);
        const prevBtn = document.getElementById(prevBtnId);
        const nextBtn = document.getElementById(nextBtnId);
        if (!productsGrid || !prevBtn || !nextBtn) return;

        const obterDistanciaScroll = () => {
            const card = productsGrid.querySelector('.product-card');
            if (card) {
                const gap = parseFloat(window.getComputedStyle(productsGrid).gap) || 20;
                return (card.offsetWidth + gap) * 2;
            }
            return 300;
        };

        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            productsGrid.scrollBy({ left: obterDistanciaScroll(), behavior: 'smooth' });
        });

        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            productsGrid.scrollBy({ left: -obterDistanciaScroll(), behavior: 'smooth' });
        });
    }

    initCarrossel('productsRow1', 'prevRow1', 'nextRow1');
    initCarrossel('productsRow2', 'prevRow2', 'nextRow2');

    // CARROSSEL DO BANNER PRINCIPAL
    const heroBanner = document.querySelector('.hero-banner');
    const slides = document.querySelectorAll('.banner-slide');
    const btnPrevSlide = document.querySelector('.prev-slide');
    const btnNextSlide = document.querySelector('.next-slide');
    const dotsContainer = document.getElementById('bannerDots');

    if (heroBanner && slides.length > 0) {
        let slideAtual = 0;
        let intervaloBanner = null;

        const styleBanner = document.createElement('style');
        styleBanner.textContent = `
            .hero-banner { position: relative; overflow: hidden; }
            .banner-slide { display: none; width: 100%; animation: fadeBanner 0.45s ease; }
            .banner-slide.active { display: block; }
            .banner-slide img { width: 100%; display: block; object-fit: cover; }
            @keyframes fadeBanner {
                from { opacity: 0.45; }
                to { opacity: 1; }
            }
            .banner-dots {
                position: absolute;
                bottom: 14px;
                left: 50%;
                transform: translateX(-50%);
                display: flex;
                gap: 8px;
                z-index: 10;
            }
            .banner-dot {
                width: 10px;
                height: 10px;
                border-radius: 999px;
                border: none;
                background: rgba(255, 255, 255, 0.45);
                cursor: pointer;
                transition: all 0.25s ease;
                padding: 0;
            }
            .banner-dot.ativo {
                width: 26px;
                background: #ffffff;
            }
        `;
        document.head.appendChild(styleBanner);

        if (dotsContainer) {
            dotsContainer.innerHTML = Array.from(slides)
                .map((_, i) => `<button type="button" class="banner-dot ${i === 0 ? 'ativo' : ''}" data-idx="${i}" aria-label="Ir para banner ${i + 1}"></button>`)
                .join('');
        }

        function mostrarSlide(indice) {
            slideAtual = (indice + slides.length) % slides.length;
            slides.forEach((s, i) => s.classList.toggle('active', i === slideAtual));

            if (dotsContainer) {
                dotsContainer.querySelectorAll('.banner-dot').forEach((d, i) => {
                    d.classList.toggle('ativo', i === slideAtual);
                });
            }
        }

        function iniciarAutoPlay() {
            pararAutoPlay();
            if (slides.length > 1) {
                intervaloBanner = setInterval(() => mostrarSlide(slideAtual + 1), 5000);
            }
        }

        function pararAutoPlay() {
            if (intervaloBanner) clearInterval(intervaloBanner);
        }

        btnPrevSlide?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            mostrarSlide(slideAtual - 1);
            iniciarAutoPlay();
        }, true);

        btnNextSlide?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            mostrarSlide(slideAtual + 1);
            iniciarAutoPlay();
        }, true);

        dotsContainer?.addEventListener('click', (e) => {
            const dot = e.target.closest('.banner-dot');
            if (!dot) return;
            mostrarSlide(Number(dot.dataset.idx));
            iniciarAutoPlay();
        });

        heroBanner.addEventListener('mouseenter', pararAutoPlay);
        heroBanner.addEventListener('mouseleave', iniciarAutoPlay);

        mostrarSlide(0);
        iniciarAutoPlay();
    }

    // MENU MOBILE
    const menuToggle = document.getElementById('menuToggle');
    const mainNavUl = document.querySelector('.main-nav ul');
    if (menuToggle && mainNavUl) {
        menuToggle.addEventListener('click', () => {
            mainNavUl.classList.toggle('show');
        });
    }

    // ================= MOTOR LOCAL DE IA & ATENDIMENTO (SEM APIS EXTERNAS) =================
    const chatbotBtn = document.getElementById('chatbotBtn');
    const chatModal = document.getElementById('chatModal');
    const closeChat = document.getElementById('closeChat');
    const resetChatBtn = document.getElementById('resetChatBtn');
    const sendBtn = document.getElementById('sendBtn');
    const userInput = document.getElementById('userInput');
    const chatBody = document.getElementById('chatBody');

    if (chatbotBtn && chatModal) {
        chatbotBtn.addEventListener('click', (e) => {
            e.preventDefault();
            chatModal.classList.add('active');
            chatModal.style.display = 'flex';
            if (userInput) userInput.focus();
        });
    }

    if (closeChat && chatModal) {
        closeChat.addEventListener('click', (e) => {
            e.preventDefault();
            chatModal.classList.remove('active');
            chatModal.style.display = 'none';
        });
    }

    if (resetChatBtn && chatBody) {
        resetChatBtn.addEventListener('click', (e) => {
            e.preventDefault();
            chatBody.innerHTML = `
                <div class="message-row bot-row">
                    <img src="./img/ia_icon.png" class="chat-avatar" alt="IA">
                    <div class="message bot-message">
                        Olá! Eu sou o assistente da New Astra. 😊<br>
                        Como posso te ajudar hoje?
                    </div>
                </div>
            `;
        });
    }

    function gerarRespostaLocal(mensagemUsuario) {
        const textoOriginal = mensagemUsuario.trim();
        const texto = textoOriginal.toLowerCase();

        // 1. CÁLCULOS MATEMÁTICOS
        const contaMatematica = texto.replace(/[^0-9\+\-\*\/\.\(\)]/g, '');
        if (contaMatematica.length >= 3 && /^[\d\+\-\*\/\.\(\)]+$/.test(contaMatematica)) {
            try {
                const resultadoConta = Function(`'use strict'; return (${contaMatematica})`)();
                if (!isNaN(resultadoConta)) {
                    return `O resultado do cálculo é **${resultadoConta}**! 😊 Precisa de ajuda com mais alguma conta?`;
                }
            } catch (e) {}
        }

        // 2. CONSULTA AO CATÁLOGO DE PRODUTOS
        for (let chave in dbProdutos) {
            const p = dbProdutos[chave];
            if (texto.includes(p.titulo.toLowerCase()) || chave.includes(texto)) {
                return `O produto **${p.titulo}** está custando **${p.preco}** (${p.parcelas}).\n\n*Detalhes:* ${p.descricao}`;
            }
        }

        // 3. ATENDIMENTO DA LOJA
        if (/(cadastro|cadastrar|conta|login|senha)/.test(texto)) {
            return "Para realizar o seu cadastro ou fazer login, basta clicar no ícone de perfil no topo da loja, preencher o seu usuário e a senha e clicar em 'Entrar'! O seu acesso é salvo automaticamente. 📝";
        }
        if (/(entrega|frete|prazo|envio|cep|chega)/.test(texto)) {
            return "Entregamos rápido para todo o Brasil! O valor e prazo exatos do frete são calculados diretamente no seu carrinho de compras ao digitar o seu CEP. 🚚";
        }
        if (/(troca|devolucao|devolução|garantia|reembolso)/.test(texto)) {
            return "Compre com total tranquilidade! Garantimos até 7 dias corridos após o recebimento para solicitar trocas e devoluções sem custos. 😉";
        }
        if (/(pagamento|pix|cartao|cartão|boleto|desconto)/.test(texto)) {
            return "Oferecemos 5% de desconto no PIX e parcelamento facilitado em até 10x sem juros no cartão de crédito! 💳";
        }
        if (/(oi|oieee|olá|ola|bom dia|boa tarde|boa noite|hey)/.test(texto)) {
            return "Olá! Seja muito bem-vindo(a) à New Astra. 😊 Como posso te ajudar hoje?";
        }
        if (/(obrigad|valeu|obg|agradeço)/.test(texto)) {
            return "Por nada! Estou sempre à disposição. Se precisar de mais informações sobre nossos produtos, é só chamar! ❤️";
        }

        // 4. MOTOR CONTEXTUAL PARA OUTROS ASSUNTOS
        const palavrasChave = texto
            .replace(/[^\w\sà-ú]/gi, '')
            .split(' ')
            .filter(w => w.length > 3 && !['para', 'como', 'qual', 'onde', 'você', 'voce', 'esta', 'está', 'muito', 'sobre', 'estou', 'fazer', 'site'].includes(w));

        const termo = palavrasChave.length > 0 ? palavrasChave[0] : "isso";

        if (textoOriginal.includes('?') || /(como|quando|onde|qual|quanto|quem|por que|porque)/.test(texto)) {
            return `Sobre **${termo}**, essa é uma excelente dúvida! A nossa equipe de atendimento busca sempre oferecer suporte completo. Gostaria de conhecer equipamentos esportivos relacionados ao seu treino? 😊`;
        } else {
            return `Compreendi a sua mensagem a respeito de **${termo}**! Na New Astra, estamos prontos para te atender com os melhores artigos esportivos. Como posso te auxiliar com as suas compras hoje? 🚀`;
        }
    }

    function enviarMensagem() {
        if (!userInput || !chatBody) return;

        const texto = userInput.value.trim();
        if (!texto) return;

        const userRow = document.createElement('div');
        userRow.className = 'message-row user-row';

        const mensagemUsuario = document.createElement('div');
        mensagemUsuario.className = 'message user-message';
        mensagemUsuario.textContent = texto;

        userRow.appendChild(mensagemUsuario);
        chatBody.appendChild(userRow);

        userInput.value = '';
        chatBody.scrollTop = chatBody.scrollHeight;

        setTimeout(() => {
            const resposta = gerarRespostaLocal(texto);
            const botRow = document.createElement('div');
            botRow.className = 'message-row bot-row';

            const avatarBot = document.createElement('img');
            avatarBot.src = './img/ia_icon.png';
            avatarBot.className = 'chat-avatar';
            avatarBot.alt = 'IA';

            const mensagemBot = document.createElement('div');
            mensagemBot.className = 'message bot-message';
            mensagemBot.innerHTML = resposta.replace(/\n/g, '<br>');

            botRow.append(avatarBot, mensagemBot);
            chatBody.appendChild(botRow);
            chatBody.scrollTop = chatBody.scrollHeight;
        }, 200);
    }

    if (sendBtn) {
        sendBtn.addEventListener('click', (e) => {
            e.preventDefault();
            enviarMensagem();
        });
    }

    if (userInput) {
        userInput.addEventListener('keypress', evento => {
            if (evento.key === 'Enter') {
                evento.preventDefault();
                enviarMensagem();
            }
        });
    }

    // ================= GERENCIADOR DE ENDEREÇOS (COMPARTILHADO CARRINHO + ENDERECOS + PERFIL) =================
    const enderecosPadrao = [
        {
            id: 'end-1',
            apelido: 'Casa',
            destinatario: 'Lucas Mendes',
            telefone: '(15) 99742-8130',
            cep: '18550-000',
            rua: 'Rua das Acácias',
            numero: '412',
            complemento: '',
            bairro: 'Jardim Primavera',
            cidade: 'Boituva',
            estado: 'SP',
            referencia: 'Portão preto próximo à praça',
            enderecoCompleto: 'Rua das Acácias, 412 - Jardim Primavera, Boituva - SP (CEP: 18550-000)'
        },
        {
            id: 'end-2',
            apelido: 'Trabalho',
            destinatario: 'Lucas Mendes',
            telefone: '(15) 3263-4490',
            cep: '18550-015',
            rua: 'Av. Brasil',
            numero: '1280',
            complemento: 'Sala 04',
            bairro: 'Centro',
            cidade: 'Boituva',
            estado: 'SP',
            referencia: '',
            enderecoCompleto: 'Av. Brasil, 1280 (Sala 04) - Centro, Boituva - SP (CEP: 18550-015)'
        }
    ];

    function obterEnderecos() {
        const salvos = localStorage.getItem('enderecosNewAstra');
        if (salvos !== null) {
            try {
                const parsed = JSON.parse(salvos);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return parsed;
                }
            } catch (e) {}
        }
        localStorage.setItem('enderecosNewAstra', JSON.stringify(enderecosPadrao));
        return [...enderecosPadrao];
    }

    function salvarEnderecos(lista) {
        localStorage.setItem('enderecosNewAstra', JSON.stringify(lista));
    }

    function montarEnderecoCompleto(end) {
        if (end.rua && end.numero) {
            const comp = end.complemento ? ` (${end.complemento})` : '';
            return `${end.rua}, ${end.numero}${comp} - ${end.bairro}, ${end.cidade} - ${end.estado} (CEP: ${end.cep})`;
        }
        return end.enderecoCompleto || '';
    }

    // ================= LÓGICA DA PÁGINA MEU PERFIL (perfil.html) =================
    const formPerfilEl = document.getElementById('form-perfil');
    if (formPerfilEl) {
        const perfilAtual = obterPerfilUsuario();
        const previewFoto = document.getElementById('preview-foto-perfil');
        const inputFoto = document.getElementById('input-foto-perfil');
        const btnRemoverFoto = document.getElementById('btn-remover-foto');
        const displayNome = document.getElementById('display-nome-perfil');
        const displayEmail = document.getElementById('display-email-perfil');

        const inputNomeExibicao = document.getElementById('perfil-nome-exibicao');
        const inputNomeCompleto = document.getElementById('perfil-nome-completo');
        const inputEmail = document.getElementById('perfil-email');
        const inputTelefone = document.getElementById('perfil-telefone');
        const inputCpf = document.getElementById('perfil-cpf');
        const inputNascimento = document.getElementById('perfil-nascimento');

        let fotoTemporaria = perfilAtual.foto || './img/perfil_foto.jpg';

        if (previewFoto) previewFoto.src = fotoTemporaria;
        if (displayNome) displayNome.textContent = perfilAtual.nomeExibicao || 'Lucas Mendes';
        if (displayEmail) displayEmail.textContent = perfilAtual.email || '';

        if (inputNomeExibicao) inputNomeExibicao.value = perfilAtual.nomeExibicao || '';
        if (inputNomeCompleto) inputNomeCompleto.value = perfilAtual.nomeCompleto || '';
        if (inputEmail) inputEmail.value = perfilAtual.email || '';
        if (inputTelefone) inputTelefone.value = perfilAtual.telefone || '';
        if (inputCpf) inputCpf.value = perfilAtual.cpf || '';
        if (inputNascimento) inputNascimento.value = perfilAtual.nascimento || '';

        if (inputFoto) {
            inputFoto.addEventListener('change', (e) => {
                const arquivo = e.target.files[0];
                if (!arquivo) return;
                redimensionarImagemAvatar(arquivo, (imagemCompactada) => {
                    fotoTemporaria = imagemCompactada;
                    if (previewFoto) previewFoto.src = fotoTemporaria;

                    const atual = obterPerfilUsuario();
                    atual.foto = fotoTemporaria;
                    if (salvarPerfilUsuario(atual)) {
                        atualizarCabecalhoUsuario();
                    }
                });
            });
        }

        if (btnRemoverFoto) {
            btnRemoverFoto.addEventListener('click', () => {
                fotoTemporaria = './img/perfil_foto.jpg';
                if (previewFoto) previewFoto.src = fotoTemporaria;
                const atual = obterPerfilUsuario();
                atual.foto = fotoTemporaria;
                salvarPerfilUsuario(atual);
                atualizarCabecalhoUsuario();
            });
        }

        if (inputTelefone) {
            inputTelefone.addEventListener('input', (e) => {
                let v = e.target.value.replace(/\D/g, '').slice(0, 11);
                if (v.length > 6) {
                    v = v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
                } else if (v.length > 2) {
                    v = v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
                } else if (v.length > 0) {
                    v = v.replace(/^(\d*)/, '($1');
                }
                e.target.value = v;
            });
        }

        if (inputCpf) {
            inputCpf.addEventListener('input', (e) => {
                let v = e.target.value.replace(/\D/g, '').slice(0, 11);
                v = v.replace(/(\d{3})(\d)/, '$1.$2');
                v = v.replace(/(\d{3})(\d)/, '$1.$2');
                v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                e.target.value = v;
            });
        }

        formPerfilEl.addEventListener('submit', (e) => {
            e.preventDefault();
            const novoPerfil = {
                nomeExibicao: inputNomeExibicao.value.trim() || 'Usuário',
                nomeCompleto: inputNomeCompleto.value.trim(),
                email: inputEmail.value.trim(),
                telefone: inputTelefone.value.trim(),
                cpf: inputCpf ? inputCpf.value.trim() : '',
                nascimento: inputNascimento ? inputNascimento.value : '',
                foto: fotoTemporaria
            };

            if (salvarPerfilUsuario(novoPerfil)) {
                atualizarCabecalhoUsuario();
                if (displayNome) displayNome.textContent = novoPerfil.nomeExibicao;
                if (displayEmail) displayEmail.textContent = novoPerfil.email;
                alert('Dados do perfil atualizados com sucesso!');
            }
        });

        const listaEnds = obterEnderecos();
        const badgeQtdEnds = document.getElementById('badge-qtd-enderecos');
        if (badgeQtdEnds) {
            badgeQtdEnds.textContent = listaEnds.length;
        }

        const resumoEndEl = document.getElementById('resumo-endereco-principal');
        if (resumoEndEl && listaEnds.length > 0) {
            const principal = listaEnds[0];
            resumoEndEl.innerHTML = `
                <div class="end-resumo-topo">
                    <i class="fa-solid fa-house"></i> ${principal.apelido} (Principal)
                </div>
                <p><strong>Destinatário:</strong> ${principal.destinatario} • <strong>Contato:</strong> ${principal.telefone}</p>
                <p>${montarEnderecoCompleto(principal)}</p>
            `;
        }

        const btnSair = document.getElementById('btn-sair-conta');
        if (btnSair) {
            btnSair.addEventListener('click', () => {
                if (confirm('Deseja sair da sua conta?')) {
                    localStorage.removeItem('usuarioLogado');
                    window.location.href = 'index.html';
                }
            });
        }
    }

    // ================= LÓGICA DA PÁGINA MEUS ENDEREÇOS (enderecos.html) =================
    const listaEnderecosPageEl = document.getElementById('lista-enderecos');
    const formEnderecoEl = document.getElementById('form-endereco');

    if (listaEnderecosPageEl && formEnderecoEl) {
        const inputId = document.getElementById('edit-endereco-id');
        const inputApelido = document.getElementById('end-apelido');
        const inputDestinatario = document.getElementById('end-destinatario');
        const inputTelefone = document.getElementById('end-telefone');
        const inputCep = document.getElementById('end-cep');
        const inputRua = document.getElementById('end-rua');
        const inputNumero = document.getElementById('end-numero');
        const inputComplemento = document.getElementById('end-complemento');
        const inputBairro = document.getElementById('end-bairro');
        const inputCidade = document.getElementById('end-cidade');
        const inputEstado = document.getElementById('end-estado');
        const inputReferencia = document.getElementById('end-referencia');
        const checkPrincipal = document.getElementById('end-principal');
        const tituloFormEl = document.getElementById('titulo-form-endereco');
        const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');
        const btnSalvarEndereco = document.getElementById('btn-salvar-endereco');
        const totalEnderecosBadge = document.getElementById('total-enderecos');
        const chipsTipo = document.querySelectorAll('.chip-tipo');

        chipsTipo.forEach(chip => {
            chip.addEventListener('click', () => {
                chipsTipo.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                if (inputApelido) inputApelido.value = chip.dataset.valor;
            });
        });

        if (inputTelefone) {
            inputTelefone.addEventListener('input', (e) => {
                let v = e.target.value.replace(/\D/g, '').slice(0, 11);
                if (v.length > 6) {
                    v = v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
                } else if (v.length > 2) {
                    v = v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
                } else if (v.length > 0) {
                    v = v.replace(/^(\d*)/, '($1');
                }
                e.target.value = v;
            });
        }

        async function consultarCep(cepLimpo) {
            if (cepLimpo.length !== 8) return;
            try {
                const resp = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
                const dados = await resp.json();
                if (!dados.erro) {
                    if (inputRua && dados.logradouro) inputRua.value = dados.logradouro;
                    if (inputBairro && dados.bairro) inputBairro.value = dados.bairro;
                    if (inputCidade && dados.localidade) inputCidade.value = dados.localidade;
                    if (inputEstado && dados.uf) inputEstado.value = dados.uf;
                    if (inputNumero) inputNumero.focus();
                } else {
                    alert('CEP não encontrado. Preencha os dados manualmente.');
                }
            } catch (err) {
                console.warn('Não foi possível consultar o CEP automaticamente:', err);
            }
        }

        if (inputCep) {
            inputCep.addEventListener('input', (e) => {
                let v = e.target.value.replace(/\D/g, '').slice(0, 8);
                if (v.length > 5) {
                    v = v.replace(/^(\d{5})(\d{0,3})/, '$1-$2');
                }
                e.target.value = v;
                if (v.replace(/\D/g, '').length === 8) {
                    consultarCep(v.replace(/\D/g, ''));
                }
            });
        }

        const btnBuscarCep = document.getElementById('btn-buscar-cep');
        if (btnBuscarCep && inputCep) {
            btnBuscarCep.addEventListener('click', () => {
                const cepLimpo = inputCep.value.replace(/\D/g, '');
                if (cepLimpo.length !== 8) {
                    alert('Digite um CEP válido com 8 números.');
                    return;
                }
                consultarCep(cepLimpo);
            });
        }

        function resetarFormularioEndereco() {
            formEnderecoEl.reset();
            if (inputId) inputId.value = '';
            if (inputApelido) inputApelido.value = 'Casa';
            if (inputEstado) inputEstado.value = 'SP';
            if (checkPrincipal) checkPrincipal.checked = true;
            chipsTipo.forEach(c => c.classList.toggle('active', c.dataset.valor === 'Casa'));
            if (tituloFormEl) tituloFormEl.innerHTML = '<i class="fa-solid fa-location-dot"></i> CADASTRAR NOVO ENDEREÇO';
            if (btnSalvarEndereco) btnSalvarEndereco.innerHTML = '<i class="fa-solid fa-check"></i> SALVAR ENDEREÇO';
            if (btnCancelarEdicao) btnCancelarEdicao.style.display = 'none';
        }

        if (btnCancelarEdicao) {
            btnCancelarEdicao.addEventListener('click', resetarFormularioEndereco);
        }

        function obterIconeApelido(apelido) {
            const txt = (apelido || '').toLowerCase();
            if (txt.includes('trabalho') || txt.includes('escritório') || txt.includes('empresa')) return 'fa-briefcase';
            if (txt.includes('academia') || txt.includes('treino') || txt.includes('clube')) return 'fa-dumbbell';
            return 'fa-house';
        }

        function renderizarListaEnderecos() {
            const lista = obterEnderecos();
            listaEnderecosPageEl.innerHTML = '';

            if (totalEnderecosBadge) {
                totalEnderecosBadge.textContent = `${lista.length} ${lista.length === 1 ? 'cadastrado' : 'cadastrados'}`;
            }

            lista.forEach((end, index) => {
                const isPrincipal = index === 0;
                const enderecoTexto = montarEnderecoCompleto(end);
                const icone = obterIconeApelido(end.apelido);

                const card = document.createElement('div');
                card.className = `card-endereco-salvo ${isPrincipal ? 'principal' : ''}`;
                card.innerHTML = `
                    <div class="card-end-topo">
                        <span class="tag-apelido">
                            <i class="fa-solid ${icone}"></i> ${end.apelido}
                        </span>
                        ${isPrincipal ? '<span class="selo-principal"><i class="fa-solid fa-star"></i> PRINCIPAL NO CARRINHO</span>' : ''}
                    </div>
                    <div class="card-end-corpo">
                        <p class="destinatario-linha">
                            <i class="fa-solid fa-user"></i> ${end.destinatario}
                            <span><i class="fa-solid fa-phone"></i> ${end.telefone}</span>
                        </p>
                        <p>${enderecoTexto}</p>
                        ${end.referencia ? `<p class="card-end-referencia">Referência: ${end.referencia}</p>` : ''}
                    </div>
                    <div class="card-end-acoes">
                        <button type="button" class="btn-usar-endereco" data-id="${end.id}">
                            <i class="fa-solid ${isPrincipal ? 'fa-circle-check' : 'fa-truck-fast'}"></i>
                            ${isPrincipal ? 'Selecionado para entrega' : 'Usar este endereço'}
                        </button>
                        <div class="acoes-direita">
                            <button type="button" class="btn-editar-end" data-id="${end.id}">
                                <i class="fa-solid fa-pen"></i> Editar
                            </button>
                            <button type="button" class="btn-excluir-end" data-id="${end.id}">
                                <i class="fa-solid fa-trash"></i> Excluir
                            </button>
                        </div>
                    </div>
                `;
                listaEnderecosPageEl.appendChild(card);
            });

            listaEnderecosPageEl.querySelectorAll('.btn-usar-endereco').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    const lista = obterEnderecos();
                    const idx = lista.findIndex(e => e.id === id);
                    if (idx > 0) {
                        const [selecionado] = lista.splice(idx, 1);
                        lista.unshift(selecionado);
                        salvarEnderecos(lista);
                        renderizarListaEnderecos();
                    }
                });
            });

            listaEnderecosPageEl.querySelectorAll('.btn-editar-end').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    const lista = obterEnderecos();
                    const idx = lista.findIndex(e => e.id === id);
                    if (idx === -1) return;
                    const end = lista[idx];

                    if (inputId) inputId.value = end.id;
                    if (inputApelido) inputApelido.value = end.apelido || '';
                    if (inputDestinatario) inputDestinatario.value = end.destinatario || '';
                    if (inputTelefone) inputTelefone.value = end.telefone || '';
                    if (inputCep) inputCep.value = end.cep || '';
                    if (inputRua) inputRua.value = end.rua || '';
                    if (inputNumero) inputNumero.value = end.numero || '';
                    if (inputComplemento) inputComplemento.value = end.complemento || '';
                    if (inputBairro) inputBairro.value = end.bairro || '';
                    if (inputCidade) inputCidade.value = end.cidade || '';
                    if (inputEstado) inputEstado.value = end.estado || 'SP';
                    if (inputReferencia) inputReferencia.value = end.referencia || '';
                    if (checkPrincipal) checkPrincipal.checked = (idx === 0);

                    chipsTipo.forEach(c => c.classList.toggle('active', c.dataset.valor.toLowerCase() === (end.apelido || '').toLowerCase()));
                    if (tituloFormEl) tituloFormEl.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> EDITANDO ENDEREÇO';
                    if (btnSalvarEndereco) btnSalvarEndereco.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> ATUALIZAR ENDEREÇO';
                    if (btnCancelarEdicao) btnCancelarEdicao.style.display = 'inline-flex';

                    formEnderecoEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });

            listaEnderecosPageEl.querySelectorAll('.btn-excluir-end').forEach(btn => {
                btn.addEventListener('click', () => {
                    const lista = obterEnderecos();
                    if (lista.length <= 1) {
                        alert('Você precisa manter pelo menos um endereço cadastrado.');
                        return;
                    }
                    if (!confirm('Deseja realmente excluir este endereço?')) return;
                    const id = btn.dataset.id;
                    const novaLista = lista.filter(e => e.id !== id);
                    salvarEnderecos(novaLista);
                    if (inputId && inputId.value === id) resetarFormularioEndereco();
                    renderizarListaEnderecos();
                });
            });
        }

        formEnderecoEl.addEventListener('submit', (e) => {
            e.preventDefault();

            const idEdicao = inputId ? inputId.value.trim() : '';
            const novoObj = {
                id: idEdicao || 'end-' + Date.now(),
                apelido: inputApelido.value.trim() || 'Casa',
                destinatario: inputDestinatario.value.trim(),
                telefone: inputTelefone.value.trim(),
                cep: inputCep.value.trim(),
                rua: inputRua.value.trim(),
                numero: inputNumero.value.trim(),
                complemento: inputComplemento ? inputComplemento.value.trim() : '',
                bairro: inputBairro.value.trim(),
                cidade: inputCidade.value.trim(),
                estado: inputEstado.value,
                referencia: inputReferencia ? inputReferencia.value.trim() : ''
            };
            novoObj.enderecoCompleto = montarEnderecoCompleto(novoObj);

            let lista = obterEnderecos();
            const tornarPrincipal = checkPrincipal ? checkPrincipal.checked : true;

            if (idEdicao) {
                const idx = lista.findIndex(item => item.id === idEdicao);
                if (idx !== -1) {
                    if (tornarPrincipal) {
                        lista.splice(idx, 1);
                        lista.unshift(novoObj);
                    } else {
                        lista[idx] = novoObj;
                    }
                }
                alert('Endereço atualizado com sucesso!');
            } else {
                if (tornarPrincipal) {
                    lista.unshift(novoObj);
                } else {
                    lista.push(novoObj);
                }
                alert('Novo endereço cadastrado com sucesso!');
            }

            salvarEnderecos(lista);
            resetarFormularioEndereco();
            renderizarListaEnderecos();
        });

        renderizarListaEnderecos();
    }

    // ================= CARRINHO DE COMPRAS & ENDEREÇOS SALVOS =================
    const produtosIniciaisCarrinho = [
        {
            id: 1,
            slug: 'raquete-pro-padel-x1',
            nome: "RAQUETE PRO PADEL X1",
            tamanho: "ÚNICO",
            preco: 349.90,
            imagem: "./img/raquete-principal.jpeg",
            quantidade: 1
        },
        {
            id: 2,
            slug: 'garrafa-sport-flow',
            nome: "GARRAFA SPORTFLOW THERMAL",
            tamanho: "MÉDIO (750ml)",
            preco: 89.90,
            imagem: "./img/garrafa_principal.png",
            quantidade: 2
        },
        {
            id: 3,
            slug: 'bolsa-active',
            nome: "BOLSA ACTIVE RUNNER DUFFEL",
            tamanho: "Grande (70L)",
            preco: 229.90,
            imagem: "./img/bolsa_principal.jpg",
            quantidade: 1
        },
        {
            id: 4,
            slug: 'conjunto-style',
            nome: "CONJUNTO STYLE COURT FEMININO",
            tamanho: "M",
            preco: 199.90,
            imagem: "./img/conjunto_principal.png",
            quantidade: 1
        },
        {
            id: 5,
            slug: 'tenis-velocity',
            nome: "TÊNIS VELOCITY MAX PRO",
            tamanho: "38",
            preco: 429.90,
            imagem: "./img/tenis_principal.png",
            quantidade: 1
        }
    ];

    function obterCarrinho() {
        const salvo = localStorage.getItem('carrinhoNewAstra');
        if (salvo !== null) {
            try {
                const parsed = JSON.parse(salvo);
                if (Array.isArray(parsed)) {
                    return parsed;
                }
            } catch (e) {}
        }
        localStorage.setItem('carrinhoNewAstra', JSON.stringify(produtosIniciaisCarrinho));
        return [...produtosIniciaisCarrinho];
    }

    function salvarCarrinho(lista) {
        localStorage.setItem('carrinhoNewAstra', JSON.stringify(lista));
    }

    function carregarEnderecosCarrinho() {
        const selectEndereco = document.getElementById('endereco');
        if (!selectEndereco) return;

        const listaEnderecos = obterEnderecos();
        const perfilAtual = obterPerfilUsuario();

        selectEndereco.innerHTML = '';
        listaEnderecos.forEach(end => {
            const opt = document.createElement('option');
            opt.value = end.id;
            opt.textContent = `${end.apelido}: ${montarEnderecoCompleto(end)}`;
            opt.dataset.telefone = end.telefone;
            opt.dataset.destinatario = end.destinatario;
            selectEndereco.appendChild(opt);
        });

        function atualizarContatoSelecionado() {
            const opcao = selectEndereco.options[selectEndereco.selectedIndex];
            const infoContato = document.getElementById('info-contato-endereco');
            const cadNome = document.getElementById('cad-nome');
            const cadTel = document.getElementById('cad-telefone');
            const cadEmail = document.getElementById('cad-email');

            if (opcao) {
                if (infoContato) {
                    infoContato.textContent = `Destinatário: ${opcao.dataset.destinatario} • Contato: ${opcao.dataset.telefone}`;
                }
                if (cadNome && opcao.dataset.destinatario) {
                    cadNome.textContent = opcao.dataset.destinatario;
                }
                if (cadTel && opcao.dataset.telefone) {
                    cadTel.textContent = opcao.dataset.telefone;
                }
                if (cadEmail && perfilAtual.email) {
                    cadEmail.textContent = perfilAtual.email;
                }
            }
        }

        selectEndereco.addEventListener('change', atualizarContatoSelecionado);
        atualizarContatoSelecionado();
    }

    function formatarMoeda(valor) {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function atualizarContadorCarrinho() {
        const lista = obterCarrinho();
        const totalItens = lista.reduce((soma, p) => soma + p.quantidade, 0);
        document.querySelectorAll('.cart-count').forEach(contador => {
            contador.textContent = totalItens;
        });
    }

    function calcularTotalCarrinho() {
        const lista = obterCarrinho();
        let subtotal = 0;
        lista.forEach((produto) => {
            subtotal += produto.preco * produto.quantidade;
        });

        const freteSelecionado = document.querySelector('input[name="frete"]:checked');
        const valorFrete = (freteSelecionado && lista.length > 0) ? Number(freteSelecionado.dataset.preco) : 0;

        let descontos = 0;
        const pagamentoSelecionado = document.querySelector('input[name="pagamento"]:checked');
        if (pagamentoSelecionado && pagamentoSelecionado.value === 'Pix') {
            descontos += subtotal * 0.05;
        }

        const inputCupom = document.getElementById('input-cupom');
        if (inputCupom && inputCupom.value.trim().toUpperCase() === 'ASTRA10') {
            descontos += subtotal * 0.10;
        }

        const total = Math.max(0, subtotal + valorFrete - descontos);

        const elemSubtotal = document.getElementById("subtotal");
        const elemFrete = document.getElementById("valor-frete");
        const elemDesconto = document.getElementById("desconto");
        const elemTotal = document.getElementById("total");

        if (elemSubtotal) elemSubtotal.textContent = formatarMoeda(subtotal);
        if (elemFrete) elemFrete.textContent = formatarMoeda(valorFrete);
        if (elemDesconto) elemDesconto.textContent = `- ${formatarMoeda(descontos)}`;
        if (elemTotal) elemTotal.textContent = formatarMoeda(total);
    }

    function renderizarCarrinho() {
        const listaEl = document.getElementById("lista-produtos");
        const resumoEl = document.getElementById("resumo-itens");
        if (!listaEl) return;

        const produtosCarrinho = obterCarrinho();
        listaEl.innerHTML = "";
        if (resumoEl) resumoEl.innerHTML = "";

        if (produtosCarrinho.length === 0) {
            listaEl.innerHTML = `
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding: 60px 20px; background:#fff; border-radius:12px; border: 1px dashed #cbd5e1; min-height: 360px;">
                    <i class="fa-solid fa-bag-shopping" style="font-size: 52px; color: #94a3b8; margin-bottom: 16px;"></i>
                    <h3 style="font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 6px;">Seu carrinho de compras está vazio</h3>
                    <p style="font-size: 13px; color: #64748b; max-width: 300px; line-height: 1.5; margin-bottom: 22px;">Não tem nada por aqui ainda. Que tal dar uma olhada nas novidades e ofertas da New Astra?</p>
                    <a href="home.html" style="display:inline-block; background:#29235C; color:#fff; padding:11px 24px; border-radius:8px; font-size:12px; font-weight:700; letter-spacing:0.5px; transition:0.2s;">IR ÀS COMPRAS AGORA</a>
                </div>
            `;

            if (resumoEl) {
                resumoEl.innerHTML = `<p style="font-size: 12px; color: #94a3b8; text-align: center; padding: 15px 0;">Nenhum item selecionado.</p>`;
            }

            calcularTotalCarrinho();
            atualizarContadorCarrinho();
            return;
        }

        produtosCarrinho.forEach((produto) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'item-carrinho';
            itemDiv.innerHTML = `
                <img src="${produto.imagem}" alt="${produto.nome}">
                <div class="item-info">
                    <h3>${produto.nome}</h3>
                    <p>TAMANHO: ${produto.tamanho}</p>
                    <p>QUANTIDADE: ${produto.quantidade}</p>
                    <span class="item-preco">${formatarMoeda(produto.preco * produto.quantidade)}</span>
                    <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px;">
                        <button type="button" class="btn-qtd-menos" data-id="${produto.id}" style="width:24px; height:24px; border:1px solid #9ca3af; background:#fff; border-radius:4px; cursor:pointer; font-weight:700;">-</button>
                        <span style="font-size:12px; font-weight:700;">${produto.quantidade}</span>
                        <button type="button" class="btn-qtd-mais" data-id="${produto.id}" style="width:24px; height:24px; border:1px solid #9ca3af; background:#fff; border-radius:4px; cursor:pointer; font-weight:700;">+</button>
                        <button type="button" class="btn-remover-item" data-id="${produto.id}" style="margin-left:8px; background:none; border:none; color:#ef4444; font-size:12px; cursor:pointer; text-decoration:underline;">Remover</button>
                    </div>
                </div>
            `;
            listaEl.appendChild(itemDiv);

            if (resumoEl) {
                const resumoDiv = document.createElement('div');
                resumoDiv.className = 'resumo-item';
                resumoDiv.innerHTML = `
                    <img src="${produto.imagem}" alt="${produto.nome}">
                    <div>
                        <p>${produto.nome} (${produto.quantidade}x)</p>
                        <span>${formatarMoeda(produto.preco * produto.quantidade)}</span>
                    </div>
                `;
                resumoEl.appendChild(resumoDiv);
            }
        });

        listaEl.querySelectorAll('.btn-qtd-menos').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const lista = obterCarrinho();
                const item = lista.find(p => p.id === id);
                if (item && item.quantidade > 1) {
                    item.quantidade--;
                    salvarCarrinho(lista);
                    renderizarCarrinho();
                }
            });
        });

        listaEl.querySelectorAll('.btn-qtd-mais').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const lista = obterCarrinho();
                const item = lista.find(p => p.id === id);
                if (item) {
                    item.quantidade++;
                    salvarCarrinho(lista);
                    renderizarCarrinho();
                }
            });
        });

        listaEl.querySelectorAll('.btn-remover-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const novaLista = obterCarrinho().filter(p => p.id !== id);
                salvarCarrinho(novaLista);
                renderizarCarrinho();
            });
        });

        calcularTotalCarrinho();
        atualizarContadorCarrinho();
    }

    document.querySelectorAll('input[name="frete"], input[name="pagamento"]').forEach(opcao => {
        opcao.addEventListener("change", calcularTotalCarrinho);
    });

    const inputCupom = document.getElementById('input-cupom');
    if (inputCupom) {
        inputCupom.addEventListener('input', calcularTotalCarrinho);
    }

    // ================= FLUXO DE FINALIZAÇÃO -> PAGAMENTO -> CONCLUÍDO =================
    const btnFinalizar = document.getElementById('btn-finalizar');
    if (btnFinalizar) {
        btnFinalizar.addEventListener('click', () => {
            const lista = obterCarrinho();
            if (lista.length === 0) {
                alert("Seu carrinho está vazio!");
                return;
            }

            const pagamento = document.querySelector('input[name="pagamento"]:checked');
            if (!pagamento) {
                alert("Selecione uma forma de pagamento!");
                return;
            }

            let subtotal = 0;
            lista.forEach(p => subtotal += p.preco * p.quantidade);

            const freteSelecionado = document.querySelector('input[name="frete"]:checked');
            const valorFrete = freteSelecionado ? Number(freteSelecionado.dataset.preco) : 0;

            let descontos = 0;
            if (pagamento.value === 'Pix') {
                descontos += subtotal * 0.05;
            }
            const inputCupomEl = document.getElementById('input-cupom');
            if (inputCupomEl && inputCupomEl.value.trim().toUpperCase() === 'ASTRA10') {
                descontos += subtotal * 0.10;
            }

            const total = Math.max(0, subtotal + valorFrete - descontos);
            const selectEnd = document.getElementById('endereco');
            const enderecoTexto = (selectEnd && selectEnd.options[selectEnd.selectedIndex])
                ? selectEnd.options[selectEnd.selectedIndex].textContent
                : 'Endereço principal cadastrado';

            const dadosCheckout = {
                metodo: pagamento.value,
                itens: lista,
                subtotal: subtotal,
                frete: valorFrete,
                desconto: descontos,
                total: total,
                endereco: enderecoTexto
            };

            localStorage.setItem('checkoutNewAstra', JSON.stringify(dadosCheckout));
            window.location.href = 'pagamento.html';
        });
    }

    // ================= LÓGICA DA PÁGINA DE PAGAMENTO (pagamento.html) =================
    const layoutPagamentoEl = document.querySelector('.layout-pagamento');
    if (layoutPagamentoEl) {
        const checkoutSalvo = localStorage.getItem('checkoutNewAstra');
        if (!checkoutSalvo) {
            window.location.href = 'carrinho.html';
        } else {
            const pedido = JSON.parse(checkoutSalvo);
            const metodoNormalizado = (pedido.metodo || '').toLowerCase();

            const listaResumoEl = document.getElementById('checkout-lista-itens');
            if (listaResumoEl) {
                listaResumoEl.innerHTML = pedido.itens.map(item => `
                    <div class="checkout-item-row">
                        <img src="${item.imagem}" alt="${item.nome}">
                        <div>
                            <strong>${item.nome}</strong>
                            <p>${item.quantidade}x • ${formatarMoeda(item.preco * item.quantidade)}</p>
                        </div>
                    </div>
                `).join('');
            }

            const endBoxEl = document.getElementById('checkout-endereco-texto');
            if (endBoxEl) endBoxEl.textContent = pedido.endereco;

            const subEl = document.getElementById('checkout-subtotal');
            const freteEl = document.getElementById('checkout-frete');
            const descEl = document.getElementById('checkout-desconto');
            const totalEl = document.getElementById('checkout-total');

            if (subEl) subEl.textContent = formatarMoeda(pedido.subtotal);
            if (freteEl) freteEl.textContent = formatarMoeda(pedido.frete);
            if (descEl) descEl.textContent = `- ${formatarMoeda(pedido.desconto)}`;
            if (totalEl) totalEl.textContent = formatarMoeda(pedido.total);

            function concluirPedido() {
                const codNum = Math.floor(100000 + Math.random() * 900000);
                const numeroPedido = '#NA-' + codNum;
                const agora = new Date();
                const dataFormatada = agora.toLocaleDateString('pt-BR');
                const horaFormatada = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                const pedidoFinalizado = {
                    ...pedido,
                    numeroPedido: numeroPedido,
                    data: dataFormatada
                };

                // Salva também no histórico de pedidos (pedidos.html) com dados da Nota Fiscal
                try {
                    const historicoPedidos = JSON.parse(localStorage.getItem('pedidosNewAstra') || '[]');
                    const previsaoEntrega = new Date(agora.getTime() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR');
                    historicoPedidos.unshift({
                        id: 'NA-' + codNum,
                        dataCompra: `${dataFormatada} às ${horaFormatada}`,
                        dataEmissaoNF: `${dataFormatada} às ${horaFormatada}`,
                        dataEntrega: `Previsão: ${previsaoEntrega}`,
                        status: 'transito',
                        statusTexto: 'Em Transporte',
                        pagamento: pedido.metodo,
                        frete: pedido.frete || 0,
                        desconto: pedido.desconto || 0,
                        nfNumero: `000.${String(codNum).slice(0, 3)}.${String(codNum).slice(3)}`,
                        nfSerie: '001',
                        chaveAcesso: `3526 1112 3456 7800 0199 5500 1000 ${codNum} 1948 2710`,
                        itens: (pedido.itens || []).map(it => ({
                            nome: it.nome,
                            qtd: it.quantidade,
                            unitario: it.preco,
                            img: it.imagem
                        }))
                    });
                    localStorage.setItem('pedidosNewAstra', JSON.stringify(historicoPedidos));
                } catch {}

                localStorage.setItem('ultimoPedidoNewAstra', JSON.stringify(pedidoFinalizado));
                localStorage.removeItem('checkoutNewAstra');

                salvarCarrinho([]);
                atualizarContadorCarrinho();

                mostrarNotificacao(`Pedido ${numeroPedido} confirmado com sucesso!`, 'sucesso');
                setTimeout(() => { window.location.href = 'pedido-concluido.html'; }, 1100);
            }

            if (metodoNormalizado.includes('pix')) {
                const areaPix = document.getElementById('area-pix');
                if (areaPix) areaPix.style.display = 'block';

                const imgQr = document.getElementById('img-qrcode-pix');
                const codigoPix = document.getElementById('codigo-pix-copia')?.value || 'NEWASTRA-PIX';
                if (imgQr) {
                    imgQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(codigoPix)}`;
                }

                let segundosRestantes = 14 * 60 + 59;
                const timerEl = document.getElementById('pix-timer');
                setInterval(() => {
                    if (segundosRestantes <= 0) return;
                    segundosRestantes--;
                    const min = String(Math.floor(segundosRestantes / 60)).padStart(2, '0');
                    const seg = String(segundosRestantes % 60).padStart(2, '0');
                    if (timerEl) timerEl.textContent = `${min}:${seg}`;
                }, 1000);

                const btnCopiarPix = document.getElementById('btn-copiar-pix');
                if (btnCopiarPix) {
                    btnCopiarPix.addEventListener('click', () => {
                        navigator.clipboard.writeText(codigoPix);
                        btnCopiarPix.innerHTML = '<i class="fa-solid fa-check"></i> Copiado!';
                        setTimeout(() => {
                            btnCopiarPix.innerHTML = '<i class="fa-regular fa-copy"></i> Copiar';
                        }, 2000);
                    });
                }

                document.getElementById('btn-confirmar-pix')?.addEventListener('click', concluirPedido);

            } else if (metodoNormalizado.includes('boleto')) {
                const areaBoleto = document.getElementById('area-boleto');
                if (areaBoleto) areaBoleto.style.display = 'block';

                const vencimento = new Date();
                vencimento.setDate(vencimento.getDate() + 3);
                const vencEl = document.getElementById('boleto-vencimento');
                const valDocEl = document.getElementById('boleto-valor-doc');
                if (vencEl) vencEl.textContent = vencimento.toLocaleDateString('pt-BR');
                if (valDocEl) valDocEl.textContent = formatarMoeda(pedido.total);

                const centavos = String(Math.round(pedido.total * 100)).padStart(10, '0');
                const linhaDigitavel = `23793.38128 60000.000003 00000.000408 1 9845${centavos}`;
                const linhaEl = document.getElementById('linha-digitavel-texto');
                if (linhaEl) linhaEl.textContent = linhaDigitavel;

                const btnCopiarBoleto = document.getElementById('btn-copiar-boleto');
                if (btnCopiarBoleto) {
                    btnCopiarBoleto.addEventListener('click', () => {
                        navigator.clipboard.writeText(linhaDigitavel);
                        btnCopiarBoleto.innerHTML = '<i class="fa-solid fa-check"></i> Linha Copiada!';
                        setTimeout(() => {
                            btnCopiarBoleto.innerHTML = '<i class="fa-regular fa-copy"></i> Copiar Linha Digitável';
                        }, 2000);
                    });
                }

                document.getElementById('btn-confirmar-boleto')?.addEventListener('click', concluirPedido);

            } else {
                const areaCartao = document.getElementById('area-cartao');
                if (areaCartao) areaCartao.style.display = 'block';

                const selectParcelas = document.getElementById('cartao-parcelas');
                if (selectParcelas) {
                    selectParcelas.innerHTML = '';
                    for (let i = 1; i <= 10; i++) {
                        const opt = document.createElement('option');
                        opt.value = i;
                        opt.textContent = `${i}x de ${formatarMoeda(pedido.total / i)} sem juros`;
                        selectParcelas.appendChild(opt);
                    }
                }

                const inputNum = document.getElementById('cartao-numero');
                const inputTitular = document.getElementById('cartao-titular');
                const inputVal = document.getElementById('cartao-validade');
                const inputCpf = document.getElementById('cartao-cpf');

                inputNum?.addEventListener('input', (e) => {
                    let v = e.target.value.replace(/\D/g, '').slice(0, 16);
                    v = v.replace(/(\d{4})(?=\d)/g, '$1 ');
                    e.target.value = v;
                    document.getElementById('preview-cartao-num').textContent = v || '•••• •••• •••• ••••';
                });

                inputTitular?.addEventListener('input', (e) => {
                    const nome = e.target.value.toUpperCase();
                    e.target.value = nome;
                    document.getElementById('preview-cartao-nome').textContent = nome || 'NOME COMO NO CARTÃO';
                });

                inputVal?.addEventListener('input', (e) => {
                    let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                    if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
                    e.target.value = v;
                    document.getElementById('preview-cartao-val').textContent = v || 'MM/AA';
                });

                inputCpf?.addEventListener('input', (e) => {
                    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
                    v = v.replace(/(\d{3})(\d)/, '$1.$2');
                    v = v.replace(/(\d{3})(\d)/, '$1.$2');
                    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                    e.target.value = v;
                });

                document.getElementById('form-pagamento-cartao')?.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const parcelas = selectParcelas ? `${selectParcelas.value}x` : '1x';
                    pedido.metodo = `Cartão (${parcelas} sem juros)`;
                    concluirPedido();
                });
            }
        }
    }

    // ================= LÓGICA DA PÁGINA PEDIDO CONCLUÍDO (pedido-concluido.html) =================
    const cardConcluidoEl = document.querySelector('.card-concluido');
    if (cardConcluidoEl) {
        salvarCarrinho([]);
        atualizarContadorCarrinho();

        const salvo = localStorage.getItem('ultimoPedidoNewAstra');
        if (salvo) {
            const dados = JSON.parse(salvo);
            const numEl = document.getElementById('concluido-numero-pedido');
            const metEl = document.getElementById('concluido-metodo');
            const valEl = document.getElementById('concluido-valor');
            const statusEl = document.getElementById('concluido-status');
            const endEl = document.getElementById('concluido-endereco');
            const itensEl = document.getElementById('concluido-lista-itens');

            if (numEl) numEl.textContent = `PEDIDO ${dados.numeroPedido}`;
            if (metEl) metEl.textContent = dados.metodo;
            if (valEl) valEl.textContent = formatarMoeda(dados.total);
            if (endEl) endEl.textContent = dados.endereco;

            if (statusEl && dados.metodo.toLowerCase().includes('boleto')) {
                statusEl.textContent = 'Aguardando Compensação';
                statusEl.style.color = '#d97706';
            }

            if (itensEl && Array.isArray(dados.itens)) {
                itensEl.innerHTML = dados.itens.map(item => `
                    <div class="item-concluido-linha">
                        <span>${item.quantidade}x ${item.nome} (${item.tamanho})</span>
                        <strong>${formatarMoeda(item.preco * item.quantidade)}</strong>
                    </div>
                `).join('');
            }
        }
    }

    // ================= LÓGICA DA PÁGINA DE LANÇAMENTOS (lancamentos.html) =================
    const gridLancamentosEl = document.getElementById('grid-produtos-lancamentos');
    if (gridLancamentosEl) {
        const catalogoLancamentos = [
            {
                slug: 'tenis-velocity',
                titulo: 'TÊNIS VELOCITY MAX PRO',
                categoria: 'calcados',
                subcategoria: 'CALÇADOS • CORRIDA',
                badge: 'DROP 2026',
                badgeCor: '',
                preco: 429.90,
                parcelas: 'ou 10x de R$ 42,99 sem juros',
                avaliacoes: 48,
                imagem: './img/tenis_principal.png'
            },
            {
                slug: 'raquete-pro-padel-x1',
                titulo: 'RAQUETE PRO PADEL X1',
                categoria: 'equipamentos',
                subcategoria: 'PADEL • FIBRA DE CARBONO',
                badge: 'NOVO',
                badgeCor: 'verde',
                preco: 349.90,
                parcelas: 'ou 10x de R$ 34,99 sem juros',
                avaliacoes: 31,
                imagem: './img/raquete-principal.jpeg'
            },
            {
                slug: 'jaqueta-nasa',
                titulo: 'JAQUETA NASA ACTIVE UNISSEX',
                categoria: 'vestuario',
                subcategoria: 'VESTUÁRIO • CORTA-VENTO',
                badge: 'EDIÇÃO LIMITADA',
                badgeCor: '',
                preco: 279.90,
                parcelas: 'ou 10x de R$ 27,99 sem juros',
                avaliacoes: 64,
                imagem: './img/jaqueta_principal.png'
            },
            {
                slug: 'fone-sportbeat',
                titulo: 'FONE SPORTBEAT WIRELESS',
                categoria: 'acessorios',
                subcategoria: 'ACESSÓRIOS • ÁUDIO IPX5',
                badge: 'NOVO',
                badgeCor: 'verde',
                preco: 189.90,
                parcelas: 'ou 10x de R$ 18,99 sem juros',
                avaliacoes: 27,
                imagem: './img/fone_principal.png'
            },
            {
                slug: 'conjunto-style',
                titulo: 'CONJUNTO STYLE COURT FEMININO',
                categoria: 'vestuario',
                subcategoria: 'VESTUÁRIO • PROTEÇÃO UV50+',
                badge: 'DROP 2026',
                badgeCor: '',
                preco: 119.90,
                parcelas: 'ou 10x de R$ 11,99 sem juros',
                avaliacoes: 52,
                imagem: './img/conjunto_principal.png'
            },
            {
                slug: 'bola-basqueteball-elite',
                titulo: 'BOLA BASQUETEBALL ELITE GRIP',
                categoria: 'equipamentos',
                subcategoria: 'BASQUETE • MICROFIBRA',
                badge: 'NOVO',
                badgeCor: 'verde',
                preco: 159.90,
                parcelas: 'ou 10x de R$ 15,99 sem juros',
                avaliacoes: 19,
                imagem: './img/bola-principal.jpeg'
            },
            {
                slug: 'bolsa-active',
                titulo: 'BOLSA ACTIVE RUNNER DUFFEL',
                categoria: 'acessorios',
                subcategoria: 'ACESSÓRIOS • IMPERMEÁVEL',
                badge: 'DROP 2026',
                badgeCor: '',
                preco: 229.90,
                parcelas: 'ou 10x de R$ 22,99 sem juros',
                avaliacoes: 34,
                imagem: './img/bolsa_principal.jpg'
            },
            {
                slug: 'legging-motion-fit',
                titulo: 'LEGGING MOTION FIT FEMININA',
                categoria: 'vestuario',
                subcategoria: 'VESTUÁRIO • ZERO TRANSPARÊNCIA',
                badge: 'NOVO',
                badgeCor: 'verde',
                preco: 149.90,
                parcelas: 'ou 10x de R$ 14,99 sem juros',
                avaliacoes: 41,
                imagem: './img/calça_principal.png'
            },
            {
                slug: 'garrafa-sport-flow',
                titulo: 'GARRAFA SPORT-FLOW THERMAL',
                categoria: 'acessorios',
                subcategoria: 'HIDRATAÇÃO • AÇO INOX',
                badge: 'DROP 2026',
                badgeCor: '',
                preco: 89.90,
                parcelas: 'ou 10x de R$ 8,99 sem juros',
                avaliacoes: 39,
                imagem: './img/garrafa_principal.png'
            },
            {
                slug: 'mochila-adidas-urban',
                titulo: 'MOCHILA ADIDAS URBAN SPORT',
                categoria: 'acessorios',
                subcategoria: 'ACESSÓRIOS • NOTEBOOK',
                badge: 'NOVO',
                badgeCor: 'verde',
                preco: 299.90,
                parcelas: 'ou 10x de R$ 29,99 sem juros',
                avaliacoes: 23,
                imagem: './img/mochila-principal.jpeg'
            }
        ];

        const contadorEl = document.getElementById('contador-resultados');
        const estadoVazioEl = document.getElementById('estado-vazio-vitrine');
        const inputBuscaLanc = document.getElementById('busca-lancamentos');
        const selectOrdenacao = document.getElementById('select-ordenacao');
        const checkApenasFav = document.getElementById('filtro-apenas-favoritos');
        const atalhosBtns = document.querySelectorAll('.atalho-item');
        const radiosCat = document.querySelectorAll('input[name="filtro-cat"]');
        const radiosPreco = document.querySelectorAll('input[name="filtro-preco"]');

        function obterFavoritos() {
            try {
                return JSON.parse(localStorage.getItem('favoritosNewAstra')) || [];
            } catch (e) {
                return [];
            }
        }

        function salvarFavoritos(lista) {
            localStorage.setItem('favoritosNewAstra', JSON.stringify(lista));
        }

        function renderizarVitrineLancamentos() {
            const catSelecionada = document.querySelector('input[name="filtro-cat"]:checked')?.value || 'todos';
            const precoSelecionado = document.querySelector('input[name="filtro-preco"]:checked')?.value || 'todos';
            const termoBusca = (inputBuscaLanc?.value || '').trim().toLowerCase();
            const ordem = selectOrdenacao?.value || 'relevancia';
            const apenasFavoritos = checkApenasFav?.checked || false;
            const favoritos = obterFavoritos();

            let filtrados = catalogoLancamentos.filter(prod => {
                if (catSelecionada !== 'todos' && prod.categoria !== catSelecionada) return false;
                if (precoSelecionado === 'ate150' && prod.preco > 150) return false;
                if (precoSelecionado === '150a300' && (prod.preco < 150 || prod.preco > 300)) return false;
                if (precoSelecionado === 'acima300' && prod.preco <= 300) return false;
                if (termoBusca && !prod.titulo.toLowerCase().includes(termoBusca) && !prod.subcategoria.toLowerCase().includes(termoBusca)) return false;
                if (apenasFavoritos && !favoritos.includes(prod.slug)) return false;
                return true;
            });

            if (ordem === 'menor-preco') {
                filtrados.sort((a, b) => a.preco - b.preco);
            } else if (ordem === 'maior-preco') {
                filtrados.sort((a, b) => b.preco - a.preco);
            } else if (ordem === 'az') {
                filtrados.sort((a, b) => a.titulo.localeCompare(b.titulo));
            }

            if (contadorEl) {
                contadorEl.innerHTML = `Mostrando <strong>${filtrados.length}</strong> ${filtrados.length === 1 ? 'lançamento' : 'lançamentos'}`;
            }

            if (filtrados.length === 0) {
                gridLancamentosEl.innerHTML = '';
                if (estadoVazioEl) estadoVazioEl.style.display = 'block';
                return;
            }

            if (estadoVazioEl) estadoVazioEl.style.display = 'none';

            gridLancamentosEl.innerHTML = filtrados.map(prod => {
                const isFav = favoritos.includes(prod.slug);
                return `
                    <article class="card-produto-drop">
                        <div class="card-topo-badges">
                            <span class="badge-drop ${prod.badgeCor}">${prod.badge}</span>
                            <button type="button" class="btn-favorito-card ${isFav ? 'favoritado' : ''}" data-slug="${prod.slug}" title="Favoritar">
                                <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                            </button>
                        </div>

                        <a href="produto.html?id=${prod.slug}" class="thumb-produto-drop">
                            <img src="${prod.imagem}" alt="${prod.titulo}">
                        </a>

                        <div>
                            <span class="subcategoria-drop">${prod.subcategoria}</span>
                            <h3 class="titulo-produto-drop">
                                <a href="produto.html?id=${prod.slug}">${prod.titulo}</a>
                            </h3>
                            <div class="rating-drop">★★★★★ <span>(${prod.avaliacoes})</span></div>
                            <div class="preco-atual-drop">${formatarMoeda(prod.preco)}</div>
                            <span class="parcelas-drop">${prod.parcelas}</span>

                            <div class="acoes-drop">
                                <a href="produto.html?id=${prod.slug}" class="btn-detalhes-drop">VER DETALHES</a>
                                <button type="button" class="btn-carrinho-drop" data-slug="${prod.slug}" title="Adicionar ao Carrinho">
                                    <i class="fa-solid fa-cart-plus"></i>
                                </button>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');

            gridLancamentosEl.querySelectorAll('.btn-favorito-card').forEach(btn => {
                btn.addEventListener('click', () => {
                    const slug = btn.dataset.slug;
                    let favs = obterFavoritos();
                    if (favs.includes(slug)) {
                        favs = favs.filter(f => f !== slug);
                    } else {
                        favs.push(slug);
                    }
                    salvarFavoritos(favs);
                    renderizarVitrineLancamentos();
                });
            });

            gridLancamentosEl.querySelectorAll('.btn-carrinho-drop').forEach(btn => {
                btn.addEventListener('click', () => {
                    const prod = catalogoLancamentos.find(p => p.slug === btn.dataset.slug);
                    if (!prod) return;

                    const lista = obterCarrinho();
                    const existente = lista.find(item => item.slug === prod.slug);
                    if (existente) {
                        existente.quantidade += 1;
                    } else {
                        lista.push({
                            id: Date.now(),
                            slug: prod.slug,
                            nome: prod.titulo,
                            tamanho: 'ÚNICO',
                            preco: prod.preco,
                            imagem: prod.imagem,
                            quantidade: 1
                        });
                    }

                    salvarCarrinho(lista);
                    atualizarContadorCarrinho();
                    alert(`${prod.titulo} adicionado ao carrinho!`);
                });
            });
        }

        atalhosBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                atalhosBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const radioAlvo = document.querySelector(`input[name="filtro-cat"][value="${btn.dataset.cat}"]`);
                if (radioAlvo) radioAlvo.checked = true;
                renderizarVitrineLancamentos();
            });
        });

        radiosCat.forEach(r => {
            r.addEventListener('change', () => {
                atalhosBtns.forEach(b => b.classList.toggle('active', b.dataset.cat === r.value));
                renderizarVitrineLancamentos();
            });
        });

        radiosPreco.forEach(r => r.addEventListener('change', renderizarVitrineLancamentos));
        selectOrdenacao?.addEventListener('change', renderizarVitrineLancamentos);
        inputBuscaLanc?.addEventListener('input', renderizarVitrineLancamentos);
        checkApenasFav?.addEventListener('change', renderizarVitrineLancamentos);

        function resetarFiltrosLancamentos() {
            const rCatTodos = document.querySelector('input[name="filtro-cat"][value="todos"]');
            const rPrecoTodos = document.querySelector('input[name="filtro-preco"][value="todos"]');
            if (rCatTodos) rCatTodos.checked = true;
            if (rPrecoTodos) rPrecoTodos.checked = true;
            if (inputBuscaLanc) inputBuscaLanc.value = '';
            if (checkApenasFav) checkApenasFav.checked = false;
            atalhosBtns.forEach(b => b.classList.toggle('active', b.dataset.cat === 'todos'));
            renderizarVitrineLancamentos();
        }

        document.getElementById('btn-limpar-filtros')?.addEventListener('click', resetarFiltrosLancamentos);
        document.getElementById('btn-reset-vazio')?.addEventListener('click', resetarFiltrosLancamentos);

        document.getElementById('btn-ver-favoritos')?.addEventListener('click', (e) => {
            e.preventDefault();
            if (checkApenasFav) {
                checkApenasFav.checked = !checkApenasFav.checked;
                renderizarVitrineLancamentos();
                document.getElementById('vitrine-lancamentos')?.scrollIntoView({ behavior: 'smooth' });
            }
        });

        document.querySelectorAll('.btn-avisar-drop').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.classList.toggle('ativado');
                if (btn.classList.contains('ativado')) {
                    btn.innerHTML = '<i class="fa-solid fa-check"></i> Lembrete ativado!';
                    alert(`Você será avisado(a) assim que "${btn.dataset.produto}" chegar ao estoque!`);
                } else {
                    btn.innerHTML = '<i class="fa-regular fa-bell"></i> Avise-me quando chegar';
                }
            });
        });

        let tempoDrop = 23 * 3600 + 59 * 60 + 45;
        const countdownEl = document.getElementById('drop-countdown');
        setInterval(() => {
            if (tempoDrop <= 0) return;
            tempoDrop--;
            const h = String(Math.floor(tempoDrop / 3600)).padStart(2, '0');
            const m = String(Math.floor((tempoDrop % 3600) / 60)).padStart(2, '0');
            const s = String(tempoDrop % 60).padStart(2, '0');
            if (countdownEl) countdownEl.textContent = `${h}:${m}:${s}`;
        }, 1000);

        renderizarVitrineLancamentos();
    }

    // ================= LÓGICA DA PÁGINA ACADEMIA (academia.html) =================
    const gridAcademiaEl = document.getElementById('grid-produtos-academia');
    if (gridAcademiaEl) {
        const catalogoAcademia = [
            {
                slug: 'luva-grip-force',
                titulo: 'LUVA GRIP FORCE TRAINING',
                modalidade: 'musculacao',
                genero: 'unissex',
                subcategoria: 'MUSCULAÇÃO • PROTEÇÃO DE MÃOS',
                badge: 'MAIS VENDIDO',
                badgeCor: 'destaque',
                preco: 69.90,
                parcelas: 'ou 10x de R$ 6,99 sem juros',
                avaliacoes: 74,
                imagem: './img/luva_principal.png'
            },
            {
                slug: 'legging-motion-fit',
                titulo: 'LEGGING MOTION FIT FEMININA',
                modalidade: 'roupas',
                genero: 'feminino',
                subcategoria: 'MODA FITNESS • ALTA COMPRESSÃO',
                badge: 'ZERO TRANSPARÊNCIA',
                badgeCor: '',
                preco: 149.90,
                parcelas: 'ou 10x de R$ 14,99 sem juros',
                avaliacoes: 58,
                imagem: './img/calça_principal.png'
            },
            {
                slug: 'tenis-velocity',
                titulo: 'TÊNIS VELOCITY MAX PRO',
                modalidade: 'cardio',
                genero: 'unissex',
                subcategoria: 'CARDIO & ESTEIRA • AMORTECIMENTO',
                badge: 'TOP PERFORMANCE',
                badgeCor: 'destaque',
                preco: 429.90,
                parcelas: 'ou 10x de R$ 42,99 sem juros',
                avaliacoes: 63,
                imagem: './img/tenis_principal.png'
            },
            {
                slug: 'garrafa-sport-flow',
                titulo: 'GARRAFA SPORT-FLOW THERMAL',
                modalidade: 'acessorios',
                genero: 'unissex',
                subcategoria: 'HIDRATAÇÃO • AÇO INOX 750ML',
                badge: '24H GELADA',
                badgeCor: '',
                preco: 89.90,
                parcelas: 'ou 10x de R$ 8,99 sem juros',
                avaliacoes: 45,
                imagem: './img/garrafa_principal.png'
            },
            {
                slug: 'conjunto-style',
                titulo: 'CONJUNTO STYLE COURT FEMININO',
                modalidade: 'roupas',
                genero: 'feminino',
                subcategoria: 'MODA FITNESS • SECAGEM RÁPIDA',
                badge: 'CONFORTO PRO',
                badgeCor: '',
                preco: 119.90,
                parcelas: 'ou 10x de R$ 11,99 sem juros',
                avaliacoes: 52,
                imagem: './img/conjunto_principal.png'
            },
            {
                slug: 'bolsa-active',
                titulo: 'BOLSA ACTIVE RUNNER DUFFEL',
                modalidade: 'acessorios',
                genero: 'unissex',
                subcategoria: 'BOLSAS • PORTA-TÊNIS VENTILADO',
                badge: 'ESPAÇOSA',
                badgeCor: '',
                preco: 229.90,
                parcelas: 'ou 10x de R$ 22,99 sem juros',
                avaliacoes: 37,
                imagem: './img/bolsa_principal.jpg'
            },
            {
                slug: 'fone-sportbeat',
                titulo: 'FONE SPORTBEAT WIRELESS',
                modalidade: 'cardio',
                genero: 'unissex',
                subcategoria: 'CARDIO & TREINO • PROVA DE SUOR',
                badge: 'IPX5',
                badgeCor: 'destaque',
                preco: 189.90,
                parcelas: 'ou 10x de R$ 18,99 sem juros',
                avaliacoes: 41,
                imagem: './img/fone_principal.png'
            },
            {
                slug: 'mochila-adidas-urban',
                titulo: 'MOCHILA ADIDAS URBAN SPORT',
                modalidade: 'acessorios',
                genero: 'unissex',
                subcategoria: 'MOCHILAS • ROTINA & TREINO',
                badge: 'REFORÇADA',
                badgeCor: '',
                preco: 299.90,
                parcelas: 'ou 10x de R$ 29,99 sem juros',
                avaliacoes: 29,
                imagem: './img/mochila-principal.jpeg'
            }
        ];

        const contadorAcadEl = document.getElementById('contador-academia');
        const vazioAcadEl = document.getElementById('vazio-academia');
        const inputBuscaAcad = document.getElementById('busca-academia');
        const selectOrdenarAcad = document.getElementById('ordenar-academia');
        const checkFavAcad = document.getElementById('check-fav-academia');
        const chipsModalidade = document.querySelectorAll('.modalidade-chip');
        const radiosMod = document.querySelectorAll('input[name="gym-mod"]');
        const radiosGen = document.querySelectorAll('input[name="gym-gen"]');
        const radiosPrecoGym = document.querySelectorAll('input[name="gym-preco"]');

        function obterFavsAcad() {
            try {
                return JSON.parse(localStorage.getItem('favoritosNewAstra')) || [];
            } catch (e) {
                return [];
            }
        }

        function salvarFavsAcad(lista) {
            localStorage.setItem('favoritosNewAstra', JSON.stringify(lista));
        }

        function renderizarVitrineAcademia() {
            const mod = document.querySelector('input[name="gym-mod"]:checked')?.value || 'todos';
            const gen = document.querySelector('input[name="gym-gen"]:checked')?.value || 'todos';
            const faixa = document.querySelector('input[name="gym-preco"]:checked')?.value || 'todos';
            const termo = (inputBuscaAcad?.value || '').trim().toLowerCase();
            const ordem = selectOrdenarAcad?.value || 'destaque';
            const soFav = checkFavAcad?.checked || false;
            const favs = obterFavsAcad();

            let filtrados = catalogoAcademia.filter(p => {
                if (mod !== 'todos' && p.modalidade !== mod) return false;
                if (gen !== 'todos' && p.genero !== gen) return false;
                if (faixa === 'ate100' && p.preco > 100) return false;
                if (faixa === '100a250' && (p.preco < 100 || p.preco > 250)) return false;
                if (faixa === 'acima250' && p.preco <= 250) return false;
                if (termo && !p.titulo.toLowerCase().includes(termo) && !p.subcategoria.toLowerCase().includes(termo)) return false;
                if (soFav && !favs.includes(p.slug)) return false;
                return true;
            });

            if (ordem === 'menor-preco') filtrados.sort((a, b) => a.preco - b.preco);
            else if (ordem === 'maior-preco') filtrados.sort((a, b) => b.preco - a.preco);
            else if (ordem === 'az') filtrados.sort((a, b) => a.titulo.localeCompare(b.titulo));

            if (contadorAcadEl) {
                contadorAcadEl.innerHTML = `Exibindo <strong>${filtrados.length}</strong> ${filtrados.length === 1 ? 'item' : 'itens'} para academia`;
            }

            if (filtrados.length === 0) {
                gridAcademiaEl.innerHTML = '';
                if (vazioAcadEl) vazioAcadEl.style.display = 'block';
                return;
            }

            if (vazioAcadEl) vazioAcadEl.style.display = 'none';

            gridAcademiaEl.innerHTML = filtrados.map(prod => {
                const isFav = favs.includes(prod.slug);
                return `
                    <article class="card-produto-gym">
                        <div class="topo-card-gym">
                            <span class="tag-gym-card ${prod.badgeCor}">${prod.badge}</span>
                            <button type="button" class="btn-fav-gym ${isFav ? 'favoritado' : ''}" data-slug="${prod.slug}" title="Favoritar">
                                <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                            </button>
                        </div>

                        <a href="produto.html?id=${prod.slug}" class="thumb-gym">
                            <img src="${prod.imagem}" alt="${prod.titulo}">
                        </a>

                        <div>
                            <span class="subcat-gym">${prod.subcategoria}</span>
                            <h3 class="titulo-gym">
                                <a href="produto.html?id=${prod.slug}">${prod.titulo}</a>
                            </h3>
                            <div class="rating-gym">★★★★★ <span>(${prod.avaliacoes})</span></div>
                            <div class="preco-gym">${formatarMoeda(prod.preco)}</div>
                            <span class="parcela-gym">${prod.parcelas}</span>

                            <div class="acoes-gym">
                                <a href="produto.html?id=${prod.slug}" class="btn-detalhes-gym">VER DETALHES</a>
                                <button type="button" class="btn-cart-gym" data-slug="${prod.slug}" title="Adicionar ao Carrinho">
                                    <i class="fa-solid fa-cart-plus"></i>
                                </button>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');

            gridAcademiaEl.querySelectorAll('.btn-fav-gym').forEach(btn => {
                btn.addEventListener('click', () => {
                    const slug = btn.dataset.slug;
                    let lista = obterFavsAcad();
                    lista = lista.includes(slug) ? lista.filter(f => f !== slug) : [...lista, slug];
                    salvarFavsAcad(lista);
                    renderizarVitrineAcademia();
                });
            });

            gridAcademiaEl.querySelectorAll('.btn-cart-gym').forEach(btn => {
                btn.addEventListener('click', () => {
                    const prod = catalogoAcademia.find(p => p.slug === btn.dataset.slug);
                    if (!prod) return;
                    const carrinho = obterCarrinho();
                    const item = carrinho.find(i => i.slug === prod.slug);
                    if (item) item.quantidade += 1;
                    else {
                        carrinho.push({
                            id: Date.now(),
                            slug: prod.slug,
                            nome: prod.titulo,
                            tamanho: 'ÚNICO',
                            preco: prod.preco,
                            imagem: prod.imagem,
                            quantidade: 1
                        });
                    }
                    salvarCarrinho(carrinho);
                    atualizarContadorCarrinho();
                    alert(`${prod.titulo} adicionado ao carrinho!`);
                });
            });
        }

        chipsModalidade.forEach(chip => {
            chip.addEventListener('click', () => {
                chipsModalidade.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                const radio = document.querySelector(`input[name="gym-mod"][value="${chip.dataset.mod}"]`);
                if (radio) radio.checked = true;
                renderizarVitrineAcademia();
            });
        });

        radiosMod.forEach(r => r.addEventListener('change', () => {
            chipsModalidade.forEach(c => c.classList.toggle('active', c.dataset.mod === r.value));
            renderizarVitrineAcademia();
        }));

        radiosGen.forEach(r => r.addEventListener('change', renderizarVitrineAcademia));
        radiosPrecoGym.forEach(r => r.addEventListener('change', renderizarVitrineAcademia));
        selectOrdenarAcad?.addEventListener('change', renderizarVitrineAcademia);
        inputBuscaAcad?.addEventListener('input', renderizarVitrineAcademia);
        checkFavAcad?.addEventListener('change', renderizarVitrineAcademia);

        function resetarFiltrosAcademia() {
            const rModTodos = document.querySelector('input[name="gym-mod"][value="todos"]');
            const rGenTodos = document.querySelector('input[name="gym-gen"][value="todos"]');
            const rPrecoTodos = document.querySelector('input[name="gym-preco"][value="todos"]');
            if (rModTodos) rModTodos.checked = true;
            if (rGenTodos) rGenTodos.checked = true;
            if (rPrecoTodos) rPrecoTodos.checked = true;
            if (inputBuscaAcad) inputBuscaAcad.value = '';
            if (checkFavAcad) checkFavAcad.checked = false;
            chipsModalidade.forEach(c => c.classList.toggle('active', c.dataset.mod === 'todos'));
            renderizarVitrineAcademia();
        }

        document.getElementById('btn-limpar-academia')?.addEventListener('click', resetarFiltrosAcademia);
        document.getElementById('btn-reset-vazio-academia')?.addEventListener('click', resetarFiltrosAcademia);

        document.getElementById('btn-fav-academia')?.addEventListener('click', (e) => {
            e.preventDefault();
            if (checkFavAcad) {
                checkFavAcad.checked = !checkFavAcad.checked;
                renderizarVitrineAcademia();
                document.getElementById('vitrine-academia')?.scrollIntoView({ behavior: 'smooth' });
            }
        });

        // Botões de adicionar kit completo de treino ao carrinho
        document.querySelectorAll('.btn-add-kit').forEach(btn => {
            btn.addEventListener('click', () => {
                const slugs = (btn.dataset.itens || '').split(',');
                const carrinho = obterCarrinho();

                slugs.forEach((slug, i) => {
                    const prod = catalogoAcademia.find(p => p.slug === slug);
                    if (!prod) return;
                    const existente = carrinho.find(item => item.slug === slug);
                    if (existente) {
                        existente.quantidade += 1;
                    } else {
                        carrinho.push({
                            id: Date.now() + i,
                            slug: prod.slug,
                            nome: prod.titulo,
                            tamanho: 'ÚNICO',
                            preco: prod.preco,
                            imagem: prod.imagem,
                            quantidade: 1
                        });
                    }
                });

                salvarCarrinho(carrinho);
                atualizarContadorCarrinho();
                alert('Kit de treino adicionado ao seu carrinho!');
            });
        });

        renderizarVitrineAcademia();
    }

    carregarEnderecosCarrinho();
    renderizarCarrinho();
    atualizarContadorCarrinho();
});

/* ================= SISTEMA GLOBAL DE FAVORITOS ================= */
(function () {
    const STORAGE_FAV = 'newastra_favoritos';
    const STORAGE_SLUGS = 'favoritosNewAstra';

    function getFavoritos() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_FAV) || '[]');
        } catch {
            return [];
        }
    }

    function salvarFavoritos(lista) {
        localStorage.setItem(STORAGE_FAV, JSON.stringify(lista));
        const slugs = lista.map(item => {
            const match = (item.href || '').match(/id=([^&]+)/);
            return match ? match[1] : item.nome;
        });
        localStorage.setItem(STORAGE_SLUGS, JSON.stringify(slugs));
        atualizarBadgeFavoritosHeader();
    }

    function atualizarBadgeFavoritosHeader() {
        const total = getFavoritos().length;

        document.querySelectorAll('header a, .top-header a, .user-icons-row a, nav a').forEach(link => {
            const temCoracao = link.querySelector('.fa-heart') || /favorit/i.test(link.getAttribute('title') || '');
            if (!temCoracao) return;

            link.setAttribute('href', 'favoritos.html');
            link.style.position = 'relative';
            link.style.cursor = 'pointer';

            if (!link.dataset.favNavOk) {
                link.dataset.favNavOk = '1';
                link.addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = 'favoritos.html';
                }, true);
            }

            let badge = link.querySelector('.fav-count');
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'fav-count';
                badge.style.cssText = 'position:absolute;top:-6px;right:-8px;background:#ef4444;color:#fff;font-size:10px;font-weight:800;min-width:16px;height:16px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;padding:0 4px;pointer-events:none;';
                link.appendChild(badge);
            }
            badge.textContent = total;
            badge.style.display = total > 0 ? 'inline-flex' : 'none';
        });
    }

    function extrairDadosCard(btn) {
        const card = btn.closest('article, .card-produto-sports, .card-produto-gym, .card-produto-drop, .card-produto-promo, .product-card');
        if (!card) return null;

        const link = card.querySelector('h3 a, h4 a, a[href*="produto.html"]');
        const tituloEl = card.querySelector('h3 a, h4 a, .titulo-sports a, .titulo-gym a, .titulo-produto-drop a, .titulo-promo a');
        const imgEl = card.querySelector('img');
        const precoEl = card.querySelector('.preco-sports, .preco-gym, .preco-atual-drop, .preco-novo-promo, .price, .preco');
        const catEl = card.querySelector('.subcat-sports, .subcat-gym, .subcategoria-drop, .subcat-promo, .tag-sports-card, .tag-gym-card');

        const nome = tituloEl ? tituloEl.textContent.trim() : 'Produto New Astra';
        const href = link ? link.getAttribute('href') : 'lancamentos.html';
        const imagem = imgEl ? imgEl.getAttribute('src') : './img/tenis_principal.png';
        const precoTexto = precoEl ? precoEl.textContent.replace(/[^\d,]/g, '').replace(',', '.') : '0';
        const preco = parseFloat(precoTexto) || 0;
        const categoria = catEl ? catEl.textContent.trim() : 'DESTAQUE';

        return { id: href + '|' + nome, nome, href, imagem, preco, categoria };
    }

    function sincronizarBotoesCards() {
        const favs = getFavoritos();

        document.querySelectorAll('.card-produto-promo .topo-card-promo').forEach(topo => {
            if (!topo.querySelector('.btn-fav-promo')) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-fav-promo';
                btn.title = 'Favoritar';
                btn.style.cssText = 'width:32px;height:32px;border-radius:50%;border:1px solid #e2e8f0;background:#fff;color:#64748b;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;';
                btn.innerHTML = '<i class="fa-regular fa-heart"></i>';
                topo.appendChild(btn);
            }
        });

        document.querySelectorAll('.btn-fav-sports, .btn-fav-gym, .btn-favorito-card, .btn-fav-promo').forEach(btn => {
            const item = extrairDadosCard(btn);
            const icone = btn.querySelector('i');
            const ativo = item && favs.some(f => f.nome === item.nome);
            btn.classList.toggle('favoritado', !!ativo);
            if (icone) {
                icone.classList.toggle('fa-solid', !!ativo);
                icone.classList.toggle('fa-regular', !ativo);
                if (btn.classList.contains('btn-fav-promo')) {
                    btn.style.color = ativo ? '#ef4444' : '#64748b';
                }
            }
        });
    }

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-fav-sports, .btn-fav-gym, .btn-favorito-card, .btn-fav-promo');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();

        const item = extrairDadosCard(btn);
        if (!item) return;

        let favs = getFavoritos();
        const idx = favs.findIndex(f => f.nome === item.nome);
        if (idx > -1) {
            favs.splice(idx, 1);
        } else {
            favs.push(item);
            mostrarNotificacao(`${item.nome} salvo nos seus favoritos!`, 'sucesso');
        }
        salvarFavoritos(favs);
        sincronizarBotoesCards();
    }, true);

    document.addEventListener('DOMContentLoaded', () => {
        atualizarBadgeFavoritosHeader();
        sincronizarBotoesCards();
    });
})();

/* ================= PESQUISA FUNCIONAL & HISTÓRICO NO ÍCONE DE RELÓGIO ================= */
(function () {
    const STORAGE_HIST = 'newastra_historico_pesquisa';

    const catalogoBuscaGlobal = [
        { slug: 'raquete-pro-padel-x1', titulo: 'Raquete Pro Padel X1', preco: 'R$ 349,90', categoria: 'Padel • Equipamentos', imagem: './img/raquete-principal.jpeg', tags: 'raquete padel fibra carbono' },
        { slug: 'garrafa-sport-flow', titulo: 'Garrafa Sport-Flow Thermal', preco: 'R$ 89,90', categoria: 'Hidratação • Acessórios', imagem: './img/garrafa_principal.png', tags: 'garrafa termica inox agua hidratacao' },
        { slug: 'bola-basqueteball-elite', titulo: 'Bola Basqueteball Elite Grip', preco: 'R$ 159,90', categoria: 'Basquete • Equipamentos', imagem: './img/bola-principal.jpeg', tags: 'bola basquete quadra streetball' },
        { slug: 'tenis-velocity', titulo: 'Tênis Velocity Max Pro', preco: 'R$ 429,90', categoria: 'Corrida • Calçados', imagem: './img/tenis_principal.png', tags: 'tenis corrida calcado academia amortecimento' },
        { slug: 'conjunto-style', titulo: 'Conjunto Style Court Feminino', preco: 'R$ 119,90', categoria: 'Vestuário • Moda Fitness', imagem: './img/conjunto_principal.png', tags: 'conjunto feminino roupa fitness uv50' },
        { slug: 'bolsa-active', titulo: 'Bolsa Active Runner Duffel', preco: 'R$ 229,90', categoria: 'Bolsas • Acessórios', imagem: './img/bolsa_principal.jpg', tags: 'bolsa mala academia viagem treino' },
        { slug: 'mochila-adidas-urban', titulo: 'Mochila Adidas Urban Sport', preco: 'R$ 299,90', categoria: 'Mochilas • Acessórios', imagem: './img/mochila-principal.jpeg', tags: 'mochila adidas notebook escola treino' },
        { slug: 'legging-motion-fit', titulo: 'Legging Motion Fit Feminina', preco: 'R$ 149,90', categoria: 'Vestuário • Academia', imagem: './img/calça_principal.png', tags: 'calca legging feminina academia compressao' },
        { slug: 'luva-grip-force', titulo: 'Luva Grip Force Training', preco: 'R$ 69,90', categoria: 'Academia • Proteção', imagem: './img/luva_principal.png', tags: 'luva musculacao treino peso academia' },
        { slug: 'jaqueta-nasa', titulo: 'Jaqueta NASA Active Unissex', preco: 'R$ 279,90', categoria: 'Vestuário • Corta-Vento', imagem: './img/jaqueta_principal.png', tags: 'jaqueta blusa frio nasa corta vento' },
        { slug: 'fone-sportbeat', titulo: 'Fone Sportbeat Wireless', preco: 'R$ 189,90', categoria: 'Eletrônicos • Corrida', imagem: './img/fone_principal.png', tags: 'fone bluetooth sem fio musica corrida' },
        { slug: 'viseira-speed', titulo: 'Viseira Speed Performance', preco: 'R$ 79,90', categoria: 'Corrida & Outdoor', imagem: './img/viseira_principal.png', tags: 'viseira bone sol corrida tenis' }
    ];

    function normalizarTexto(str) {
        return (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    function obterHistoricoPesquisa() {
        try {
            const dados = JSON.parse(localStorage.getItem(STORAGE_HIST) || '[]');
            return Array.isArray(dados) ? dados : [];
        } catch {
            return [];
        }
    }

    function salvarTermoNoHistorico(termo) {
        const limpo = termo.trim();
        if (!limpo) return;

        let hist = obterHistoricoPesquisa();
        hist = hist.filter(item => item.termo.toLowerCase() !== limpo.toLowerCase());
        hist.unshift({
            termo: limpo,
            hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        });
        hist = hist.slice(0, 10);
        localStorage.setItem(STORAGE_HIST, JSON.stringify(hist));
    }

    function removerItemHistorico(termo) {
        const hist = obterHistoricoPesquisa().filter(item => item.termo !== termo);
        localStorage.setItem(STORAGE_HIST, JSON.stringify(hist));
    }

    function limparTodoHistorico() {
        localStorage.setItem(STORAGE_HIST, JSON.stringify([]));
    }

    function buscarProdutosPorTermo(termo) {
        const q = normalizarTexto(termo);
        if (!q) return [];
        return catalogoBuscaGlobal.filter(p =>
            normalizarTexto(p.titulo).includes(q) ||
            normalizarTexto(p.categoria).includes(q) ||
            normalizarTexto(p.tags).includes(q)
        );
    }

    document.addEventListener('DOMContentLoaded', () => {
        const barrasPesquisa = Array.from(document.querySelectorAll(
            'header input, .top-header input, .navbar input, .search-bar input, .search-box input, .search-container input'
        )).filter(inp => {
            const tipo = (inp.type || 'text').toLowerCase();
            if (tipo !== 'text' && tipo !== 'search') return false;
            const ph = (inp.placeholder || '').toLowerCase();
            const id = (inp.id || '').toLowerCase();
            return !ph.includes('cep') && !id.includes('cep');
        });

        let inputBuscaPrincipal = barrasPesquisa[0] || null;
        const todosDropdowns = [];

        const iconeRelogio = document.querySelector(
            'header .fa-clock, header .fa-clock-rotate-left, header .fa-history, .top-header .fa-clock, .top-header .fa-clock-rotate-left, .user-icons-row .fa-clock, .user-icons-row .fa-clock-rotate-left, .fa-clock, .fa-clock-rotate-left, .fa-history'
        );
        const linkRelogio = iconeRelogio ? (iconeRelogio.closest('a, button') || iconeRelogio) : null;
        let painelHistorico = null;

        if (linkRelogio) {
            linkRelogio.setAttribute('title', 'Histórico de Pesquisa');
            linkRelogio.style.cursor = 'pointer';
            if (linkRelogio.tagName === 'A') linkRelogio.setAttribute('href', '#');

            const paiRelogio = linkRelogio.parentElement;
            if (paiRelogio && getComputedStyle(paiRelogio).position === 'static') {
                paiRelogio.style.position = 'relative';
            }

            painelHistorico = document.createElement('div');
            painelHistorico.id = 'painel-historico-pesquisa';
            painelHistorico.style.cssText = `
                position: absolute;
                top: calc(100% + 12px);
                right: 0;
                width: 310px;
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: 12px;
                box-shadow: 0 16px 36px rgba(15, 23, 42, 0.18);
                z-index: 99999;
                display: none;
                padding: 14px;
                color: #1e293b;
                font-family: inherit;
            `;
            (paiRelogio || document.body).appendChild(painelHistorico);
        }

        function renderizarPainelHistorico() {
            if (!painelHistorico) return;
            const hist = obterHistoricoPesquisa();

            if (hist.length === 0) {
                painelHistorico.innerHTML = `
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #f1f5f9;">
                        <strong style="font-size:12px;color:#29235C;letter-spacing:0.4px;"><i class="fa-regular fa-clock"></i> HISTÓRICO DE PESQUISA</strong>
                    </div>
                    <p style="font-size:12px;color:#64748b;text-align:center;padding:18px 8px;margin:0;">
                        Nenhuma pesquisa recente ainda.<br>Use a barra acima para buscar produtos!
                    </p>
                `;
                return;
            }

            painelHistorico.innerHTML = `
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #f1f5f9;">
                    <strong style="font-size:12px;color:#29235C;letter-spacing:0.4px;"><i class="fa-regular fa-clock"></i> PESQUISAS RECENTES</strong>
                    <button type="button" id="btn-limpar-hist-busca" style="background:none;border:none;color:#ef4444;font-size:11px;font-weight:700;cursor:pointer;">Limpar tudo</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;max-height:250px;overflow-y:auto;">
                    ${hist.map(item => `
                        <div class="item-hist-row" style="display:flex;align-items:center;justify-content:space-between;padding:7px 9px;border-radius:8px;background:#f8fafc;transition:0.15s;">
                            <button type="button" class="btn-repesquisar" data-termo="${item.termo.replace(/"/g, '&quot;')}" style="background:none;border:none;display:flex;align-items:center;gap:8px;color:#1e293b;font-size:12px;font-weight:600;cursor:pointer;text-align:left;flex:1;overflow:hidden;">
                                <i class="fa-solid fa-magnifying-glass" style="color:#94a3b8;font-size:11px;"></i>
                                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.termo}</span>
                            </button>
                            <span style="font-size:10px;color:#94a3b8;margin:0 8px;">${item.hora}</span>
                            <button type="button" class="btn-apagar-hist-item" data-termo="${item.termo.replace(/"/g, '&quot;')}" title="Remover" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:12px;padding:2px 4px;">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
            `;

            painelHistorico.querySelector('#btn-limpar-hist-busca')?.addEventListener('click', (e) => {
                e.stopPropagation();
                limparTodoHistorico();
                renderizarPainelHistorico();
            });

            painelHistorico.querySelectorAll('.btn-repesquisar').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const termo = btn.dataset.termo;
                    if (inputBuscaPrincipal) {
                        inputBuscaPrincipal.value = termo;
                        inputBuscaPrincipal.focus();
                        inputBuscaPrincipal.dispatchEvent(new Event('input'));
                    }
                    painelHistorico.style.display = 'none';
                });
            });

            painelHistorico.querySelectorAll('.btn-apagar-hist-item').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    removerItemHistorico(btn.dataset.termo);
                    renderizarPainelHistorico();
                });
            });
        }

        barrasPesquisa.forEach(inputEl => {
            const container = inputEl.parentElement;
            if (!container) return;

            if (getComputedStyle(container).position === 'static') {
                container.style.position = 'relative';
            }

            const dropdown = document.createElement('div');
            dropdown.className = 'dropdown-pesquisa-astra';
            dropdown.style.cssText = `
                position: absolute;
                top: calc(100% + 8px);
                left: 0;
                right: 0;
                min-width: 280px;
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: 12px;
                box-shadow: 0 14px 32px rgba(15, 23, 42, 0.16);
                z-index: 99999;
                display: none;
                max-height: 360px;
                overflow-y: auto;
                padding: 8px;
            `;
            container.appendChild(dropdown);
            todosDropdowns.push({ container, dropdown });

            const btnLupa = container.querySelector('button, i.fa-magnifying-glass, i.fa-search, .search-btn');

            function mostrarSugestoes(termo) {
                const q = termo.trim();
                if (!q) {
                    dropdown.style.display = 'none';
                    return;
                }

                const resultados = buscarProdutosPorTermo(q);

                if (resultados.length === 0) {
                    dropdown.innerHTML = `
                        <div style="padding:14px;text-align:center;font-size:12px;color:#64748b;">
                            Nenhum produto encontrado para "<strong>${q}</strong>".
                        </div>
                    `;
                    dropdown.style.display = 'block';
                    return;
                }

                dropdown.innerHTML = resultados.map(prod => `
                    <a href="produto.html?id=${prod.slug}" class="item-sugestao-busca" data-titulo="${prod.titulo}" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;text-decoration:none;color:#1e293b;transition:0.15s;">
                        <img src="${prod.imagem}" alt="${prod.titulo}" style="width:42px;height:42px;object-fit:contain;background:#f8fafc;border-radius:6px;padding:3px;border:1px solid #f1f5f9;">
                        <div style="flex:1;min-width:0;">
                            <div style="font-size:12px;font-weight:700;color:#1e293b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${prod.titulo}</div>
                            <div style="font-size:11px;color:#64748b;">${prod.categoria}</div>
                        </div>
                        <div style="font-size:12px;font-weight:800;color:#29235C;">${prod.preco}</div>
                    </a>
                `).join('');

                dropdown.querySelectorAll('.item-sugestao-busca').forEach(link => {
                    link.addEventListener('mouseenter', () => link.style.background = '#f1f5f9');
                    link.addEventListener('mouseleave', () => link.style.background = 'transparent');
                    link.addEventListener('click', () => {
                        salvarTermoNoHistorico(inputEl.value.trim() || link.dataset.titulo);
                    });
                });

                dropdown.style.display = 'block';
            }

            function executarPesquisa() {
                const termo = inputEl.value.trim();
                if (!termo) {
                    inputEl.focus();
                    return;
                }

                salvarTermoNoHistorico(termo);
                renderizarPainelHistorico();

                const encontrados = buscarProdutosPorTermo(termo);
                if (encontrados.length === 1) {
                    window.location.href = `produto.html?id=${encontrados[0].slug}`;
                } else {
                    mostrarSugestoes(termo);
                }
            }

            inputEl.addEventListener('input', () => {
                inputBuscaPrincipal = inputEl;
                if (painelHistorico) painelHistorico.style.display = 'none';
                mostrarSugestoes(inputEl.value);
            });

            inputEl.addEventListener('focus', () => {
                inputBuscaPrincipal = inputEl;
                if (inputEl.value.trim()) {
                    mostrarSugestoes(inputEl.value);
                }
            });

            inputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    executarPesquisa();
                }
            });

            if (btnLupa) {
                btnLupa.style.cursor = 'pointer';
                btnLupa.addEventListener('click', (e) => {
                    e.preventDefault();
                    executarPesquisa();
                });
            }
        });

        if (linkRelogio && painelHistorico) {
            linkRelogio.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                todosDropdowns.forEach(d => d.dropdown.style.display = 'none');
                const aberto = painelHistorico.style.display === 'block';
                if (!aberto) {
                    renderizarPainelHistorico();
                    painelHistorico.style.display = 'block';
                } else {
                    painelHistorico.style.display = 'none';
                }
            });
        }

        document.addEventListener('click', (e) => {
            todosDropdowns.forEach(({ container, dropdown }) => {
                if (!container.contains(e.target)) {
                    dropdown.style.display = 'none';
                }
            });
            if (painelHistorico && linkRelogio && !painelHistorico.contains(e.target) && !linkRelogio.contains(e.target)) {
                painelHistorico.style.display = 'none';
            }
        });
    });
})();

/* ================= RENDERIZAÇÃO DA PÁGINA DE FAVORITOS (favoritos.html) ================= */
(function () {
    document.addEventListener('DOMContentLoaded', () => {
        const gridEl = document.getElementById('grid-pagina-favoritos');
        if (!gridEl) return;

        const STORAGE_FAV = 'newastra_favoritos';
        const STORAGE_SLUGS = 'favoritosNewAstra';

        const contadorEl = document.getElementById('contador-pagina-favoritos');
        const btnLimparTodos = document.getElementById('btn-limpar-todos-favoritos');

        const mapaProdutos = {
            'raquete-pro-padel-x1': { nome: 'RAQUETE PRO PADEL X1', preco: 349.90, imagem: './img/raquete-principal.jpeg', categoria: 'PADEL' },
            'garrafa-sport-flow': { nome: 'GARRAFA SPORT-FLOW THERMAL', preco: 89.90, imagem: './img/garrafa_principal.png', categoria: 'HIDRATAÇÃO' },
            'bola-basqueteball-elite': { nome: 'BOLA BASQUETEBALL ELITE GRIP', preco: 159.90, imagem: './img/bola-principal.jpeg', categoria: 'BASQUETE' },
            'tenis-velocity': { nome: 'TÊNIS VELOCITY MAX PRO', preco: 429.90, imagem: './img/tenis_principal.png', categoria: 'CORRIDA' },
            'conjunto-style': { nome: 'CONJUNTO STYLE COURT FEMININO', preco: 119.90, imagem: './img/conjunto_principal.png', categoria: 'VESTUÁRIO' },
            'bolsa-active': { nome: 'BOLSA ACTIVE RUNNER DUFFEL', preco: 229.90, imagem: './img/bolsa_principal.jpg', categoria: 'ACESSÓRIOS' },
            'mochila-adidas-urban': { nome: 'MOCHILA ADIDAS URBAN SPORT', preco: 299.90, imagem: './img/mochila-principal.jpeg', categoria: 'MOCHILAS' },
            'legging-motion-fit': { nome: 'LEGGING MOTION FIT FEMININA', preco: 149.90, imagem: './img/calça_principal.png', categoria: 'VESTUÁRIO' },
            'luva-grip-force': { nome: 'LUVA GRIP FORCE TRAINING', preco: 69.90, imagem: './img/luva_principal.png', categoria: 'ACADEMIA' },
            'jaqueta-nasa': { nome: 'JAQUETA NASA ACTIVE UNISSEX', preco: 279.90, imagem: './img/jaqueta_principal.png', categoria: 'VESTUÁRIO' },
            'fone-sportbeat': { nome: 'FONE SPORTBEAT WIRELESS', preco: 189.90, imagem: './img/fone_principal.png', categoria: 'ELETRÔNICOS' },
            'viseira-speed': { nome: 'VISEIRA SPEED PERFORMANCE', preco: 79.90, imagem: './img/viseira_principal.png', categoria: 'OUTDOOR' }
        };

        function sincronizarPerfilECarrinho() {
            try {
                const perfil = JSON.parse(localStorage.getItem('perfilNewAstra') || '{}');
                const nomeEl = document.getElementById('nome-perfil-fav');
                const imgEl = document.getElementById('img-perfil-fav');
                if (nomeEl && perfil.nomeExibicao) nomeEl.textContent = perfil.nomeExibicao;
                if (imgEl && perfil.foto) imgEl.src = perfil.foto;

                const carrinho = JSON.parse(localStorage.getItem('carrinhoNewAstra') || '[]');
                const totalCart = Array.isArray(carrinho) ? carrinho.reduce((s, i) => s + (i.quantidade || 1), 0) : 0;
                document.querySelectorAll('.cart-count').forEach(c => c.textContent = totalCart);
            } catch {}
        }

        function obterListaFavoritos() {
            let lista = [];
            try {
                lista = JSON.parse(localStorage.getItem(STORAGE_FAV) || '[]');
            } catch {
                lista = [];
            }

            try {
                const slugs = JSON.parse(localStorage.getItem(STORAGE_SLUGS) || '[]');
                if (Array.isArray(slugs)) {
                    slugs.forEach(slug => {
                        const info = mapaProdutos[slug];
                        if (info && !lista.some(item => item.nome.toUpperCase() === info.nome.toUpperCase())) {
                            lista.push({
                                id: `produto.html?id=${slug}|${info.nome}`,
                                nome: info.nome,
                                href: `produto.html?id=${slug}`,
                                imagem: info.imagem,
                                preco: info.preco,
                                categoria: info.categoria
                            });
                        }
                    });
                }
            } catch {}

            return lista;
        }

        function salvarListaFavoritos(lista) {
            localStorage.setItem(STORAGE_FAV, JSON.stringify(lista));
            const slugs = lista.map(item => {
                const match = (item.href || '').match(/id=([^&]+)/);
                return match ? match[1] : item.nome;
            });
            localStorage.setItem(STORAGE_SLUGS, JSON.stringify(slugs));

            document.querySelectorAll('.fav-count').forEach(badge => {
                badge.textContent = lista.length;
                badge.style.display = lista.length > 0 ? 'inline-flex' : 'none';
            });
        }

        function formatarBRL(valor) {
            return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        }

        function renderizarFavoritos() {
            const favs = obterListaFavoritos();

            if (contadorEl) {
                contadorEl.textContent = favs.length === 0
                    ? 'Você ainda não salvou nenhum produto.'
                    : `${favs.length} ${favs.length === 1 ? 'produto salvo' : 'produtos salvos'} na sua lista`;
            }

            if (btnLimparTodos) {
                btnLimparTodos.style.display = favs.length > 0 ? 'inline-flex' : 'none';
            }

            if (favs.length === 0) {
                gridEl.style.display = 'block';
                gridEl.innerHTML = `
                    <div class="estado-vazio-fav">
                        <i class="fa-regular fa-heart"></i>
                        <h3>Sua lista de favoritos está vazia</h3>
                        <p>Clique no coração dos produtos que você mais gostar para salvá-los aqui.</p>
                        <a href="home.html" class="btn-explorar-fav">EXPLORAR PRODUTOS</a>
                    </div>
                `;
                return;
            }

            gridEl.style.display = 'grid';
            gridEl.innerHTML = favs.map((item, index) => `
                <article class="card-favorito-item">
                    <div>
                        <div class="card-fav-topo">
                            <span class="tag-cat-fav">${item.categoria || 'DESTAQUE'}</span>
                            <button type="button" class="btn-remover-fav" data-index="${index}" title="Remover dos favoritos">
                                <i class="fa-solid fa-heart-crack"></i>
                            </button>
                        </div>
                        <a href="${item.href || 'home.html'}" class="thumb-fav">
                            <img src="${item.imagem || './img/tenis_principal.png'}" alt="${item.nome}">
                        </a>
                        <h3 class="titulo-fav">
                            <a href="${item.href || 'home.html'}">${item.nome}</a>
                        </h3>
                    </div>
                    <div>
                        <div class="preco-fav">${item.preco > 0 ? formatarBRL(item.preco) : 'Confira na página'}</div>
                        <div class="acoes-card-fav">
                            <a href="${item.href || 'home.html'}" class="btn-ver-prod-fav">VER PRODUTO</a>
                            <button type="button" class="btn-add-cart-fav" data-index="${index}" title="Adicionar ao Carrinho">
                                <i class="fa-solid fa-cart-plus"></i>
                            </button>
                        </div>
                    </div>
                </article>
            `).join('');

            gridEl.querySelectorAll('.btn-remover-fav').forEach(btn => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.dataset.index);
                    const lista = obterListaFavoritos();
                    lista.splice(idx, 1);
                    salvarListaFavoritos(lista);
                    renderizarFavoritos();
                });
            });

            gridEl.querySelectorAll('.btn-add-cart-fav').forEach(btn => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.dataset.index);
                    const item = obterListaFavoritos()[idx];
                    if (!item) return;

                    const matchSlug = (item.href || '').match(/id=([^&]+)/);
                    const slug = matchSlug ? matchSlug[1] : item.nome.toLowerCase().replace(/\s+/g, '-');

                    let carrinho = [];
                    try {
                        carrinho = JSON.parse(localStorage.getItem('carrinhoNewAstra') || '[]');
                    } catch {}

                    const existente = carrinho.find(c => c.slug === slug);
                    if (existente) {
                        existente.quantidade += 1;
                    } else {
                        carrinho.push({
                            id: Date.now(),
                            slug: slug,
                            nome: item.nome,
                            tamanho: 'ÚNICO',
                            preco: item.preco || 99.90,
                            imagem: item.imagem || './img/tenis_principal.png',
                            quantidade: 1
                        });
                    }

                    localStorage.setItem('carrinhoNewAstra', JSON.stringify(carrinho));
                    const totalItens = carrinho.reduce((soma, p) => soma + p.quantidade, 0);
                    document.querySelectorAll('.cart-count').forEach(c => c.textContent = totalItens);

                    alert(`${item.nome} adicionado ao carrinho!`);
                });
            });
        }

        if (btnLimparTodos) {
            btnLimparTodos.addEventListener('click', () => {
                if (confirm('Deseja remover todos os produtos dos seus favoritos?')) {
                    salvarListaFavoritos([]);
                    renderizarFavoritos();
                }
            });
        }

        sincronizarPerfilECarrinho();
        renderizarFavoritos();
    });
})();

(function () {
    document.addEventListener('DOMContentLoaded', () => {
        const STORAGE_LEMBRETES = 'lembretesNewAstra';
        const STORAGE_CONFIG = 'configNewAstra';
        const STORAGE_PEDIDOS = 'pedidosNewAstra';

        function obterLembretesSalvos() {
            try {
                const dados = JSON.parse(localStorage.getItem(STORAGE_LEMBRETES) || '[]');
                return Array.isArray(dados) ? dados : [];
            } catch {
                return [];
            }
        }

        function salvarLembretesSalvos(lista) {
            localStorage.setItem(STORAGE_LEMBRETES, JSON.stringify(lista));
        }

        /* ---------- 1. MENU LATERAL (3 BARRINHAS) ---------- */
        const btnMenu = document.getElementById('menuToggle');
        if (btnMenu) {
            const styleMenu = document.createElement('style');
            styleMenu.textContent = `
                #astra-menu-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(15, 23, 42, 0.55);
                    backdrop-filter: blur(3px);
                    z-index: 99998;
                    opacity: 0;
                    visibility: hidden;
                    transition: opacity 0.25s ease, visibility 0.25s ease;
                }
                #astra-menu-overlay.aberto {
                    opacity: 1;
                    visibility: visible;
                }

                #astra-side-drawer {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 300px;
                    max-width: 85vw;
                    height: 100vh;
                    background: #ffffff;
                    z-index: 99999;
                    box-shadow: 12px 0 36px rgba(15, 23, 42, 0.22);
                    transform: translateX(-100%);
                    transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
                    display: flex;
                    flex-direction: column;
                    font-family: inherit;
                }
                #astra-side-drawer.aberto {
                    transform: translateX(0);
                }

                .drawer-header {
                    background: linear-gradient(135deg, #29235C 0%, #1b1740 100%);
                    color: #ffffff;
                    padding: 22px 18px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                }
                .drawer-user {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    text-decoration: none;
                    color: #ffffff;
                }
                .drawer-user img {
                    width: 48px;
                    height: 48px;
                    border-radius: 50%;
                    object-fit: cover;
                    border: 2px solid rgba(255, 255, 255, 0.35);
                }
                .drawer-user-info strong {
                    display: block;
                    font-size: 14px;
                    font-weight: 800;
                }
                .drawer-user-info span {
                    font-size: 11px;
                    color: #cbd5e1;
                }
                .drawer-close-btn {
                    width: 34px;
                    height: 34px;
                    border-radius: 10px;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    background: rgba(255, 255, 255, 0.08);
                    color: #ffffff;
                    font-size: 16px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .drawer-close-btn:hover { background: rgba(255, 255, 255, 0.2); }

                .drawer-body {
                    flex: 1;
                    padding: 18px 14px;
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .drawer-item {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    width: 100%;
                    padding: 13px 14px;
                    border-radius: 12px;
                    border: none;
                    background: transparent;
                    text-decoration: none;
                    color: #1e293b;
                    font-family: inherit;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    text-align: left;
                    transition: background 0.18s, color 0.18s;
                }
                .drawer-item:hover, .drawer-item.ativo {
                    background: #eef2ff;
                    color: #29235C;
                }
                .drawer-item-left {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .drawer-item-left i {
                    width: 20px;
                    text-align: center;
                    font-size: 16px;
                    color: #29235C;
                }
                .drawer-badge-qtd {
                    background: #29235C;
                    color: #ffffff;
                    font-size: 11px;
                    font-weight: 800;
                    padding: 2px 8px;
                    border-radius: 999px;
                }
                .drawer-divider {
                    height: 1px;
                    background: #e2e8f0;
                    margin: 10px 6px;
                }
                .drawer-item.sair {
                    color: #dc2626;
                    margin-top: auto;
                }
                .drawer-item.sair i {
                    color: #dc2626;
                }
                .drawer-item.sair:hover {
                    background: #fef2f2;
                }
            `;
            document.head.appendChild(styleMenu);

            const overlay = document.createElement('div');
            overlay.id = 'astra-menu-overlay';

            const drawer = document.createElement('aside');
            drawer.id = 'astra-side-drawer';

            document.body.append(overlay, drawer);

            const paginaAtual = (window.location.pathname.split('/').pop() || '').toLowerCase();

            function renderizarDrawer() {
                const perfil = typeof obterPerfilUsuario === 'function'
                    ? obterPerfilUsuario()
                    : { nomeExibicao: 'Usuário', email: '', foto: './img/perfil_foto.jpg' };

                const qtdLembretes = obterLembretesSalvos().length;

                drawer.innerHTML = `
                    <div class="drawer-header">
                        <a href="perfil.html" class="drawer-user">
                            <img src="${perfil.foto || './img/perfil_foto.jpg'}" alt="Perfil">
                            <div class="drawer-user-info">
                                <strong>${perfil.nomeExibicao || 'Usuário'}</strong>
                                <span>${perfil.email || 'Minha conta New Astra'}</span>
                            </div>
                        </a>
                        <button type="button" class="drawer-close-btn" id="btn-fechar-drawer" title="Fechar">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>

                    <div class="drawer-body">
                        <a href="perfil.html" class="drawer-item ${paginaAtual === 'perfil.html' ? 'ativo' : ''}">
                            <span class="drawer-item-left">
                                <i class="fa-regular fa-user"></i>
                                <span>Meu Perfil</span>
                            </span>
                            <i class="fa-solid fa-chevron-right" style="font-size:11px; color:#94a3b8;"></i>
                        </a>

                        <a href="historico_pedido.html" class="drawer-item ${paginaAtual === 'historico_pedido.html' ? 'ativo' : ''}">
                            <span class="drawer-item-left">
                                <i class="fa-solid fa-box-open"></i>
                                <span>Meus Pedidos & Notas Fiscais</span>
                            </span>
                            <i class="fa-solid fa-chevron-right" style="font-size:11px; color:#94a3b8;"></i>
                        </a>

                        <a href="calendario.html" class="drawer-item ${paginaAtual === 'calendario.html' ? 'ativo' : ''}">
                            <span class="drawer-item-left">
                                <i class="fa-regular fa-calendar-days"></i>
                                <span>Calendário e Lembretes</span>
                            </span>
                            ${qtdLembretes > 0 ? `<span class="drawer-badge-qtd">${qtdLembretes}</span>` : '<i class="fa-solid fa-chevron-right" style="font-size:11px; color:#94a3b8;"></i>'}
                        </a>

                        <a href="configuracoes.html" class="drawer-item ${paginaAtual === 'configuracoes.html' ? 'ativo' : ''}">
                            <span class="drawer-item-left">
                                <i class="fa-solid fa-gear"></i>
                                <span>Configurações do Site</span>
                            </span>
                            <i class="fa-solid fa-chevron-right" style="font-size:11px; color:#94a3b8;"></i>
                        </a>

                        <div class="drawer-divider"></div>

                        <button type="button" class="drawer-item sair" id="btn-sair-conta-menu">
                            <span class="drawer-item-left">
                                <i class="fa-solid fa-right-from-bracket"></i>
                                <span>Sair da Conta</span>
                            </span>
                        </button>
                    </div>
                `;

                drawer.querySelector('#btn-fechar-drawer')?.addEventListener('click', fecharDrawer);

                drawer.querySelector('#btn-sair-conta-menu')?.addEventListener('click', () => {
                    localStorage.removeItem('usuarioLogado');
                    if (typeof mostrarNotificacao === 'function') {
                        mostrarNotificacao('Você saiu da sua conta. Até logo!', 'info');
                    }
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 800);
                });
            }

            function abrirDrawer() {
                renderizarDrawer();
                overlay.classList.add('aberto');
                drawer.classList.add('aberto');
            }

            function fecharDrawer() {
                overlay.classList.remove('aberto');
                drawer.classList.remove('aberto');
            }

            btnMenu.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopImmediatePropagation();
                if (drawer.classList.contains('aberto')) {
                    fecharDrawer();
                } else {
                    abrirDrawer();
                }
            }, true);

            overlay.addEventListener('click', fecharDrawer);
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') fecharDrawer();
            });
        }

        /* ---------- 2. LÓGICA DA PÁGINA CALENDARIO.HTML ---------- */
        const gridDiasCal = document.getElementById('cal-dias-grid');
        if (gridDiasCal) {
            const eventosOficiais = [
                { titulo: 'Black Sports Week New Astra', data: '2026-11-27', desc: 'Até 45% OFF em tênis, raquetes e vestuário.' },
                { titulo: 'Drop Coleção Verão Performance', data: '2026-12-05', desc: 'Lançamento de regatas UV50+ e acessórios outdoor.' },
                { titulo: 'Natal Esportivo & Frete Grátis', data: '2026-12-18', desc: 'Cupom ASTRA10 ativo para compras acima de R$ 150.' }
            ];

            let dataAtualCal = new Date(2026, 10, 1);

            function renderizarCalendarioMensal() {
                const ano = dataAtualCal.getFullYear();
                const mes = dataAtualCal.getMonth();
                const tituloMesEl = document.getElementById('cal-titulo-mes');
                if (tituloMesEl) {
                    tituloMesEl.textContent = dataAtualCal.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
                }

                const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
                const totalDiasMes = new Date(ano, mes + 1, 0).getDate();
                const lembretes = obterLembretesSalvos();
                const todasDatasMarcadas = [
                    ...eventosOficiais.map(e => e.data),
                    ...lembretes.map(l => l.data)
                ];

                let html = '';
                for (let i = 0; i < primeiroDiaSemana; i++) {
                    html += '<div class="cal-dia vazio"></div>';
                }

                const hoje = new Date();
                for (let dia = 1; dia <= totalDiasMes; dia++) {
                    const iso = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
                    const ehHoje = hoje.getFullYear() === ano && hoje.getMonth() === mes && hoje.getDate() === dia;
                    const temEvento = todasDatasMarcadas.includes(iso);

                    html += `<div class="cal-dia ${ehHoje ? 'hoje' : ''} ${temEvento ? 'tem-evento' : ''}" data-iso="${iso}">${dia}</div>`;
                }

                gridDiasCal.innerHTML = html;

                gridDiasCal.querySelectorAll('.cal-dia.tem-evento').forEach(el => {
                    el.addEventListener('click', () => {
                        const iso = el.dataset.iso;
                        const evs = eventosOficiais.filter(e => e.data === iso).map(e => e.titulo);
                        const lembs = obterLembretesSalvos().filter(l => l.data === iso).map(l => l.titulo);
                        const nomes = [...evs, ...lembs].join(' • ');
                        if (typeof mostrarNotificacao === 'function') {
                            mostrarNotificacao(`Agendado para ${iso.split('-').reverse().join('/')}: ${nomes}`, 'info');
                        }
                    });
                });
            }

            function renderizarEventosOficiais() {
                const container = document.getElementById('lista-eventos-oficiais');
                if (!container) return;
                const lembretes = obterLembretesSalvos();

                container.innerHTML = eventosOficiais.map((ev, idx) => {
                    const jaAtivo = lembretes.some(l => l.titulo === ev.titulo);
                    const dataBR = ev.data.split('-').reverse().join('/');
                    return `
                        <div class="item-cal-card">
                            <div>
                                <strong>${ev.titulo}</strong>
                                <span>${ev.desc} (${dataBR})</span>
                            </div>
                            <button type="button" class="btn-acao-lembrete ${jaAtivo ? 'ativo' : ''}" data-idx="${idx}">
                                <i class="fa-${jaAtivo ? 'solid' : 'regular'} fa-bell"></i> ${jaAtivo ? 'Lembrete Ativo' : 'Lembrar-me'}
                            </button>
                        </div>
                    `;
                }).join('');

                container.querySelectorAll('.btn-acao-lembrete').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const ev = eventosOficiais[Number(btn.dataset.idx)];
                        let lista = obterLembretesSalvos();
                        const existe = lista.some(l => l.titulo === ev.titulo);
                        if (existe) {
                            lista = lista.filter(l => l.titulo !== ev.titulo);
                        } else {
                            lista.push({ id: Date.now(), tipo: 'Promoção Oficial', titulo: ev.titulo, data: ev.data });
                            if (typeof mostrarNotificacao === 'function') mostrarNotificacao(`Lembrete ativado para ${ev.titulo}!`, 'info');
                        }
                        salvarLembretesSalvos(lista);
                        renderizarEventosOficiais();
                        renderizarMeusLembretes();
                        renderizarCalendarioMensal();
                    });
                });
            }

            function renderizarMeusLembretes() {
                const container = document.getElementById('lista-meus-lembretes');
                const qtdEl = document.getElementById('qtd-lembretes-pag');
                if (!container) return;

                const lista = obterLembretesSalvos();
                if (qtdEl) qtdEl.textContent = lista.length;

                if (lista.length === 0) {
                    container.innerHTML = `
                        <div style="text-align:center; padding:26px 16px; border:1px dashed #cbd5e1; border-radius:12px; color:#64748b; font-size:13px;">
                            Nenhum lembrete salvo ainda.<br>Adicione acima uma data de promoção ou produto que deseja acompanhar!
                        </div>
                    `;
                    return;
                }

                container.innerHTML = lista.map(item => {
                    const dataFormatada = /^\d{4}-\d{2}-\d{2}$/.test(item.data)
                        ? item.data.split('-').reverse().join('/')
                        : item.data;
                    return `
                        <div class="item-cal-card">
                            <div>
                                <strong>${item.titulo}</strong>
                                <span>${item.tipo} • Data: ${dataFormatada}</span>
                            </div>
                            <button type="button" class="btn-excluir-lemb" data-id="${item.id}" title="Remover lembrete">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    `;
                }).join('');

                container.querySelectorAll('.btn-excluir-lemb').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = Number(btn.dataset.id);
                        salvarLembretesSalvos(obterLembretesSalvos().filter(l => l.id !== id));
                        renderizarMeusLembretes();
                        renderizarEventosOficiais();
                        renderizarCalendarioMensal();
                    });
                });
            }

            document.getElementById('cal-prev-mes')?.addEventListener('click', () => {
                dataAtualCal.setMonth(dataAtualCal.getMonth() - 1);
                renderizarCalendarioMensal();
            });
            document.getElementById('cal-next-mes')?.addEventListener('click', () => {
                dataAtualCal.setMonth(dataAtualCal.getMonth() + 1);
                renderizarCalendarioMensal();
            });

            document.getElementById('form-novo-lembrete')?.addEventListener('submit', (e) => {
                e.preventDefault();
                const tituloInput = document.getElementById('input-titulo-lembrete');
                const dataInput = document.getElementById('input-data-lembrete');
                if (!tituloInput.value.trim() || !dataInput.value) return;

                const lista = obterLembretesSalvos();
                lista.unshift({
                    id: Date.now(),
                    tipo: 'Lembrete Personalizado',
                    titulo: tituloInput.value.trim(),
                    data: dataInput.value
                });
                salvarLembretesSalvos(lista);
                tituloInput.value = '';
                dataInput.value = '';

                if (typeof mostrarNotificacao === 'function') {
                    mostrarNotificacao('Lembrete adicionado ao seu calendário!', 'sucesso');
                }
                renderizarMeusLembretes();
                renderizarCalendarioMensal();
            });

            renderizarCalendarioMensal();
            renderizarEventosOficiais();
            renderizarMeusLembretes();
        }

        /* ---------- 3. LÓGICA DA PÁGINA CONFIGURACOES.HTML ---------- */
        const btnSalvarPref = document.getElementById('btn-salvar-preferencias');
        if (btnSalvarPref) {
            const configPadrao = {
                notifPromo: true,
                notifEstoque: true,
                notifPedidos: true,
                esporteFav: 'todos',
                salvarHistorico: true
            };

            let configAtual = { ...configPadrao };
            try {
                const salva = JSON.parse(localStorage.getItem(STORAGE_CONFIG) || '{}');
                configAtual = { ...configPadrao, ...salva };
            } catch {}

            const elPromo = document.getElementById('cfg-notif-promo');
            const elEstoque = document.getElementById('cfg-notif-estoque');
            const elPedidos = document.getElementById('cfg-notif-pedidos');
            const elEsporte = document.getElementById('cfg-esporte-fav');
            const elHist = document.getElementById('cfg-salvar-historico');

            if (elPromo) elPromo.checked = configAtual.notifPromo;
            if (elEstoque) elEstoque.checked = configAtual.notifEstoque;
            if (elPedidos) elPedidos.checked = configAtual.notifPedidos;
            if (elEsporte) elEsporte.value = configAtual.esporteFav;
            if (elHist) elHist.checked = configAtual.salvarHistorico;

            btnSalvarPref.addEventListener('click', () => {
                const novaConfig = {
                    notifPromo: elPromo ? elPromo.checked : true,
                    notifEstoque: elEstoque ? elEstoque.checked : true,
                    notifPedidos: elPedidos ? elPedidos.checked : true,
                    esporteFav: elEsporte ? elEsporte.value : 'todos',
                    salvarHistorico: elHist ? elHist.checked : true
                };
                localStorage.setItem(STORAGE_CONFIG, JSON.stringify(novaConfig));
                if (typeof mostrarNotificacao === 'function') {
                    mostrarNotificacao('Configurações do site salvas com sucesso!', 'sucesso');
                }
            });

            document.getElementById('btn-resetar-conta')?.addEventListener('click', () => {
                if (!confirm('Tem certeza que deseja limpar os dados salvos no navegador e sair?')) return;
                localStorage.removeItem('usuarioLogado');
                localStorage.removeItem('perfilNewAstra');
                localStorage.removeItem('newastra_favoritos');
                localStorage.removeItem('favoritosNewAstra');
                localStorage.removeItem(STORAGE_LEMBRETES);
                localStorage.removeItem(STORAGE_CONFIG);
                window.location.href = 'index.html';
            });
        }

        /* ---------- 4. LÓGICA DA PÁGINA HISTORICO_PEDIDO.HTML ---------- */
        const containerPedidos = document.getElementById('lista-pedidos-perfil');
        if (containerPedidos) {
            const pedidosExemplo = [
                {
                    id: 'AST-2026-8491',
                    dataCompra: '14/11/2026 às 16:42',
                    dataEmissaoNF: '14/11/2026 às 17:05',
                    dataEntrega: 'Entregue em 18/11/2026',
                    status: 'entregue',
                    statusTexto: 'Entregue',
                    pagamento: 'PIX (5% de desconto)',
                    frete: 0,
                    desconto: 24.95,
                    nfNumero: '000.148.920',
                    nfSerie: '001',
                    chaveAcesso: '3526 1112 3456 7800 0199 5500 1000 1489 2019 4827 1043',
                    itens: [
                        { nome: 'Tênis Corrida Velocity Max Pro', qtd: 1, unitario: 379.90, img: './img/tenis_principal.png' },
                        { nome: 'Garrafa Térmica Inox 750ml Astra', qtd: 1, unitario: 119.00, img: './img/garrafa_principal.png' }
                    ]
                },
                {
                    id: 'AST-2026-9034',
                    dataCompra: '24/11/2026 às 10:15',
                    dataEmissaoNF: '24/11/2026 às 10:38',
                    dataEntrega: 'Previsão: 28/11/2026',
                    status: 'transito',
                    statusTexto: 'Em Transporte',
                    pagamento: 'Cartão de Crédito (3x sem juros)',
                    frete: 18.90,
                    desconto: 0,
                    nfNumero: '000.152.411',
                    nfSerie: '001',
                    chaveAcesso: '3526 1112 3456 7800 0199 5500 1000 1524 1118 3920 5518',
                    itens: [
                        { nome: 'Raquete Padel Carbon Pro Control', qtd: 1, unitario: 649.90, img: './img/raquete-principal.jpeg' }
                    ]
                }
            ];

            function resolverImagemProduto(item) {
                if (item.img && !item.img.includes('logo.png')) return item.img;
                if (item.imagem && !item.imagem.includes('logo.png')) return item.imagem;
                if (item.foto && !item.foto.includes('logo.png')) return item.foto;

                const nome = (item.nome || '').toLowerCase();
                if (nome.includes('tênis') || nome.includes('tenis') || nome.includes('velocity')) return './img/tenis_principal.png';
                if (nome.includes('garrafa')) return './img/garrafa_principal.png';
                if (nome.includes('raquete') || nome.includes('padel')) return './img/raquete-principal.jpeg';
                if (nome.includes('jaqueta') || nome.includes('nasa')) return './img/jaqueta_principal.png';
                if (nome.includes('luva')) return './img/luva_principal.png';
                if (nome.includes('bola')) return './img/bola_principal.png';
                if (nome.includes('camisa') || nome.includes('regata')) return './img/camisa_principal.png';
                if (nome.includes('mochila') || nome.includes('bolsa')) return './img/mochila_principal.png';

                return './img/tenis_principal.png';
            }

            let pedidosSalvos = [];
            try {
                const dados = JSON.parse(localStorage.getItem(STORAGE_PEDIDOS) || '[]');
                if (Array.isArray(dados)) pedidosSalvos = dados;
            } catch {}

            const todosPedidos = [...pedidosSalvos, ...pedidosExemplo];
            let filtroAtual = 'todos';
            let chaveAtualModal = '';

            const formatarBRL = (valor) => Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

            function calcularTotalPedido(pedido) {
                const subtotal = pedido.itens.reduce((acc, item) => acc + (item.unitario * item.qtd), 0);
                return subtotal + (pedido.frete || 0) - (pedido.desconto || 0);
            }

            function renderizarListaPedidos() {
                const filtrados = filtroAtual === 'todos'
                    ? todosPedidos
                    : todosPedidos.filter(p => p.status === filtroAtual);

                if (filtrados.length === 0) {
                    containerPedidos.innerHTML = '<p style="text-align:center; color:#64748b; padding:24px;">Nenhum pedido encontrado neste filtro.</p>';
                    return;
                }

                containerPedidos.innerHTML = filtrados.map((pedido) => {
                    const total = calcularTotalPedido(pedido);
                    return `
                        <article class="pedido-card">
                            <div class="pedido-card-topo">
                                <div class="pedido-meta-grupo">
                                    <div class="pedido-meta-item">
                                        <span>Pedido</span>
                                        <strong>#${pedido.id}</strong>
                                    </div>
                                    <div class="pedido-meta-item">
                                        <span>Data da Compra</span>
                                        <strong>${pedido.dataCompra}</strong>
                                    </div>
                                    <div class="pedido-meta-item">
                                        <span>Entrega</span>
                                        <strong>${pedido.dataEntrega}</strong>
                                    </div>
                                    <div class="pedido-meta-item">
                                        <span>Valor Total</span>
                                        <strong>${formatarBRL(total)}</strong>
                                    </div>
                                </div>
                                <span class="pedido-status-badge ${pedido.status}">
                                    <i class="fa-solid ${pedido.status === 'entregue' ? 'fa-circle-check' : 'fa-truck-fast'}"></i>
                                    ${pedido.statusTexto}
                                </span>
                            </div>

                            <div class="pedido-card-corpo">
                                <div class="pedido-itens-resumo">
                                    ${pedido.itens.map(item => {
                                        const fotoProduto = resolverImagemProduto(item);
                                        return `
                                            <div class="pedido-item-linha">
                                                <img src="${fotoProduto}" alt="${item.nome}" onerror="this.onerror=null; this.src='./img/tenis_principal.png'">
                                                <div>
                                                    <strong>${item.nome}</strong>
                                                    <span>Qtd: ${item.qtd} • Unitário: ${formatarBRL(item.unitario)}</span>
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>

                                <div class="pedido-acoes-nf">
                                    <span class="pedido-nf-numero"><i class="fa-solid fa-file-invoice"></i> NF-e nº ${pedido.nfNumero}</span>
                                    <button type="button" class="btn-ver-nf" data-pedido-id="${pedido.id}">
                                        <i class="fa-solid fa-receipt"></i> Resumo da Nota Fiscal
                                    </button>
                                </div>
                            </div>
                        </article>
                    `;
                }).join('');

                containerPedidos.querySelectorAll('.btn-ver-nf').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const pedido = todosPedidos.find(p => p.id === btn.dataset.pedidoId);
                        if (pedido) abrirResumoNotaFiscal(pedido);
                    });
                });
            }

            const modalOverlay = document.getElementById('nf-modal-overlay');
            const modalTitulo = document.getElementById('nf-modal-titulo');
            const modalCorpo = document.getElementById('nf-modal-corpo');

            function abrirResumoNotaFiscal(pedido) {
                const subtotal = pedido.itens.reduce((acc, item) => acc + (item.unitario * item.qtd), 0);
                const total = calcularTotalPedido(pedido);
                const tributosAprox = total * 0.184;
                chaveAtualModal = pedido.chaveAcesso;

                let nomeCliente = 'Cliente New Astra';
                try {
                    const u = JSON.parse(localStorage.getItem('usuarioLogado') || '{}');
                    if (u.nome) nomeCliente = u.nome;
                } catch {}

                if (modalTitulo) modalTitulo.textContent = `Resumo da Nota Fiscal — NF-e nº ${pedido.nfNumero}`;
                if (modalCorpo) {
                    modalCorpo.innerHTML = `
                        <div class="nf-bloco-info">
                            <div>
                                <span>Emitente</span>
                                <strong>NEW ASTRA ARTIGOS ESPORTIVOS LTDA</strong>
                            </div>
                            <div>
                                <span>CNPJ / Inscrição Estadual</span>
                                <strong>12.345.678/0001-99 • ISENTO</strong>
                            </div>
                            <div>
                                <span>Destinatário</span>
                                <strong>${nomeCliente}</strong>
                            </div>
                            <div>
                                <span>Pedido Vinculado</span>
                                <strong>#${pedido.id} (Série ${pedido.nfSerie})</strong>
                            </div>
                            <div>
                                <span>Data da Compra</span>
                                <strong>${pedido.dataCompra}</strong>
                            </div>
                            <div>
                                <span>Data de Emissão da NF-e</span>
                                <strong>${pedido.dataEmissaoNF}</strong>
                            </div>
                            <div>
                                <span>Status / Previsão de Entrega</span>
                                <strong>${pedido.dataEntrega}</strong>
                            </div>
                            <div>
                                <span>Forma de Pagamento</span>
                                <strong>${pedido.pagamento}</strong>
                            </div>
                        </div>

                        <div>
                            <strong style="display:block; font-size:11px; color:#475569; margin-bottom:5px;">CHAVE DE ACESSO DA NF-e (CONSULTA SEFAZ)</strong>
                            <div class="nf-chave-box">${pedido.chaveAcesso}</div>
                        </div>

                        <table class="nf-tabela-itens">
                            <thead>
                                <tr>
                                    <th>Produto</th>
                                    <th>Qtd</th>
                                    <th>Unitário</th>
                                    <th>Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${pedido.itens.map(item => `
                                    <tr>
                                        <td><strong>${item.nome}</strong></td>
                                        <td>${item.qtd}</td>
                                        <td>${formatarBRL(item.unitario)}</td>
                                        <td><strong>${formatarBRL(item.unitario * item.qtd)}</strong></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>

                        <div class="nf-totais-resumo">
                            <div class="nf-totais-linha">
                                <span>Subtotal dos Produtos</span>
                                <span>${formatarBRL(subtotal)}</span>
                            </div>
                            <div class="nf-totais-linha">
                                <span>Frete / Transporte</span>
                                <span>${pedido.frete === 0 ? 'Grátis' : formatarBRL(pedido.frete)}</span>
                            </div>
                            ${pedido.desconto > 0 ? `
                            <div class="nf-totais-linha" style="color:#16a34a;">
                                <span>Desconto Aplicado</span>
                                <span>- ${formatarBRL(pedido.desconto)}</span>
                            </div>` : ''}
                            <div class="nf-totais-linha" style="font-size:11px; color:#64748b;">
                                <span>Valor Aproximado dos Tributos (Lei 12.741/12)</span>
                                <span>${formatarBRL(tributosAprox)}</span>
                            </div>
                            <div class="nf-totais-linha total-geral">
                                <span>VALOR TOTAL DA NOTA FISCAL</span>
                                <span>${formatarBRL(total)}</span>
                            </div>
                        </div>
                    `;
                }

                modalOverlay?.classList.add('aberto');
            }

            document.getElementById('nf-btn-fechar')?.addEventListener('click', () => {
                modalOverlay?.classList.remove('aberto');
            });

            modalOverlay?.addEventListener('click', (e) => {
                if (e.target === modalOverlay) modalOverlay.classList.remove('aberto');
            });

            document.getElementById('nf-btn-copiar-chave')?.addEventListener('click', function () {
                navigator.clipboard?.writeText(chaveAtualModal);
                const textoOriginal = this.innerHTML;
                this.innerHTML = '<i class="fa-solid fa-check"></i> Chave Copiada!';
                setTimeout(() => { this.innerHTML = textoOriginal; }, 2000);
            });

            document.querySelectorAll('.filtro-pedido-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.filtro-pedido-btn').forEach(b => b.classList.remove('ativo'));
                    btn.classList.add('ativo');
                    filtroAtual = btn.dataset.filtro;
                    renderizarListaPedidos();
                });
            });

            renderizarListaPedidos();
        }
    });
})();