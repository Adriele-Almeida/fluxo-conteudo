"use client";

import { useEffect, useMemo, useState } from "react";

type Branch = {
  label: string;
  impact?: boolean;
};

type Stage = {
  label: string;
  branches: Branch[];
};

const stages: Stage[] = [
  {
    label: "Captação de Insumos",
    branches: [
      { label: "Áudios de clientes (WhatsApp)" },
      { label: "Textos e transcrições" },
      { label: "Gravações de reuniões e atendimentos" },
    ],
  },
  {
    label: "Processamento (NotebookLM)",
    branches: [
      { label: "Adição de fontes limitadas" },
      { label: "Geração de resumos em linguagem simples" },
      { label: "Extração de dúvidas frequentes" },
      { label: "Uso do Estúdio Mágico para slides" },
    ],
  },
  {
    label: "Refinamento e Design",
    branches: [
      { label: "Transformação em material editável", impact: true },
      { label: "ChatGPT com Plugin Canva", impact: true },
      { label: "Criação de templates profissionais", impact: true },
    ],
  },
  {
    label: "Planejamento de Conteúdo Semanal",
    branches: [
      { label: "Segunda: Apartamento acessível" },
      { label: "Terça: Regras de financiamento" },
      { label: "Quarta: Imóvel valor intermediário" },
      { label: "Quinta: Diferença SBPE vs MCMV" },
      { label: "Sexta: Imóvel de alto valor" },
    ],
  },
  {
    label: "Finalização e Postagem",
    branches: [
      { label: "Legendas com intencionalidade", impact: true },
      { label: "Análise de semântica e tom de voz" },
      { label: "Programação da semana no Instagram" },
    ],
  },
];

function Chevron({ open }: { open: boolean }) {
  return <span className={`chevron ${open ? "open" : ""}`} aria-hidden="true" />;
}

function StageBranch({
  branch,
  checked,
  onToggle,
}: {
  branch: Branch;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="branch-row">
      <div className="branch-connector" aria-hidden="true" />
      <button
        className={`node leaf-node checklist-node ${
          branch.impact ? "impact" : ""
        } ${checked ? "checked" : ""}`}
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={onToggle}
      >
        <span className="check-mark" aria-hidden="true" />
        <span className="check-label">{branch.label}</span>
        <span className="led" aria-hidden="true" />
      </button>
    </div>
  );
}

function StageCard({
  stage,
  index,
  checkedItems,
  onToggleItem,
}: {
  stage: Stage;
  index: number;
  checkedItems: Set<string>;
  onToggleItem: (label: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const complete = stage.branches.every((branch) =>
    checkedItems.has(branch.label),
  );

  return (
    <section className={`stage stage-${index + 1}`}>
      <div className="stage-link" aria-hidden="true" />
      <button
        className={`node stage-node ${complete ? "complete" : ""}`}
        type="button"
        aria-expanded={open}
        aria-controls={`stage-${index}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="stage-icon" aria-hidden="true">
          <span />
        </span>
        <span>{stage.label}</span>
        <Chevron open={open} />
      </button>

      {open ? (
        <div className="branch-list" id={`stage-${index}`}>
          {stage.branches.map((branch) => (
            <StageBranch
              branch={branch}
              checked={checkedItems.has(branch.label)}
              onToggle={() => onToggleItem(branch.label)}
              key={branch.label}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default function Home() {
  const [open, setOpen] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const allItems = useMemo(
    () => stages.flatMap((stage) => stage.branches.map((branch) => branch.label)),
    [],
  );
  const complete = allItems.every((item) => checkedItems.has(item));

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("fluxo-conteudo-checklist-v1");
      const parsed = stored ? (JSON.parse(stored) as string[]) : [];
      setCheckedItems(new Set(parsed.filter((item) => allItems.includes(item))));
    } catch {
      setCheckedItems(new Set());
    } finally {
      setLoaded(true);
    }
  }, [allItems]);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(
      "fluxo-conteudo-checklist-v1",
      JSON.stringify(Array.from(checkedItems)),
    );
  }, [checkedItems, loaded]);

  function toggleItem(label: string) {
    setCheckedItems((current) => {
      const next = new Set(current);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  }

  return (
    <main className="canvas">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <div className="grid-texture" aria-hidden="true" />

      <div className="mind-map">
        <div className="root-wrap">
          <button
            className={`node root-node ${complete ? "complete" : ""}`}
            type="button"
            aria-expanded={open}
            aria-controls="main-flow"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="root-orbit" aria-hidden="true">
              <span />
            </span>
            <span>Fluxo de Criação de Conteúdo</span>
            <Chevron open={open} />
          </button>
        </div>

        {open ? (
          <div className="stage-list" id="main-flow">
            <div className="main-trunk" aria-hidden="true" />
            {stages.map((stage, index) => (
              <StageCard
                stage={stage}
                index={index}
                checkedItems={checkedItems}
                onToggleItem={toggleItem}
                key={stage.label}
              />
            ))}
          </div>
        ) : null}
      </div>
    </main>
  );
}
