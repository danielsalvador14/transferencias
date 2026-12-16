import { Wand2 } from 'lucide-react';
import { Section, Segmented, TextField, Toggle, FieldLabel } from './ui';
import { CLABE_MESSAGES, bankFromClabe, clabeStatus, digitsOnly, formatClabe, luhnOk } from '../lib/banking';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import type { Account, ClabeGrouping } from '../lib/types';

interface AccountSectionProps {
  account: Account;
  onAccount: (account: Account) => void;
}

const D = DEFAULT_SETTINGS.account;

const GROUPINGS: readonly { value: ClabeGrouping; label: string }[] = [
  { value: 'bank', label: 'Por bloques' },
  { value: 'fours', label: 'De 4 en 4' },
  { value: 'none', label: 'Juntos' },
];

export default function AccountSection({ account, onAccount }: AccountSectionProps) {
  const set = <K extends keyof Account>(k: K, v: Account[K]) => onAccount({ ...account, [k]: v });

  const status = clabeStatus(account.clabe);
  const suggested = bankFromClabe(account.clabe);
  const showSuggestion = suggested !== null && suggested.toLowerCase() !== account.bank.trim().toLowerCase();
  const cardDigits = digitsOnly(account.card);

  return (
    <Section>
      <TextField label="Titular" value={account.holder} def={D.holder} onChange={(v) => set('holder', v)} maxLength={80} placeholder="Nombre como aparece en el banco" />

      <TextField
        label="CLABE interbancaria"
        value={account.clabe}
        def={D.clabe}
        onChange={(v) => set('clabe', v)}
        mono
        inputMode="numeric"
        maxLength={30}
        placeholder="18 dígitos"
        tone={status === 'ok' ? 'ok' : status === 'empty' ? 'muted' : 'error'}
        note={
          status === 'ok'
            ? `✔ CLABE válida · ${formatClabe(account.clabe, 'bank')}`
            : `${CLABE_MESSAGES[status]}${status !== 'empty' ? ` (${digitsOnly(account.clabe).length}/18)` : ''}`
        }
      />

      <div>
        <TextField label="Banco" value={account.bank} def={D.bank} onChange={(v) => set('bank', v)} maxLength={60} />
        {showSuggestion && (
          <button
            type="button"
            onClick={() => set('bank', suggested)}
            className="mt-1 flex items-center gap-1 text-[10.5px] text-amber-300 hover:text-amber-200"
            title="Según los 3 primeros dígitos de la CLABE"
          >
            <Wand2 size={11} /> La CLABE parece de <b>{suggested}</b>: usar ese nombre
          </button>
        )}
      </div>

      <div>
        <FieldLabel value={account.clabeGrouping} def={D.clabeGrouping} onReset={(v) => set('clabeGrouping', v)}>
          Agrupar CLABE
        </FieldLabel>
        <Segmented options={GROUPINGS} value={account.clabeGrouping} onChange={(v) => set('clabeGrouping', v)} />
        <p className="mt-1 text-[10px] text-slate-500">«Por bloques» separa banco, plaza, cuenta y verificador. Solo cambia cómo se lee en la hoja; el QR siempre lleva los 18 dígitos juntos.</p>
      </div>
      {account.clabeGrouping !== 'none' && (
        <TextField label="Nota bajo la CLABE" value={account.clabeNote} def={D.clabeNote} onChange={(v) => set('clabeNote', v)} maxLength={60} />
      )}

      <div className="space-y-2 border-t border-slate-800 pt-3">
        <Toggle label="Mostrar número de cuenta" checked={account.showAccount} def={D.showAccount} onChange={(v) => set('showAccount', v)} />
        {account.showAccount && (
          <TextField
            label="Número de cuenta"
            value={account.accountNumber}
            def={D.accountNumber}
            onChange={(v) => set('accountNumber', v)}
            mono
            inputMode="numeric"
            maxLength={30}
            note="Útil para transferencias desde el mismo banco."
          />
        )}
        <Toggle label="Mostrar tarjeta" checked={account.showCard} def={D.showCard} onChange={(v) => set('showCard', v)} />
        {account.showCard && (
          <TextField
            label="Número de tarjeta"
            value={account.card}
            def={D.card}
            onChange={(v) => set('card', v)}
            mono
            inputMode="numeric"
            maxLength={30}
            placeholder="16 dígitos"
            tone={!cardDigits ? 'muted' : luhnOk(account.card) ? 'ok' : 'warn'}
            note={!cardDigits ? 'Para depósitos en tienda (OXXO, etc.).' : luhnOk(account.card) ? '✔ Número de tarjeta válido' : 'El número no parece válido: revisa los dígitos.'}
          />
        )}
      </div>
    </Section>
  );
}
