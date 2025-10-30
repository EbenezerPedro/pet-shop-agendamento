
// public/js/admin.js
document.addEventListener('DOMContentLoaded', () => {
  const horariosList = document.getElementById('horariosList');
  const agendamentosList = document.getElementById('agendamentosList');
  const formHorario = document.getElementById('formHorario');
  
  // Elementos de estatísticas
  const totalHorarios = document.getElementById('totalHorarios');
  const totalAgendamentos = document.getElementById('totalAgendamentos');
  const totalClientes = document.getElementById('totalClientes');
  const totalConcluidos = document.getElementById('totalConcluidos'); 
  const lastUpdate = document.getElementById('lastUpdate');
  const currentTime = document.getElementById('currentTime');
  const horariosCount = document.getElementById('horariosCount');
  const agendamentosCount = document.getElementById('agendamentosCount');

  // Variáveis para controle
  let agendamentoSelecionado = null;
  let statusSelecionado = null;
  let todosAgendamentos = []; // Armazena todos os agendamentos para filtragem
  let filtroAtual = 'all';

  // Atualizar timestamp
  function atualizarTimestamps() {
      const now = new Date();
      const options = { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
      };
      
      lastUpdate.textContent = `Última atualização: ${now.toLocaleDateString('pt-BR', options)}`;
      currentTime.textContent = now.toLocaleTimeString('pt-BR');
  }

  // Carregar estatísticas 
  async function carregarEstatisticas() {
      try {
          const [horariosRes, agendamentosRes] = await Promise.all([
              fetch('/api/admin/horarios'),
              fetch('/api/admin/agendamentos')
          ]);
          
          const horarios = await horariosRes.json();
          const agendamentos = await agendamentosRes.json();
          
          // Armazenar todos os agendamentos para filtragem
          todosAgendamentos = agendamentos;
          
          // Atualizar estatísticas
          totalHorarios.textContent = horarios.length || 0;
          
          const hoje = new Date();
          const agendamentosHoje = agendamentos.filter(a => {
              if (!a.horario?.date) return false;
              const agendamentoDate = new Date(a.horario.date);
              return agendamentoDate.toDateString() === hoje.toDateString();
          }).length;
          
          //  Contar agendamentos concluídos de hoje
          const concluidosHoje = agendamentos.filter(a => {
              if (!a.horario?.date) return false;
              const agendamentoDate = new Date(a.horario.date);
              return a.status === 'concluido' && agendamentoDate.toDateString() === hoje.toDateString();
          }).length;
          
          totalAgendamentos.textContent = agendamentosHoje;
          totalConcluidos.textContent = concluidosHoje; // NOVO
          totalClientes.textContent = new Set(agendamentos.map(a => a.cliente?._id)).size;
          
          horariosCount.textContent = `${horarios.length} horários`;
          agendamentosCount.textContent = `${agendamentos.length} agendamentos`;
          
      } catch (err) {
          console.error('Erro ao carregar estatísticas:', err);
      }
  }

  // Filtrar agendamentos 
  window.filtrarAgendamentos = function(filtro = null) {
      if (filtro) {
          filtroAtual = filtro;
          // Atualizar abas ativas
          document.querySelectorAll('.filter-tab').forEach(tab => {
              tab.classList.remove('active');
          });
          document.querySelector(`.filter-tab[data-filter="${filtro}"]`).classList.add('active');
      }
      
      let agendamentosFiltrados = [...todosAgendamentos];
      
      // Aplicar filtro de período
      const hoje = new Date();
      switch(filtroAtual) {
          case 'hoje':
              agendamentosFiltrados = agendamentosFiltrados.filter(a => {
                  if (!a.horario?.date) return false;
                  const agendamentoDate = new Date(a.horario.date);
                  return agendamentoDate.toDateString() === hoje.toDateString();
              });
              break;
          case 'futuros':
              agendamentosFiltrados = agendamentosFiltrados.filter(a => {
                  if (!a.horario?.date) return false;
                  const agendamentoDate = new Date(a.horario.date);
                  return agendamentoDate >= hoje;
              });
              break;
          // 'all' não filtra por período
      }
      
      // Aplicar filtro de status do select
      const statusFilter = document.getElementById('filterStatus').value;
      if (statusFilter !== 'all') {
          agendamentosFiltrados = agendamentosFiltrados.filter(a => a.status === statusFilter);
      }
      
      // Ordenar por data
      agendamentosFiltrados.sort((a, b) => new Date(a.horario.date) - new Date(b.horario.date));
      
      // Exibir agendamentos filtrados
      exibirAgendamentos(agendamentosFiltrados);
  };

  // Exibir agendamentos na lista
  function exibirAgendamentos(agendamentos) {
      agendamentosList.innerHTML = '';
      
      if (agendamentos.length === 0) {
          agendamentosList.innerHTML = '<div class="text-center text-muted">Nenhum agendamento encontrado.</div>';
          return;
      }
      // Exibir agendamentos na lista
      agendamentos.forEach(a => {
          const d = new Date(a.horario.date);
          const el = document.createElement('div');
          el.className = 'list-item';
          el.innerHTML = `
              <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                  <strong>${d.toLocaleString('pt-BR')}</strong>
                  <span class="status-badge ${getStatusClass(a.status)}">
                      ${formatarStatus(a.status)}
                  </span>
              </div>
              <div class="cliente-info">${a.cliente.nome || a.cliente.home} - ${a.cliente.telefone}</div>
              <div class="meta">Serviço: ${a.servico || 'Banho e Tosa'}</div>
              <div class="meta">Agendado em: ${new Date(a.criadoEm).toLocaleDateString('pt-BR')}</div>
              <div class="list-item-actions">
                  <button class="btn-action btn-status" onclick="abrirModalStatus('${a._id}')">
                      <i class="fas fa-edit"></i>
                      Alterar Status
                  </button>
              </div>
          `;
          agendamentosList.appendChild(el);
      });
  }

  // Funções do Modal de Status 
  window.abrirModalStatus = async function(agendamentoId) {
      try {
          const res = await fetch(`/api/admin/agendamentos/${agendamentoId}`);
          const agendamento = await res.json();
          
          if (!res.ok) {
              alert('Erro ao carregar agendamento: ' + (agendamento.error || 'Erro desconhecido'));
              return;
          }
          
          agendamentoSelecionado = agendamento;
          statusSelecionado = agendamento.status;
          
          // Preencher modal com dados do agendamento
          document.getElementById('modalClienteNome').textContent = agendamento.cliente.nome || agendamento.cliente.home || 'N/A';
          document.getElementById('modalClienteTelefone').textContent = agendamento.cliente.telefone;
          document.getElementById('modalServico').textContent = agendamento.servico || 'Banho e Tosa';
          document.getElementById('modalDataHora').textContent = new Date(agendamento.horario.date).toLocaleString('pt-BR');
          document.getElementById('modalStatusAtual').textContent = formatarStatus(agendamento.status);
          document.getElementById('modalObservacoes').value = agendamento.observacoes || '';
          
          // Selecionar status atual
          selecionarStatus(agendamento.status);
          
          // Mostrar modal
          document.getElementById('modalStatus').classList.remove('hidden');

      } catch (err) {
          console.error('Erro ao abrir modal:', err);
          alert('Erro ao carregar dados do agendamento');
      }
  };
  // Fechar modal de status
  window.fecharModalStatus = function() {
      document.getElementById('modalStatus').classList.add('hidden');
      agendamentoSelecionado = null;
      statusSelecionado = null;
  };

  // Selecionar status
  window.selecionarStatus = function(status) {
      statusSelecionado = status;
      
      // Remover seleção de todos os options
      document.querySelectorAll('.status-option').forEach(option => {
          option.classList.remove('selected');
      });
      
      // Selecionar o option clicado
      document.querySelector(`.status-option[data-status="${status}"]`).classList.add('selected');
  };

  // Salvar status 
  window.salvarStatus = async function() {
      if (!agendamentoSelecionado || !statusSelecionado) {
          alert('Selecione um status para continuar');
          return;
      }

      try {
          const observacoes = document.getElementById('modalObservacoes').value;
          
          const res = await fetch(`/api/admin/agendamentos/${agendamentoSelecionado._id}/status`, {
              method: 'PUT',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({ 
                  status: statusSelecionado,
                  observacoes: observacoes 
              })
          });
          
          const data = await res.json();
          
          if (!res.ok) {
              alert('Erro: ' + (data.error || 'Não foi possível atualizar o status'));
              return;
          }
          
          alert('Status atualizado com sucesso!');
          fecharModalStatus();
          
          //  Recarregar tudo para atualizar as estatísticas
          await carregarAgendamentos();
          
      } catch (err) {
          console.error('Erro ao salvar status:', err);
          alert('Erro ao atualizar status');
      }
  };

  // Formatador de status
  function formatarStatus(status) {
      const statusMap = {
          'agendado': 'Agendado',
          'confirmado': 'Confirmado',
          'em_andamento': 'Em Andamento',
          'concluido': 'Concluído',
          'cancelado': 'Cancelado',
          'nao_compareceu': 'Não Compareceu'
      };
      return statusMap[status] || status;
  }

  // Função para obter classe CSS do status
  function getStatusClass(status) {
      return `status-${status}`;
  }

  // Carregar horários
  async function carregarHorarios() {
      horariosList.innerHTML = '<div class="loading">Carregando horários...</div>';
      try {
          const res = await fetch('/api/admin/horarios');
          const list = await res.json();
          
          if (!Array.isArray(list) || list.length === 0) {
              horariosList.innerHTML = '<div class="text-center text-muted">Nenhum horário cadastrado.</div>';
              return;
          }

          horariosList.innerHTML = '';
          list.forEach(h => {
              const d = new Date(h.date);
              const el = document.createElement('div');
              el.className = 'list-item';
              el.innerHTML = `
                  <strong>${d.toLocaleString('pt-BR')}</strong>
                  <div class="meta">Vagas disponíveis: ${h.capacidade}</div>
                  <div class="meta">Criado em: ${new Date(h.criadoEm).toLocaleDateString('pt-BR')}</div>
              `;
              horariosList.appendChild(el);
          });
          
          await carregarEstatisticas();
          atualizarTimestamps();
          
      } catch (err) {
          console.error('Erro ao carregar horários:', err);
          horariosList.innerHTML = '<div class="text-center text-muted">Erro ao carregar horários.</div>';
      }
  }

  // Carregar agendamentos 
  async function carregarAgendamentos() {
      agendamentosList.innerHTML = '<div class="loading">Carregando agendamentos...</div>';
      try {
          const res = await fetch('/api/admin/agendamentos');
          const list = await res.json();
          //armazenar todos os agendamentos para filtragem
          todosAgendamentos = list;
          // Verificar se não há agendamentos
          if (!Array.isArray(list) || list.length === 0) {
              agendamentosList.innerHTML = '<div class="text-center text-muted">Nenhum agendamento encontrado.</div>';
              await carregarEstatisticas();
              return;
          }

          // Aplicar filtros atuais
          filtrarAgendamentos();
          // Carregar estatísticas
          await carregarEstatisticas();
          atualizarTimestamps();
          
      } catch (err) {
          console.error('Erro ao carregar agendamentos:', err);
          agendamentosList.innerHTML = '<div class="text-center text-muted">Erro ao carregar agendamentos.</div>';
      }
  }

  // Limpar formulário de horário
  window.limparFormHorario = function() {
      document.getElementById('formHorario').reset();
  }
  // Salvar horário
  formHorario.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      
      const date = document.getElementById('date').value;
      const capacidade = parseInt(document.getElementById('capacidade').value, 10);
      // Verificar se data e capacidade são válidas
      if (!date || isNaN(capacidade) || capacidade < 1) {
          alert('Preencha data e capacidade corretamente (mínimo 1 vaga)');
          return;
      }
      // Salvar horário
      try {
          const res = await fetch('/api/admin/horarios', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({ date, capacidade })
          });
          // Verificar se horário foi salvo
          if (!res.ok) {
              const err = await res.json();
              alert('Erro: ' + (err.error || 'Não foi possível salvar o horário'));
              return;
          }
          
          alert('Horário salvo com sucesso!');
          limparFormHorario();
          carregarHorarios();
          
      } catch (err) {
          console.error('Erro ao salvar horário:', err);
          alert('Erro ao salvar horário');
      }
  });

  // Inicializar
  carregarHorarios();
  carregarAgendamentos();
  atualizarTimestamps();
  
  // Atualizar tempo a cada minuto
  setInterval(atualizarTimestamps, 60000);
});
  