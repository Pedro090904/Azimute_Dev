import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Certificado } from '../types';
import { ShieldCheck, CheckCircle2, AlertOctagon, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ValidacaoPublica: React.FC = () => {
  const [searchParams] = useSearchParams();
  const codigoUrl = searchParams.get('codigo') || '';
  const { brandConfig } = useApp();

  const [codigoInput, setCodigoInput] = useState(codigoUrl);
  const [certificado, setCertificado] = useState<Certificado | null>(null);
  const [buscado, setBuscado] = useState(false);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (codigoUrl) {
      setCodigoInput(codigoUrl);
      consultar(codigoUrl);
    }
  }, [codigoUrl]);

  const consultar = async (cod: string) => {
    if (!cod.trim()) return;
    setCarregando(true);
    setBuscado(true);
    try {
      const res = await api.certificados.obterPorCodigo(cod);
      setCertificado(res);
    } catch {
      setCertificado(null);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div>
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar à plataforma</span>
        </Link>
      </div>

      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 mx-auto">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <span className="text-xs text-slate-500 font-semibold block">
          Portal Público de Autenticidade · Sem necessidade de login
        </span>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Validação Pública de Certificados
        </h1>
        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
          Confirme a autenticidade de certificados emitidos pela {brandConfig.nomeCompleto}.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            consultar(codigoInput);
          }}
          className="space-y-3"
        >
          <label htmlFor="input-codigo" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Código de Autenticação do Certificado:
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <input
              id="input-codigo"
              type="text"
              value={codigoInput}
              onChange={(e) => setCodigoInput(e.target.value.toUpperCase())}
              placeholder="Ex: AZM-2026-X89J-4712"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono text-sm tracking-wider uppercase"
            />
            <button
              type="submit"
              disabled={carregando || !codigoInput.trim()}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs md:text-sm transition-colors whitespace-nowrap"
            >
              {carregando ? 'Verificando...' : 'Verificar Certificado'}
            </button>
          </div>
          <div className="text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-1">
            <span>Teste rápido com códigos emitidos:</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setCodigoInput('AZM-2026-X89J-4712');
                  consultar('AZM-2026-X89J-4712');
                }}
                className="text-brand-700 dark:text-brand-400 hover:underline font-mono"
              >
                AZM-2026-X89J-4712
              </button>
              <button
                type="button"
                onClick={() => {
                  setCodigoInput('AZM-2026-A11Y-8820');
                  consultar('AZM-2026-A11Y-8820');
                }}
                className="text-brand-700 dark:text-brand-400 hover:underline font-mono"
              >
                AZM-2026-A11Y-8820
              </button>
            </div>
          </div>
        </form>
      </div>

      {buscado && (
        <div>
          {certificado ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                {certificado.status === 'anulado' ? (
                  <AlertOctagon className="w-8 h-8 text-rose-600 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                )}
                <div>
                  <span className="text-xs text-slate-500">Resultado da Consulta Pública</span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {certificado.status === 'anulado' ? 'Certificado Anulado' : 'Documento Autêntico e Homologado'}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                  <span className="text-slate-500 block">Formando</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{certificado.alunoNome}</span>
                  <span className="font-mono text-slate-500 block">CPF: {certificado.alunoCpfMascarado}</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                  <span className="text-slate-500 block">Processo SEI</span>
                  <span className="font-bold font-mono text-slate-900 dark:text-slate-100 text-sm">{certificado.processoSei}</span>
                  <span className="text-slate-500 block">Carga Horária: {certificado.cargaHoraria}h</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                  <span className="text-slate-500 block">Trilha Concluída</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{certificado.trilhaTitulo}</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                  <span className="text-slate-500 block">Emissão</span>
                  <span className="font-semibold font-mono text-slate-900 dark:text-slate-100">{certificado.dataEmissao}</span>
                  <span className="text-slate-500 block">Validade: Permanente</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-3">
              <AlertOctagon className="w-10 h-10 text-rose-500 mx-auto" />
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Nenhum certificado encontrado com este código
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Verifique se o código foi digitado corretamente, incluindo hifens e letras.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
