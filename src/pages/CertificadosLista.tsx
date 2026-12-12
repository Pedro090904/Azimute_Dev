import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Certificado, Trilha } from '../types';
import { CartaoCertificado } from '../components/CartaoCertificado';
import { SkeletonCard } from '../components/SkeletonLoader';
import { Award, ShieldCheck, Download, CheckCircle2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const CertificadosLista: React.FC = () => {
  const { currentUser, brandConfig } = useApp();
  const [certificados, setCertificados] = useState<Certificado[]>([]);
  const [trilhas, setTrilhas] = useState<Trilha[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [certificadoEmFoco, setCertificadoEmFoco] = useState<Certificado | null>(null);
  const [aba, setAba] = useState<'certificados' | 'historico'>('certificados');

  useEffect(() => {
    carregar();
  }, []);

  const carregar = async () => {
    setCarregando(true);
    try {
      const [certs, ts] = await Promise.all([
        api.certificados.listar(),
        api.trilhas.listar()
      ]);
      setCertificados(certs);
      setTrilhas(ts);
      if (certs.length > 0) {
        setCertificadoEmFoco(certs[0]);
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleExportarHistorico = () => {
    const resumo = {
      instituicao: brandConfig.nomeCompleto,
      aluno: currentUser.nome,
      email: currentUser.email,
      geradoEm: new Date().toISOString(),
      cargaHorariaTotalCertificada: certificados
        .filter(c => c.status === 'emitido')
        .reduce((acc, c) => acc + c.cargaHoraria, 0),
      certificados: certificados.map(c => ({
        trilha: c.trilhaTitulo,
        cargaHoraria: c.cargaHoraria,
        processoSei: c.processoSei,
        codigoValidacao: c.codigoValidacao,
        dataEmissao: c.dataEmissao,
        status: c.status
      }))
    };
    const blob = new Blob([JSON.stringify(resumo, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historico-consolidado-${brandConfig.sigla.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (carregando) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const totalHorasCertificadas = certificados
    .filter(c => c.status === 'emitido')
    .reduce((acc, c) => acc + c.cargaHoraria, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Registro Oficial e Rastreabilidade SEI</span>
            <span aria-hidden="true">·</span>
            <span>Histórico Consolidado [FASE 2]</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Certificados e Histórico
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
            Consulte seus certificados homologados, baixe a versão frente e verso ou exporte seu histórico consolidado de formação.
          </p>
        </div>

        <Link
          to="/validar"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-brand-700 dark:text-brand-400 transition-colors shrink-0 whitespace-nowrap"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Validador Público sem Login</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-fit text-xs font-medium">
        <button
          onClick={() => setAba('certificados')}
          className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
            aba === 'certificados'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Certificados Emitidos ({certificados.length})
        </button>
        <button
          onClick={() => setAba('historico')}
          className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
            aba === 'historico'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Histórico Consolidado ({totalHorasCertificadas}h)
        </button>
      </div>

      {aba === 'certificados' ? (
        <div className="space-y-6">
          {/* Selector cards for multiple certificates */}
          {certificados.length > 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certificados.map(cert => {
                const selecionado = certificadoEmFoco?.id === cert.id;
                return (
                  <button
                    key={cert.id}
                    onClick={() => setCertificadoEmFoco(cert)}
                    className={`text-left p-5 rounded-2xl border transition-colors space-y-2 ${
                      selecionado
                        ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-brand-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                      <span>{cert.codigoValidacao}</span>
                      <span>{cert.cargaHoraria}h</span>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {cert.trilhaTitulo}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>Emitido em {cert.dataEmissao}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">SEI {cert.processoSei}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {certificadoEmFoco ? (
            <CartaoCertificado certificado={certificadoEmFoco} />
          ) : (
            <div className="p-8 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
              <Award className="w-10 h-10 mx-auto text-slate-400 mb-2" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">Nenhum certificado emitido até o momento.</p>
            </div>
          )}
        </div>
      ) : (
        /* Phase 2: Consolidated Track History Transcript */
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Histórico Consolidado de Formação — {currentUser.nome}
                </h2>
                <p className="text-xs text-slate-500">
                  Soma de todas as trilhas institucionais e avulsas concluídas ou em andamento na {brandConfig.sigla}.
                </p>
              </div>
              <button
                onClick={handleExportarHistorico}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Histórico (JSON)</span>
              </button>
            </div>

            {/* Totals Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                <span className="text-slate-500 block">Carga Horária Certificada</span>
                <span className="text-2xl font-bold font-mono tabular-nums text-brand-700 dark:text-brand-400">
                  {totalHorasCertificadas}h
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                <span className="text-slate-500 block">Certificados Válidos</span>
                <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {certificados.filter(c => c.status === 'emitido').length}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                <span className="text-slate-500 block">Trilhas Ativas</span>
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {trilhas.filter(t => t.inscrito).length}
                </span>
              </div>
            </div>

            {/* Consolidated Table */}
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                    <th className="p-3.5">Trilha</th>
                    <th className="p-3.5">Carga Horária</th>
                    <th className="p-3.5">Processo SEI</th>
                    <th className="p-3.5">Data Emissão</th>
                    <th className="p-3.5">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {certificados.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="p-3.5 font-semibold text-slate-900 dark:text-slate-100">{c.trilhaTitulo}</td>
                      <td className="p-3.5 font-mono tabular-nums">{c.cargaHoraria}h</td>
                      <td className="p-3.5 font-mono text-slate-500">{c.processoSei}</td>
                      <td className="p-3.5 font-mono text-slate-500">{c.dataEmissao}</td>
                      <td className="p-3.5">
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Emitido
                        </span>
                      </td>
                    </tr>
                  ))}
                  {trilhas
                    .filter(t => t.inscrito && !certificados.some(c => c.trilhaId === t.id))
                    .map(t => (
                      <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="p-3.5 font-medium text-slate-800 dark:text-slate-200">{t.titulo}</td>
                        <td className="p-3.5 font-mono tabular-nums">{t.cargaHorariaHoras}h</td>
                        <td className="p-3.5 text-slate-400">—</td>
                        <td className="p-3.5 text-slate-400">Em curso</td>
                        <td className="p-3.5">
                          <span className="inline-flex items-center gap-1 font-medium text-brand-700 dark:text-brand-400">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {t.etapas.filter(e => e.status === 'concluida').length} de {t.etapas.length} etapas
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
