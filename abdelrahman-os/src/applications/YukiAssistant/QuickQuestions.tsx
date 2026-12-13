import { yukiSuggestions } from './assistantKnowledge';

type Props = {
  onAsk: (prompt: string) => void;
};

export function QuickQuestions({ onAsk }: Props) {
  return (
    <div className="yuki-suggestions" aria-label="Suggested questions">
      {yukiSuggestions.map((item) => (
        <button key={item.id} type="button" onClick={() => onAsk(item.prompt)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}
