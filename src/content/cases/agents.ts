import type { CaseDetail } from "../cases";
import { t } from "./t";

export const detail: CaseDetail = {
  slug: "agents",
  summary: t(
    "A supervisor delegates to specialist workers with shared state, hard step limits and explicit stop conditions. The same ticket runs through several framework adapters behind one `TriageRunner` contract, so the choice of framework is a measured decision, not a preference.",
    "Um supervisor delega para workers especialistas com estado compartilhado, limite rígido de passos e condições de parada explícitas. O mesmo ticket passa por vários adaptadores de framework atrás de um contrato `TriageRunner`, então a escolha de framework vira decisão medida, não preferência.",
  ),
  tldr: {
    problem: t("Framework demos rarely show how to keep contracts, retries, approval pauses and termination comparable.", "Demos de framework raramente mostram como manter contratos, retries, pausas de aprovação e término comparáveis."),
    role: t("I built the supervisor, the shared contract and the adapters, and the accounting for the live operation.", "Construí o supervisor, o contrato compartilhado e os adaptadores, e a contabilidade da operação live."),
    stack: "Python, LangGraph, CrewAI, AutoGen, LlamaIndex, Semantic Kernel",
    result: t("With a real model, one separate question found {ev:p01-conflict-separate} contradictory requests; inside the classifier the same model found {ev:p01-conflict-classifier}. The whole agent gave {ev:p01-quality} good answers in its last run and missed its target, so it is not approved for use without a person.", "Com modelo real, uma pergunta separada achou {ev:p01-conflict-separate} pedidos contraditórios; dentro do classificador, o mesmo modelo achou {ev:p01-conflict-classifier}. O agente inteiro deu {ev:p01-quality} respostas boas na última rodada e não bateu a meta, então não está aprovado para uso sem uma pessoa."),
  },
  decisions: [
    {
      title: t("One contract, many frameworks", "Um contrato, vários frameworks"),
      body: t("Every adapter implements `TriageRunner`, and a shared test runs each of them against the same cases.", "Todo adaptador implementa `TriageRunner`, e um teste compartilhado roda cada um contra os mesmos casos."),
      code: { repo: "p01", path: "src/supportops_agents/contracts.py" },
      rejected: t("Comparing frameworks by their own demos.", "Comparar frameworks pelos próprios demos."),
    },
    {
      title: t("The stop condition belongs to the supervisor", "A condição de parada pertence ao supervisor"),
      body: t("A hard step limit ends the run whatever a worker returns, so a looping model cannot extend its own budget.", "Um limite rígido de passos encerra a execução seja o que for que um worker devolva, então um modelo em laço não estende o próprio orçamento."),
      code: { repo: "p01", path: "src/supportops_agents/core.py" },
      rejected: t("Trusting the model to say it is done.", "Confiar que o modelo diga que terminou."),
    },
    {
      title: t("One hard question gets its own call", "Uma pergunta difícil ganha a própria chamada"),
      body: t("Spotting a request that contradicts itself was one of many jobs of the classifier, and it failed. A separate call with one task and a few examples passed criteria that were written before the test.", "Perceber um pedido que se contradiz era uma das muitas tarefas do classificador, e ele falhava. Uma chamada separada, com uma tarefa e alguns exemplos, passou em critérios escritos antes do teste."),
      code: { repo: "p01", path: "agent/prompts/conflict-check.md" },
      rejected: t("Word lists in code, which did not hold on new phrases.", "Listas de palavras em código, que não se sustentaram em frases novas."),
    },
  ],
  measured: ["p01-conflict-separate", "p01-conflict-classifier", "p01-quality", "p01-human-missed", "p01-tokens"],
  notMeasured: [
    t("Which framework is best. The comparison runs offline on fixtures.", "Qual framework é o melhor. A comparação roda offline sobre fixtures."),
    t("Quality on a final test. The sealed one was prepared and not used, because the weakness below was still open.", "Qualidade em um teste final. O lacrado foi preparado e não foi usado, porque a fraqueza abaixo continuava aberta."),
  ],
  failures: [
    {
      what: t("The agent does not reliably notice when a person must take over: threats, fraud, refunds above the limit.", "O agente não percebe com segurança quando uma pessoa precisa assumir: ameaça, fraude, reembolso acima do limite."),
      cause: t("Word lists did not hold on new phrases. Asking the model for it together with the contradiction noticed {ev:p01-human-missed} before the run was stopped.", "Listas de palavras não se sustentaram em frases novas. Pedir isso ao modelo junto com a contradição percebeu {ev:p01-human-missed} antes de a rodada parar."),
      change: t("Neither was adopted as the solution. The weakness is open, and those tickets need human review.", "Nada disso foi adotado como solução. A fraqueza está aberta, e esses pedidos precisam de revisão humana."),
    },
    {
      what: t("A completed call with missing usage replaced its reservation with zeros.", "Uma chamada concluída sem uso informado trocava a reserva por zeros."),
      cause: t("Cumulative accounting treated unknown usage as no usage.", "A contabilidade acumulada tratava uso desconhecido como nenhum uso."),
      change: t("Unknown usage keeps the original reservation, with a regression test.", "Uso desconhecido mantém a reserva original, com teste de regressão."),
    },
    {
      what: t("An older adapter rotated to another key after a transient failure and bypassed the accounting.", "Um adaptador antigo rodava para outra chave após uma falha transitória e contornava a contabilidade."),
      cause: t("It built provider clients itself instead of using the shared receipt boundary.", "Ele criava os clientes do provedor em vez de usar a fronteira de recibos compartilhada."),
      change: t("Red tests were written first, then the adapter was moved behind the accounted boundary.", "Escrevi primeiro os testes vermelhos, depois movi o adaptador para trás da fronteira contabilizada."),
    },
  ],
  validate: { command: "uv sync --locked --all-groups && uv run --locked python scripts/check_fast.py", expected: t("The offline suite passes. One test that compares against a lab-only module is skipped, with its reason printed, outside the lab.", "A suíte offline passa. Um teste que compara com um módulo exclusivo do lab é pulado, com o motivo impresso, fora do lab.") },
  differently: t("I would write the stop condition as a separate small module with its own tests before writing any worker.", "Eu escreveria a condição de parada como um módulo pequeno e separado, com testes próprios, antes de escrever qualquer worker."),
  next: "toolkit",
};
