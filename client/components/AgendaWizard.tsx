/**
 * /client/components/AgendaWizard.tsx
 * Assistente de criação de agenda em 6 passos:
 * (a) Tipo de negócio, (b) Nome, WhatsApp, endereço e Instagram,
 * (c) Serviços (com importação via IA), (d) Profissionais,
 * (e) Horários e regras (slot, almoço, antecedência, dias à frente, cancelamento),
 * (f) Modelo visual.
 */
import { useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { AgendaThemeIcon } from '../../shared/agendamentoIcons.tsx';
import {
  AGENDA_VISUAL_MODEL_LIST,
  BUSINESS_TYPE_LIST,
  WEEKDAY_NAMES_PT,
  buildDefaultHeroForBusiness,
  createDefaultWeeklySchedule,
  formatCurrencyBrl,
  formatPhoneBrMask,
  getBusinessTypeConfig,
  normalizeServiceDurationMin,
  type AgendaBusinessType,
  type AgendaDoc,
  type AgendaProfessional,
  type AgendaService,
  type AgendaVisualModel,
  type LunchBreakConfig,
  type WeeklyScheduleMap,
} from '../../shared/agendamentoModels.ts';
import { api } from '../lib/api.ts';
import { uploadImageWithLimit } from '../lib/firebase.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import { createAgendaInFirestore } from '../lib/firestoreAgendas.ts';

interface AgendaWizardProps {
  onCancel: () => void;
  onAgendaCreated: (agenda: AgendaDoc) => void;
}

const STEPS = [
  { id: 1, title: 'Tipo de negócio' },
  { id: 2, title: 'Dados do local' },
  { id: 3, title: 'Serviços' },
  { id: 4, title: 'Profissionais' },
  { id: 5, title: 'Horários e regras' },
  { id: 6, title: 'Modelo visual' },
];

export function AgendaWizard({ onCancel, onAgendaCreated }: AgendaWizardProps) {
  const { firebaseUser, userEmail } = useFirebaseAuth();

  const [step, setStep] = useState(1);

  // Passo (a)
  const [businessType, setBusinessType] = useState<AgendaBusinessType>('barbearia');
  const [visualModel, setVisualModel] = useState<AgendaVisualModel>('barbearia');

  // Passo (b)
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [endereco, setEndereco] = useState('');
  const [instagram, setInstagram] = useState('');
  const [heroImage, setHeroImage] = useState(buildDefaultHeroForBusiness('barbearia'));
  const [uploadingHero, setUploadingHero] = useState(false);

  // Passo (c) Serviços + IA
  const [servicos, setServicos] = useState<AgendaService[]>([
    {
      id: 'srv_1',
      nome: 'Corte Tradicional',
      duracaoMin: 45,
      preco: 65,
      descricao: 'Corte na tesoura e máquina com acabamento limpo.',
    },
  ]);
  const [aiRawText, setAiRawText] = useState('');
  const [parsingAi, setParsingAi] = useState(false);
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvDuration, setNewSrvDuration] = useState(45);
  const [newSrvPrice, setNewSrvPrice] = useState('60');
  const [newSrvDesc, setNewSrvDesc] = useState('');

  // Passo (d) Profissionais
  const [profissionais, setProfissionais] = useState<AgendaProfessional[]>([
    { id: 'prof_1', nome: 'Atendimento Principal', especialidade: '' },
  ]);
  const [newProfName, setNewProfName] = useState('');
  const [newProfSpec, setNewProfSpec] = useState('');
  const [uploadingProfId, setUploadingProfId] = useState<string | null>(null);

  // Passo (e) Horários e regras
  const [horarioSemana, setHorarioSemana] = useState<WeeklyScheduleMap>(createDefaultWeeklySchedule);
  const [almoco, setAlmoco] = useState<LunchBreakConfig>({
    enabled: true,
    start: '12:00',
    end: '13:00',
  });
  const [slotMinutos, setSlotMinutos] = useState<15 | 30 | 60>(30);
  const [antecedenciaHoras, setAntecedenciaHoras] = useState(2);
  const [diasAFrente, setDiasAFrente] = useState(30);
  const [cancelamentoHoras, setCancelamentoHoras] = useState(2);

  // Passo (f)
  const [reviewsEnabled, setReviewsEnabled] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSelectBusinessType(nextType: AgendaBusinessType) {
    setBusinessType(nextType);
    const cfg = getBusinessTypeConfig(nextType);
    setVisualModel(cfg.suggestedModel);
    setHeroImage(cfg.defaultHeroImage);
  }

  async function handleUploadHero(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !firebaseUser) return;
    setUploadingHero(true);
    setErrorMsg(null);
    try {
      const { url } = await uploadImageWithLimit(file, firebaseUser.uid);
      setHeroImage(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro no envio da imagem.');
    } finally {
      setUploadingHero(false);
    }
  }

  async function handleUploadProfPhoto(profId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !firebaseUser) return;
    setUploadingProfId(profId);
    setErrorMsg(null);
    try {
      const { url } = await uploadImageWithLimit(file, firebaseUser.uid);
      setProfissionais((prev) => prev.map((p) => (p.id === profId ? { ...p, fotoUrl: url } : p)));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro no envio da foto.');
    } finally {
      setUploadingProfId(null);
    }
  }

  async function handleParseServicesWithAi() {
    if (!aiRawText.trim()) {
      setErrorMsg('Cole a lista com seus serviços, valores e durações antes de importar.');
      return;
    }
    setParsingAi(true);
    setErrorMsg(null);
    try {
      const res = await api.parseBookingServices({
        text: aiRawText,
        businessType,
      });
      const mapped: AgendaService[] = res.servicos.map((s, idx) => ({
        id: `srv_${Date.now().toString(36)}_${idx}`,
        nome: s.nome,
        duracaoMin: s.duracaoMin,
        preco: s.preco,
        descricao: s.descricao,
      }));
      setServicos(mapped);
      setAiRawText('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível interpretar o texto.');
    } finally {
      setParsingAi(false);
    }
  }

  function handleAddManualService() {
    if (!newSrvName.trim()) {
      setErrorMsg('Informe o nome do serviço.');
      return;
    }
    setErrorMsg(null);
    const priceNum = Number(newSrvPrice.replace(',', '.')) || 0;
    setServicos((prev) => [
      ...prev,
      {
        id: `srv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        nome: newSrvName.trim(),
        duracaoMin: normalizeServiceDurationMin(newSrvDuration),
        bufferMin: 0,
        ativo: true,
        preco: Math.max(0, priceNum),
        descricao: newSrvDesc.trim(),
      },
    ]);
    setNewSrvName('');
    setNewSrvDesc('');
  }

  function handleAddProfessional() {
    if (!newProfName.trim()) {
      setErrorMsg('Informe o nome do profissional.');
      return;
    }
    setErrorMsg(null);
    setProfissionais((prev) => [
      ...prev,
      {
        id: `prof_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        nome: newProfName.trim(),
        especialidade: newProfSpec.trim() || undefined,
      },
    ]);
    setNewProfName('');
    setNewProfSpec('');
  }

  function validateStep(current: number): boolean {
    setErrorMsg(null);
    if (current === 2) {
      if (!nome.trim()) {
        setErrorMsg('Informe o nome do estabelecimento.');
        return false;
      }
      if (!whatsapp.trim()) {
        setErrorMsg('Informe o WhatsApp de contato.');
        return false;
      }
    }
    if (current === 3 && servicos.length === 0) {
      setErrorMsg('Cadastre pelo menos 1 serviço.');
      return false;
    }
    if (current === 4 && profissionais.length === 0) {
      setErrorMsg('Mantenha pelo menos 1 profissional.');
      return false;
    }
    return true;
  }

  async function handleFinish() {
    if (!firebaseUser) return;
    if (!validateStep(2) || !validateStep(3) || !validateStep(4)) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const created = await createAgendaInFirestore({
        ownerId: firebaseUser.uid,
        ownerEmail: userEmail || firebaseUser.email || '',
        businessType,
        visualModel,
        nome: nome.trim(),
        whatsapp: whatsapp.trim(),
        endereco: endereco.trim(),
        instagram: instagram.trim(),
        heroImage,
        servicos,
        profissionais,
        horarioSemana,
        almoco,
        slotMinutos,
        antecedenciaMin: Math.max(0, Math.round(antecedenciaHoras * 60)),
        diasAFrente: Math.max(1, Math.min(180, Math.round(diasAFrente))),
        cancelamentoPrazoMin: Math.max(0, Math.round(cancelamentoHoras * 60)),
        reviewsEnabled,
        publicado: true,
      });
      onAgendaCreated(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao salvar a agenda.');
    } finally {
      setSubmitting(false);
    }
  }

  const businessCfg = getBusinessTypeConfig(businessType);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Agendamentos</span>
        </button>
        <span className="text-xs font-semibold text-slate-500">
          Passo {step} de {STEPS.length}
        </span>
      </div>

      {/* Progresso */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              if (s.id < step || validateStep(step)) setStep(s.id);
            }}
            className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
              step === s.id
                ? 'bg-slate-900 text-white border-slate-900'
                : s.id < step
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  : 'bg-white text-slate-500 border-slate-200'
            }`}
          >
            <div className="text-[10px] font-bold uppercase opacity-75">Passo {s.id}</div>
            <div className="text-xs font-semibold truncate">{s.title}</div>
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        {/* PASSO 1: TIPO DE NEGÓCIO */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Qual é o tipo do seu negócio?</h2>
              <p className="text-sm text-slate-600 mt-1">
                Já sugerimos o visual, os ícones e a fotografia ideais para o seu segmento.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {BUSINESS_TYPE_LIST.map((item) => {
                const selected = businessType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectBusinessType(item.id)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-3 ${
                      selected
                        ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          selected ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        <AgendaThemeIcon icon={item.iconKey} size={22} />
                      </span>
                      {selected && <Check className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <div>
                      <div className="text-sm font-bold">{item.label}</div>
                      <p className={`text-xs mt-1 ${selected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PASSO 2: DADOS DO LOCAL */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Dados do estabelecimento</h2>
              <p className="text-sm text-slate-600 mt-1">
                Essas informações aparecem no topo da sua página pública de agendamentos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome do espaço *
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Barbearia Dom Vicente"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  WhatsApp *
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(formatPhoneBrMask(e.target.value))}
                  placeholder="(11) 99999-9999"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Endereço completo
                </label>
                <input
                  type="text"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua Augusta, 1420 - São Paulo, SP"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Instagram (opcional)
                </label>
                <input
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="@seu.espaco"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <div className="text-xs font-semibold text-slate-700">Foto de capa da agenda</div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <img
                  src={heroImage}
                  alt="Capa"
                  className="w-40 h-24 rounded-xl object-cover border border-slate-200"
                />
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer">
                  {uploadingHero ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>{uploadingHero ? 'Enviando...' : 'Trocar foto (máx. 10 MB)'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleUploadHero(e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* PASSO 3: SERVIÇOS (COM IA) */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Serviços oferecidos</h2>
              <p className="text-sm text-slate-600 mt-1">
                Cole sua tabela atual para importar com IA ou adicione um serviço por vez.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <FileText className="w-4 h-4 text-slate-700" />
                <span>Importar serviços por texto colado</span>
              </div>
              <textarea
                rows={3}
                value={aiRawText}
                onChange={(e) => setAiRawText(e.target.value)}
                placeholder={businessCfg.sampleServiceHint}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white"
              />
              <button
                type="button"
                disabled={parsingAi}
                onClick={() => void handleParseServicesWithAi()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {parsingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                <span>{parsingAi ? 'Analisando...' : 'Organizar serviços'}</span>
              </button>
            </div>

            {/* Lista de serviços */}
            <div className="space-y-2.5">
              {servicos.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{srv.nome}</span>
                      <span className="text-xs font-medium text-slate-500">{srv.duracaoMin} min</span>
                      <span className="text-xs font-bold text-emerald-700">
                        {formatCurrencyBrl(srv.preco)}
                      </span>
                    </div>
                    {srv.descricao && <p className="text-xs text-slate-500">{srv.descricao}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => setServicos((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remover serviço"
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer self-end sm:self-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Adicionar serviço manual */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100">
              <input
                type="text"
                value={newSrvName}
                onChange={(e) => setNewSrvName(e.target.value)}
                placeholder="Nome do serviço"
                className="sm:col-span-4 border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={5}
                max={480}
                step={5}
                value={newSrvDuration}
                onChange={(e) => setNewSrvDuration(Number(e.target.value))}
                placeholder="Min"
                aria-label="Duração em minutos"
                className="sm:col-span-2 border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newSrvPrice}
                onChange={(e) => setNewSrvPrice(e.target.value)}
                placeholder="Preço (R$)"
                className="sm:col-span-2 border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newSrvDesc}
                onChange={(e) => setNewSrvDesc(e.target.value)}
                placeholder="Descrição curta"
                className="sm:col-span-3 border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddManualService}
                className="sm:col-span-1 inline-flex items-center justify-center rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2 px-3 cursor-pointer"
                aria-label="Adicionar serviço"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASSO 4: PROFISSIONAIS */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Profissionais e equipe</h2>
              <p className="text-sm text-slate-600 mt-1">
                Você pode cadastrar só você ou vários profissionais. A foto é opcional.
              </p>
            </div>

            <div className="space-y-3">
              {profissionais.map((prof) => (
                <div
                  key={prof.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {prof.fotoUrl ? (
                      <img
                        src={prof.fotoUrl}
                        alt={prof.nome}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-700 font-bold text-sm flex items-center justify-center">
                        {prof.nome.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <input
                        type="text"
                        value={prof.nome}
                        onChange={(e) =>
                          setProfissionais((prev) =>
                            prev.map((p) => (p.id === prof.id ? { ...p, nome: e.target.value } : p))
                          )
                        }
                        className="text-sm font-bold text-slate-900 border-b border-transparent focus:border-slate-300 outline-none bg-transparent"
                      />
                      {prof.especialidade && (
                        <div className="text-xs text-slate-500">{prof.especialidade}</div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                      {uploadingProfId === prof.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>Foto</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handleUploadProfPhoto(prof.id, e)}
                        className="hidden"
                      />
                    </label>
                    {profissionais.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setProfissionais((prev) => prev.filter((p) => p.id !== prof.id))
                        }
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Remover profissional"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100">
              <input
                type="text"
                value={newProfName}
                onChange={(e) => setNewProfName(e.target.value)}
                placeholder="Nome do profissional"
                className="sm:col-span-6 border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newProfSpec}
                onChange={(e) => setNewProfSpec(e.target.value)}
                placeholder="Especialidade (opcional)"
                className="sm:col-span-4 border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddProfessional}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2 px-3 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar</span>
              </button>
            </div>
          </div>
        )}

        {/* PASSO 5: HORÁRIOS E REGRAS */}
        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Horários e regras</h2>
              <p className="text-sm text-slate-600 mt-1">
                Todos os horários usam o fuso oficial de Brasília (America/Sao_Paulo).
              </p>
            </div>

            <div className="space-y-2">
              {WEEKDAY_NAMES_PT.map((day) => {
                const cfg = horarioSemana[day.key];
                return (
                  <div
                    key={day.key}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/70"
                  >
                    <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 min-w-[140px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cfg.enabled}
                        onChange={(e) =>
                          setHorarioSemana((prev) => ({
                            ...prev,
                            [day.key]: { ...prev[day.key], enabled: e.target.checked },
                          }))
                        }
                        className="w-4 h-4 rounded"
                      />
                      <span>{day.full}</span>
                    </label>

                    {cfg.enabled ? (
                      <div className="flex items-center gap-2 text-xs">
                        <input
                          type="time"
                          value={cfg.open}
                          onChange={(e) =>
                            setHorarioSemana((prev) => ({
                              ...prev,
                              [day.key]: { ...prev[day.key], open: e.target.value },
                            }))
                          }
                          className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-sm"
                        />
                        <span className="text-slate-500">às</span>
                        <input
                          type="time"
                          value={cfg.close}
                          onChange={(e) =>
                            setHorarioSemana((prev) => ({
                              ...prev,
                              [day.key]: { ...prev[day.key], close: e.target.value },
                            }))
                          }
                          className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-sm"
                        />
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">Fechado</span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={almoco.enabled}
                  onChange={(e) => setAlmoco((prev) => ({ ...prev, enabled: e.target.checked }))}
                  className="w-4 h-4 rounded"
                />
                <span>Intervalo de almoço / pausa diária</span>
              </label>
              {almoco.enabled && (
                <div className="flex items-center gap-2 text-sm">
                  <input
                    type="time"
                    value={almoco.start}
                    onChange={(e) => setAlmoco((prev) => ({ ...prev, start: e.target.value }))}
                    className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white"
                  />
                  <span className="text-slate-500">até</span>
                  <input
                    type="time"
                    value={almoco.end}
                    onChange={(e) => setAlmoco((prev) => ({ ...prev, end: e.target.value }))}
                    className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tamanho do horário
                </label>
                <select
                  value={slotMinutos}
                  onChange={(e) => setSlotMinutos(Number(e.target.value) as 15 | 30 | 60)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value={15}>15 minutos</option>
                  <option value={30}>30 minutos</option>
                  <option value={60}>60 minutos</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Antecedência mínima (horas)
                </label>
                <input
                  type="number"
                  min={0}
                  max={72}
                  value={antecedenciaHoras}
                  onChange={(e) => setAntecedenciaHoras(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dias à frente abertos
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={diasAFrente}
                  onChange={(e) => setDiasAFrente(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cancelamento até (horas antes)
                </label>
                <input
                  type="number"
                  min={0}
                  max={72}
                  value={cancelamentoHoras}
                  onChange={(e) => setCancelamentoHoras(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* PASSO 6: MODELO VISUAL */}
        {step === 6 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Escolha o modelo visual</h2>
              <p className="text-sm text-slate-600 mt-1">
                Você poderá ajustar as cores depois usando o botão &ldquo;Cores do site&rdquo;.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {AGENDA_VISUAL_MODEL_LIST.map((m) => {
                const selected = visualModel === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setVisualModel(m.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-3 ${
                      selected ? 'ring-2 ring-slate-900 ring-offset-2' : 'opacity-90 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: m.colors.bg,
                      color: m.colors.text,
                      borderColor: selected ? m.colors.accent : 'rgba(148,163,184,0.35)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-base font-bold"
                        style={{ fontFamily: m.headingFont }}
                      >
                        {m.name}
                      </span>
                      <span
                        className="w-5 h-5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: m.colors.accent }}
                      />
                    </div>
                    <p className="text-xs opacity-80 leading-relaxed">{m.tagline}</p>
                    <div
                      className="px-3 py-1.5 rounded-lg text-[11px] font-bold inline-block"
                      style={{
                        backgroundColor: m.colors.card,
                        color: m.colors.accent,
                        border: `1px solid ${m.colors.accent}`,
                      }}
                    >
                      {businessCfg.suggestedModel === m.id ? 'Sugerido para seu negócio' : 'Selecionar modelo'}
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={reviewsEnabled}
                onChange={(e) => setReviewsEnabled(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <span>Permitir avaliações reais de clientes após atendimentos concluídos</span>
            </label>
          </div>
        )}

        {/* Rodapé de navegação */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>
          ) : (
            <div />
          )}

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={() => {
                if (validateStep(step)) setStep((s) => Math.min(STEPS.length, s + 1));
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
            >
              <span>Próximo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleFinish()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>{submitting ? 'Criando agenda...' : 'Criar e publicar agenda'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
