// public/js/cliente.js
// getElementById é um método fundamental do JavaScript para manipulação do DOM

// Variável global para armazenar dados do cliente atual
let currentCliente = null;

// Procure na página elemento com o ID btn-novo-cadastro e armazene uma referência a ele na variável btnNovoCadastro
// const btnNovoCadastro = document.getElementById('btn-novo-cadastro');

document.addEventListener('DOMContentLoaded', () => {
    // Elementos das seções
    const identificacaoSection = document.getElementById('identificacao-section');  // identificacaoSection = elemento da seção de identificação por email
    const cadastroSection = document.getElementById('cadastro-section');  // cadastroSection = elemento da seção de cadastro do cliente
    const agendamentoSection = document.getElementById('agendamento-section');  // agendamentoSection = elemento da seção de agendamento de horários

    // Formulários
    const formIdentificacao = document.getElementById('formIdentificacao');
    const formCadastro = document.getElementById('formCadastro');

    // Botões
    const btnNovoCadastro = document.getElementById('btn-novo-cadastro');
    const btnVoltarIdentificacao = document.getElementById('btn-voltar-identificacao');
    const btnTrocarCliente = document.getElementById('btn-trocar-cliente');

    // Campos
    const emailIdentificacao = document.getElementById('email-identificacao');
    const nomeInput = document.getElementById('nome');
    const telefoneInput = document.getElementById('telefone');
    const emailInput = document.getElementById('email');
    const servicoSelect = document.getElementById('servico');

    // Elementos de informação do cliente
    const clienteNomeSpan = document.getElementById('cliente-nome');
    const clienteTelefoneSpan = document.getElementById('cliente-telefone');
    const clienteEmailSpan = document.getElementById('cliente-email');

    const slotsDiv = document.getElementById('slots');

    // Função para mostrar seção específica
    function mostrarSecao(section) {
        identificacaoSection.classList.add('hidden');
        cadastroSection.classList.add('hidden');
        agendamentoSection.classList.add('hidden');
        section.classList.remove('hidden');
    }

    // Identificação por email
    formIdentificacao.addEventListener('submit', async (ev) => {
        ev.preventDefault();  // Evita que a página recarregue ao enviar o formulário

        // CAPTURA E TRATA O EMAIL DIGITADO
    // .trim() → Remove espaços em branco no início/fim
    // .toLowerCase() → Padroniza email em minúsculas

        const email = emailIdentificacao.value.trim().toLowerCase();
        
        // Verifica se o usuário digitou algo
        if (!email) {
            alert('Por favor, digite seu email');
            return;
        }

        // FAZ REQUISIÇÃO À API PARA VERIFICAR SE CLIENTE EXISTE
        // encodeURIComponent() → Protege contra caracteres especiais

        try {
            const res = await fetch(`/api/clientes/email/${encodeURIComponent(email)}`);

            if (res.status === 200) {  // CLIENTE ENCONTRADO (200 = Sucesso)
                // Cliente encontrado
                currentCliente = await res.json();
                mostrarInfoCliente();
                mostrarSecao(agendamentoSection);
                carregarSlots();
            } else if (res.status === 404) {
                // Cliente não encontrado - oferecer cadastro
                if (confirm('Email não encontrado. Deseja fazer um novo cadastro?')) {
                    emailInput.value = email;
                    mostrarSecao(cadastroSection);
                }
            } else {
                throw new Error('Erro ao buscar cliente');
            }
            // CAPTURA ERROS DE REDE OU OUTROS ERROS
        } catch (err) {
            console.error(err);
            alert('Erro ao verificar email. Tente novamente.');
        }
    });

    // Botão para novo cadastro
    btnNovoCadastro.addEventListener('click', () => {
        mostrarSecao(cadastroSection);
    });

    // Voltar para identificação
    btnVoltarIdentificacao.addEventListener('click', () => {
        limparFormularioCadastro();
        mostrarSecao(identificacaoSection);
    });

    // Trocar cliente
    btnTrocarCliente.addEventListener('click', () => {
        currentCliente = null;
        limparFormularios();
        mostrarSecao(identificacaoSection);
    });

    // Mostrar informações do cliente na seção de agendamento
    function mostrarInfoCliente() {
        if (currentCliente) {
            clienteNomeSpan.textContent = currentCliente.nome || currentCliente.home || 'Cliente';  // EXIBE O NOME DO CLIENTE
            clienteTelefoneSpan.textContent = currentCliente.telefone;  // EXIBE O TELEFONE DO CLIENTE
            clienteEmailSpan.textContent = currentCliente.email; // EXIBE O EMAIL DO CLIENTE
        }
    }

    // Cadastrar novo cliente
    formCadastro.addEventListener('submit', async (ev) => {
        ev.preventDefault();  // Evita que a página recarregue ao enviar o formulário
         
        // CAPTURA DADOS DO FORMULÁRIO
        const nome = nomeInput.value.trim();
        const telefone = telefoneInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        
        // VALIDA CAMPOS OBRIGATÓRIOS
        if (!nome || !telefone || !email) {
            alert('Preencha todos os campos obrigatórios');
            return;
        }
        // FAZ REQUISIÇÃO À API PARA CRIAR NOVO CLIENTE....    POST envia dados para um servidor
        try {
            const res = await fetch('/api/clientes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, telefone, email })
            });
            
            // Pegue a resposta da API, converta de JSON para objeto JavaScript e armazene na variável cliente
            const cliente = await res.json();
            
             // VERIFICA SE HOUVE ERRO NA RESPOSTA
            if (!res.ok) {
                alert('Erro: ' + (cliente.error || 'Não foi possível salvar o cadastro'));
                return;
            }
             
            // CADASTRO BEM-SUCEDIDO
            currentCliente = cliente;                   // Armazena cliente logado
            mostrarInfoCliente();                      // Atualiza interface
            mostrarSecao(agendamentoSection);         // Vai para seção de agendamento
            carregarSlots();                         // Carrega horários disponíveis

            // Se acontecer QUALQUER erro no try, capture esse erro e execute este código
        } catch (err) {
            console.error(err);
            alert('Erro ao salvar cadastro');
        }
    });

    // Carregar slots disponíveis
    async function carregarSlots() {
        // ⏳ MOSTRA INDICADOR DE CARREGAMENTO
        slotsDiv.innerHTML = '<div class="loading">Carregando horários disponíveis...</div>';
        try {
            // BUSCA SLOTS DA API
            const res = await fetch('/api/agendamentos/slots');
            const slots = await res.json();  // pegue resposta converte e armazena na variável slots
             
             // VERIFICA SE EXISTEM SLOTS ou horários disponíveis
            if (!Array.isArray(slots) || slots.length === 0) {
                slotsDiv.innerHTML = '<p>Nenhum horário disponível no momento.</p>';
                return;
            }
            // Mostra SLOTS NA TELA
            slotsDiv.innerHTML = '';
            slots.forEach(s => {  
                const slotEl = document.createElement('div');  // Cria elemento para slot
                slotEl.className = 'slot';  
                const date = new Date(s.date); // Converte string ISO para objeto Date

                // CRIA ESTRUTURA HTML DO SLOT, formata data/hora para pt-BR e mostar vagas restantes
                slotEl.innerHTML = `  
                    <strong>${date.toLocaleString('pt-BR')}</strong>  //
                    <div class="meta">Vagas restantes: ${s.capacidade}</div> 
                    <button data-id="${s._id}">
                        <i class="fas fa-calendar-plus"></i>
                        Agendar
                    </button>
                `;
                 
                // ADICIONA EVENTO DE CLIQUE NO BOTÃO
                const btn = slotEl.querySelector('button');
                btn.addEventListener('click', () => abrirConfirmAgendamento(s._id, date));  // Passa ID e data do slot
                slotsDiv.appendChild(slotEl);
            });
        } catch (err) {  // Captura erros de rede ou outros erros
            console.error(err);
            slotsDiv.innerHTML = '<p>Erro ao carregar horários disponíveis.</p>';
        }
    }

    // Confirmar agendamento
    async function abrirConfirmAgendamento(horarioId, date) {

        // VERIFICA SE CLIENTE ESTÁ IDENTIFICADO
        if (!currentCliente) {
            alert('Cliente não identificado. Por favor, identifique-se novamente.');
            mostrarSecao(identificacaoSection);
            return;
        }

        const servico = servicoSelect.value;
        
        // PEDE CONFIRMAÇÃO DO USUÁRIO
        if (!confirm(`Confirma agendamento para ${date.toLocaleString('pt-BR')}?\nServiço: ${servico}\nCliente: ${currentCliente.nome || currentCliente.home}`)) {
            return;
        }
        // Criar corpo da requisição
        const body = {
            clienteId: currentCliente._id,
            horarioId: horarioId,
            servico: servico
        };

        try {
            const res = await fetch('/api/agendamentos', {  // Envia requisição para criar agendamento
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },  // Indica que o corpo da requisição é JSON
                body: JSON.stringify(body)
            });
        
            const data = await res.json();  // Converte resposta JSON para objeto e armazena na variável data
            // Verificar se agendamento foi confirmado
            if (!res.ok) {
                alert('Erro: ' + (data.error || 'Não foi possível agendar'));
                return;
            }

            alert('Agendamento confirmado com sucesso!');
            carregarSlots(); // Recarregar slots para atualizar vagas

        } catch (err) {  // Captura erros de rede ou outros erros
            console.error(err);
            alert('Erro ao realizar agendamento');
        }
    }

    // Limpar formulários
    function limparFormularioCadastro() { 
        nomeInput.value = '';
        telefoneInput.value = '';
        emailInput.value = '';
    }

    function limparFormularios() {                       // Limpa todos os formulários
        limparFormularioCadastro();                     // Limpa formulário de cadastro
        emailIdentificacao.value = '';                 // Limpa campo de email na identificação
        servicoSelect.value = 'Banho e Tosa';         // Reseta seleção de serviço
    }

    // Inicializar na seção de identificação
    mostrarSecao(identificacaoSection);
});
