import React, { useState } from 'react';
import { 
  Gem, 
  Plus, 
  Trash2, 
  Settings, 
  AlertOctagon, 
  CheckCircle, 
  History, 
  Wrench, 
  Folder,
  Sliders,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { ProductPiece } from '../types';

interface ProductViewProps {
  products: ProductPiece[];
  setProducts: React.Dispatch<React.SetStateAction<ProductPiece[]>>;
}

export default function ProductView({ products, setProducts }: ProductViewProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [expandedPieceId, setExpandedPieceId] = useState<string | null>(null);

  // Form states
  const [tempName, setTempName] = useState('');
  const [version, setVersion] = useState('v1.0');
  const [status, setStatus] = useState<ProductPiece['status']>('Conceito');
  const [materialsText, setMaterialsText] = useState('');
  const [sketchUrl, setSketchUrl] = useState('');
  const [file3DName, setFile3DName] = useState('');
  const [supplier, setSupplier] = useState('');
  const [testQuantity, setTestQuantity] = useState(0);

  // Problem and Improvement temporary input states
  const [tempProblem, setTempProblem] = useState('');
  const [tempImprovement, setTempImprovement] = useState('');

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempName.trim()) return;

    const newProduct: ProductPiece = {
      id: 'prod_' + Date.now().toString(),
      tempName: tempName.trim(),
      version: version.trim() || 'v1.0',
      status,
      materials: materialsText.split(',').map(m => m.trim()).filter(Boolean),
      sketchUrl: sketchUrl.trim() || 'Esboço descritivo inicial',
      file3DName: file3DName.trim() || 'Pendente modelagem',
      supplier: supplier.trim() || 'Pendente definição',
      testQuantity: Number(testQuantity) || 1,
      problemsFound: [],
      improvements: [],
      currentVersion: version.trim() || 'v1.0'
    };

    setProducts(prev => [...prev, newProduct]);
    
    // Reset Form
    setTempName('');
    setVersion('v1.0');
    setStatus('Conceito');
    setMaterialsText('');
    setSketchUrl('');
    setFile3DName('');
    setSupplier('');
    setTestQuantity(1);
    setIsAddOpen(false);
  };

  const handleStatusChange = (id: string, newStatus: ProductPiece['status']) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const handleIncrementTest = (id: string) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, testQuantity: p.testQuantity + 1 } : p));
  };

  const handleAddProblem = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!tempProblem.trim()) return;

    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          problemsFound: [...p.problemsFound, tempProblem.trim()]
        };
      }
      return p;
    }));
    setTempProblem('');
  };

  const handleAddImprovement = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!tempImprovement.trim()) return;

    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          improvements: [...p.improvements, tempImprovement.trim()]
        };
      }
      return p;
    }));
    setTempImprovement('');
  };

  const handleUpgradeVersion = (id: string, nextVer: string) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, currentVersion: nextVer, version: nextVer } : p));
  };

  const getStatusColor = (s: ProductPiece['status']) => {
    switch (s) {
      case 'Protótipo Finalizado':
        return 'bg-emerald-50 text-emerald-750 border border-emerald-200 font-bold';
      case 'Descartado':
        return 'bg-red-50 text-red-750 border border-red-200 font-bold';
      case 'Conceito':
        return 'bg-slate-100 text-slate-600 border border-slate-200 font-bold';
      case 'Design 3D':
        return 'bg-indigo-50 text-indigo-750 border border-indigo-200 font-bold';
      case 'Impressão Teste':
        return 'bg-amber-50 text-amber-750 border border-amber-200 font-bold';
      default:
        return 'bg-sky-50 text-sky-750 border border-sky-200 font-bold';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Gem className="h-5 w-5 text-indigo-600" />
            Catálogo & Engenharia de Protótipos
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhe o desenvolvimento de cada peça de joia da coleção inicial, registrando materiais, problemas técnicos e iterações de versão.
          </p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/10 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Novo Protótipo
        </button>
      </div>

      {/* Grid: Product list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {products.length === 0 ? (
          <div className="col-span-1 lg:col-span-2 text-center py-24 bg-white border border-dashed border-slate-200 rounded-3xl shadow-sm">
            <p className="text-xs text-slate-500 font-bold">Nenhum protótipo de joia catalogado ainda. Clique em "Novo Protótipo" para começar!</p>
          </div>
        ) : (
          products.map((p) => {
            const isExpanded = expandedPieceId === p.id;
            return (
              <div 
                key={p.id}
                className={`bg-white border rounded-3xl overflow-hidden transition-all duration-300 shadow-sm ${
                  isExpanded ? 'border-indigo-500 shadow-md shadow-indigo-500/5' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Product Summary Row */}
                <div 
                  className="p-5 flex justify-between items-center cursor-pointer hover:bg-slate-50/50 select-none"
                  onClick={() => setExpandedPieceId(prev => prev === p.id ? null : p.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-indigo-600 shadow-inner">
                      <Gem className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-900 tracking-tight text-base">{p.tempName}</h3>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                        <span>Ver: <strong className="text-slate-800">{p.currentVersion}</strong></span>
                        <span>&bull;</span>
                        <span>Testes: <strong className="text-slate-800">{p.testQuantity}x</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0" onClick={e => e.stopPropagation()}>
                    <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-xl border ${getStatusColor(p.status)}`}>
                      {p.status}
                    </span>
                    <button 
                      onClick={() => setExpandedPieceId(prev => prev === p.id ? null : p.id)}
                      className="text-slate-400 p-1.5 hover:bg-slate-100 rounded-lg"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="p-5 border-t border-slate-100 bg-slate-50/35 space-y-6">
                    {/* Basic Engineering Attributes Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Left Block */}
                      <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Especificações Técnicas</span>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="text-slate-400 hover:text-red-650 p-1 rounded-lg hover:bg-slate-50"
                            title="Excluir do catálogo"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        
                        <div className="space-y-1.5">
                          <span className="text-[10px] text-slate-400 font-mono font-bold">Fornecedor Associado:</span>
                          <p className="text-slate-700 font-bold">{p.supplier}</p>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[10px] text-slate-400 font-mono font-bold">Materiais Definidos:</span>
                          <div className="flex flex-wrap gap-1">
                            {p.materials.map((m, mIdx) => (
                              <span key={mIdx} className="bg-slate-50 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded-lg text-[9px] font-mono font-bold">
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[10px] text-slate-400 font-mono font-bold">Arquivo 3D (STL/OBJ):</span>
                          <p className="font-mono text-[10px] text-slate-750 font-bold">{p.file3DName}</p>
                        </div>
                      </div>

                      {/* Right Block */}
                      <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Acompanhamento e Mudanças</span>
                        
                        <div className="space-y-1.5">
                          <span className="text-[10px] text-slate-400 font-mono font-bold">Esboço / Conceito de Sketch:</span>
                          <p className="text-slate-700 leading-relaxed italic font-semibold">&ldquo;{p.sketchUrl}&rdquo;</p>
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                          <div className="space-y-0.5">
                            <span className="text-[10px] text-slate-400 font-mono font-bold">Quantidade de Testes:</span>
                            <p className="font-bold text-slate-700">{p.testQuantity} testes físicos</p>
                          </div>
                          <button
                            onClick={() => handleIncrementTest(p.id)}
                            className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all shadow-sm"
                          >
                            + Registrar Teste
                          </button>
                        </div>

                        <div className="flex justify-between items-center pt-2">
                          <div className="space-y-0.5">
                            <span className="text-[10px] text-slate-400 font-mono font-bold">Alterar Status:</span>
                          </div>
                          <select
                            value={p.status}
                            onChange={(e) => handleStatusChange(p.id, e.target.value as ProductPiece['status'])}
                            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-[10px] p-1.5 focus:outline-none focus:border-indigo-600"
                          >
                            <option value="Conceito">Conceito</option>
                            <option value="Design 3D">Design 3D</option>
                            <option value="Impressão Teste">Impressão Teste</option>
                            <option value="Pós-cura/Polimento">Pós-cura/Polimento</option>
                            <option value="Protótipo Finalizado">Protótipo Finalizado</option>
                            <option value="Descartado">Descartado</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Problems and Improvements Tracker */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Column Problems Found */}
                      <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <h4 className="text-[10px] font-mono text-red-600 font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <AlertOctagon className="h-4 w-4 text-red-500" />
                          Problemas Encontrados nos Testes
                        </h4>

                        <div className="space-y-1.5 max-h-[150px] overflow-y-auto scrollbar-thin">
                          {p.problemsFound.length === 0 ? (
                            <p className="text-[11px] text-slate-500 italic font-bold">Nenhum problema registrado.</p>
                          ) : (
                            p.problemsFound.map((prob, idx) => (
                              <div key={idx} className="bg-red-50 border border-red-100 p-2.5 rounded-xl text-[11px] text-red-900 font-semibold flex items-start gap-2 shadow-sm">
                                <span className="text-red-500 font-bold shrink-0">&bull;</span>
                                <span>{prob}</span>
                              </div>
                            ))
                          )}
                        </div>

                        <form onSubmit={(e) => handleAddProblem(p.id, e)} className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Descrever novo problema..."
                            value={tempProblem}
                            onChange={(e) => setTempProblem(e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                          />
                          <button type="submit" className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm cursor-pointer">
                            +
                          </button>
                        </form>
                      </div>

                      {/* Column Improvements and Upgrades */}
                      <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <h4 className="text-[10px] font-mono text-emerald-700 font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <Wrench className="h-4 w-4 text-emerald-600" />
                          Melhorias Implementadas / Versões
                        </h4>

                        <div className="space-y-1.5 max-h-[150px] overflow-y-auto scrollbar-thin">
                          {p.improvements.length === 0 ? (
                            <p className="text-[11px] text-slate-500 italic font-bold">Nenhuma melhoria registrada.</p>
                          ) : (
                            p.improvements.map((imp, idx) => (
                              <div key={idx} className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl text-[11px] text-emerald-900 font-semibold flex items-start gap-2 shadow-sm">
                                <span className="text-emerald-500 font-bold shrink-0">&bull;</span>
                                <span>{imp}</span>
                              </div>
                            ))
                          )}
                        </div>

                        <form onSubmit={(e) => handleAddImprovement(p.id, e)} className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Descrever melhoria..."
                            value={tempImprovement}
                            onChange={(e) => setTempImprovement(e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                          />
                          <button type="submit" className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm cursor-pointer">
                            +
                          </button>
                        </form>

                        {/* Upgrade iteration action */}
                        <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                          <span className="text-[10px] text-slate-400 font-mono font-bold">Criar Nova Versão:</span>
                          <div className="flex gap-1">
                            {['v1.1', 'v1.2', 'v2.0'].map((vNum) => (
                              <button
                                key={vNum}
                                onClick={() => handleUpgradeVersion(p.id, vNum)}
                                className={`text-[9px] px-2.5 py-1 rounded-lg font-mono font-bold border transition-all ${
                                  p.currentVersion === vNum
                                    ? 'bg-indigo-600 border-indigo-500 text-white'
                                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {vNum}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Product Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg shadow-2xl p-6 relative overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <Gem className="h-4 w-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Nova Peça de Joia</h3>
              </div>
              <button 
                onClick={() => setIsAddOpen(false)}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl font-bold px-3 py-1 text-xs border border-slate-200 transition-all cursor-pointer"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
              {/* Temp Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Nome Provisório da Peça *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Pingente Botânico Violeta"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              {/* Grid 2x2 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Versão Inicial</label>
                  <input
                    type="text"
                    placeholder="Ex: v1.0"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Status do Protótipo</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProductPiece['status'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
                  >
                    <option value="Conceito">Conceito</option>
                    <option value="Design 3D">Design 3D</option>
                    <option value="Impressão Teste">Impressão Teste</option>
                    <option value="Pós-cura/Polimento">Pós-cura/Polimento</option>
                    <option value="Protótipo Finalizado">Protótipo Finalizado</option>
                  </select>
                </div>
              </div>

              {/* Materials */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Materiais Iniciais (separados por vírgula)</label>
                <input
                  type="text"
                  placeholder="Ex: Resina Epóxi Rígida, Flores Desidratadas, Aro Ouro 18k"
                  value={materialsText}
                  onChange={(e) => setMaterialsText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              {/* Sketch desc */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Descrição do Esboço / Sketch</label>
                <textarea
                  placeholder="Esboço de proporções, cores, camadas de preenchimento ou inspiração da peça..."
                  value={sketchUrl}
                  onChange={(e) => setSketchUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 resize-none"
                  rows={2}
                />
              </div>

              {/* File 3D & Supplier */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Arquivo 3D (ex: STL)</label>
                  <input
                    type="text"
                    placeholder="Ex: pingente_violeta_v1.stl"
                    value={file3DName}
                    onChange={(e) => setFile3DName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Fornecedor Metal/Insumo</label>
                  <input
                    type="text"
                    placeholder="Ex: Galvânica Limeira"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              {/* Quantity */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Quantidade de Testes de Impressão Já Feitos</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Ex: 2"
                  value={testQuantity}
                  onChange={(e) => setTestQuantity(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Registrar Protótipo
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
