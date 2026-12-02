import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from '@/components/ai-elements/prompt-input';
import { PageHeader, Panel } from '@/components/app/ui-bits';
import { useStore } from '@/lib/store';
import { brl, statusOf, type StockState } from '@/lib/stock-logic';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/_workspace/assistente')({ head: () => pageMeta('Assistente IA', 'Consulte seu estoque em linguagem natural.'), component: Assistente });

function answer(q: string, d: StockState): string {
  const t = q.toLowerCase();
  const low = d.products.filter((p) => statusOf(p) !== 'normal');
  if (/(repor|baixo|zerad|alerta|crític)/.test(t)) return low.length ? `**${low.length} produtos precisam de reposição:**\n\n${low.map((p) => `- ${p.nome}: ${p.qty} un. (mín. ${p.min})`).join('\n')}` : 'Nenhum produto precisa de reposição agora.';
  if (/(valor|total|quanto)/.test(t)) return `O valor total em estoque é **${brl(d.products.reduce((s, p) => s + p.qty * p.price, 0))}**, em ${d.products.reduce((s, p) => s + p.qty, 0)} unidades.`;
  const hit = d.products.find((p) => t.includes(p.nome.toLowerCase().split(' ')[0] ?? '~'));
  if (hit) return `**${hit.nome}**: ${hit.qty} un. em estoque, mínimo ${hit.min}, preço ${brl(hit.price)}.`;
  return 'Posso responder sobre reposição, valor do estoque ou o saldo de um produto. Ex.: "O que preciso repor?"';
}

function Assistente() {
  const { data } = useStore();
  const [msgs, setMsgs] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  return (
    <>
      <PageHeader eyebrow="Consultas rápidas" title="Assistente" desc="Pergunte sobre seu estoque. A conversa não é guardada." />
      <Panel className="flex h-[65vh] flex-col p-0">
        <Conversation className="flex-1">
          <ConversationContent>
            {msgs.length === 0 && <p className="p-6 text-center text-muted-foreground">Experimente: “O que preciso repor?” ou “Qual o valor total?”</p>}
            {msgs.map((m, i) => (
              <Message key={i} from={m.role}><MessageContent className={m.role === 'user' ? 'chat-user rounded-lg px-4 py-3' : ''}><MessageResponse>{m.text}</MessageResponse></MessageContent></Message>
            ))}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        <div className="border-t p-4">
          <PromptInput onSubmit={({ text }) => { if (!text.trim()) return; setMsgs((m) => [...m, { role: 'user', text }, { role: 'assistant', text: answer(text, data) }]); }}>
            <PromptInputTextarea autoFocus placeholder="Pergunte algo sobre o estoque…" />
            <PromptInputFooter className="justify-end"><PromptInputSubmit /></PromptInputFooter>
          </PromptInput>
        </div>
      </Panel>
    </>
  );
}
