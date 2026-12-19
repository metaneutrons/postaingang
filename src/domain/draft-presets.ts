import { z } from "zod";
import { supportedLocale, type Locale } from "./locale";
// Quick instructions for a draft: a name that a person picks in the editor and the instruction that the model then
// gets for that one draft, in addition to the standard instruction of the project. A project keeps its own list in
// the settings of the operator workspace; a project that never saved one gets the standard list in its default
// language. An empty list offers none.
export const maxDraftPresets = 12;
export const maxDraftPresetName = 40;
export const maxDraftPresetInstruction = 1000;

export const draftPreset = z.strictObject({
  name: z.string().trim().min(1).max(maxDraftPresetName),
  instruction: z.string().trim().min(1).max(maxDraftPresetInstruction),
});
export type DraftPreset = z.infer<typeof draftPreset>;

export const draftPresetList = z
  .array(draftPreset)
  .max(maxDraftPresets)
  .refine((list) => new Set(list.map((preset) => preset.name.toLowerCase())).size === list.length, {
    error: "Each name once",
  });

// The identifier of a preset in the editor and in a request for a draft: a hash of its name, so that it stays the
// same while the list is reordered or an instruction is reworded, and no longer matches once the preset is renamed
// or removed. FNV-1a over the UTF-16 units of the lower-case name, as eight hex digits.
export function draftPresetId(name: string): string {
  let hash = 0x811c9dc5;
  for (const unit of name.trim().toLowerCase()) {
    for (let index = 0; index < unit.length; index += 1) {
      hash ^= unit.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
  }
  return hash.toString(16).padStart(8, "0");
}
export const draftPresetIdPattern = /^[0-9a-f]{8}$/;

type Standard = Record<
  "decline" | "patience" | "details" | "solved" | "appointment",
  [name: string, instruction: string]
>;
const standard: Record<Locale, Standard> = {
  en: {
    decline: [
      "Decline politely",
      "Decline the request politely and explain briefly why. Offer an alternative if one fits.",
    ],
    patience: [
      "Ask for patience",
      "Thank the customer, say that we are working on it and ask for a little patience. Do not promise a date.",
    ],
    details: [
      "Ask for details",
      "Ask the questions we need answered to help, as a short list. Do not offer a solution yet.",
    ],
    solved: [
      "Confirm the solution",
      "Confirm that the issue is solved, sum up briefly what was done and invite the customer to get back to us if anything is still unclear.",
    ],
    appointment: [
      "Suggest a call",
      "Suggest talking it through on the phone and ask the customer for two or three times that suit them.",
    ],
  },
  de: {
    decline: [
      "Freundlich ablehnen",
      "Lehne die Anfrage freundlich ab und erkläre kurz, warum. Biete eine Alternative an, wenn eine passt.",
    ],
    patience: [
      "Um Geduld bitten",
      "Bedanke dich, sag, dass wir daran arbeiten, und bitte um etwas Geduld. Versprich keinen Termin.",
    ],
    details: [
      "Rückfragen stellen",
      "Stelle die Fragen, die wir für die Lösung beantwortet brauchen, als kurze Liste. Biete noch keine Lösung an.",
    ],
    solved: [
      "Lösung bestätigen",
      "Bestätige, dass das Anliegen gelöst ist, fasse kurz zusammen, was getan wurde, und lade dazu ein, sich bei offenen Fragen zu melden.",
    ],
    appointment: [
      "Telefonat vorschlagen",
      "Schlage vor, die Sache telefonisch zu besprechen, und bitte um zwei oder drei passende Zeiten.",
    ],
  },
  fr: {
    decline: [
      "Refuser poliment",
      "Refuse la demande poliment et explique brièvement pourquoi. Propose une alternative si elle convient.",
    ],
    patience: [
      "Demander de la patience",
      "Remercie le client, indique que nous y travaillons et demande un peu de patience. Ne promets pas de date.",
    ],
    details: [
      "Demander des précisions",
      "Pose sous forme de courte liste les questions dont nous avons besoin pour aider. Ne propose pas encore de solution.",
    ],
    solved: [
      "Confirmer la solution",
      "Confirme que le problème est résolu, résume brièvement ce qui a été fait et invite le client à revenir vers nous si quelque chose reste flou.",
    ],
    appointment: [
      "Proposer un appel",
      "Propose d'en parler par téléphone et demande au client deux ou trois créneaux qui lui conviennent.",
    ],
  },
  es: {
    decline: [
      "Rechazar con amabilidad",
      "Rechaza la solicitud con amabilidad y explica brevemente por qué. Ofrece una alternativa si encaja.",
    ],
    patience: [
      "Pedir paciencia",
      "Da las gracias al cliente, di que estamos trabajando en ello y pide un poco de paciencia. No prometas una fecha.",
    ],
    details: [
      "Pedir detalles",
      "Haz en una lista breve las preguntas que necesitamos responder para ayudar. No ofrezcas todavía una solución.",
    ],
    solved: [
      "Confirmar la solución",
      "Confirma que el problema está resuelto, resume brevemente lo que se hizo e invita al cliente a escribirnos si algo sigue sin estar claro.",
    ],
    appointment: [
      "Proponer una llamada",
      "Propón hablarlo por teléfono y pide al cliente dos o tres horarios que le vengan bien.",
    ],
  },
  nl: {
    decline: [
      "Vriendelijk afwijzen",
      "Wijs het verzoek vriendelijk af en leg kort uit waarom. Bied een alternatief aan als dat past.",
    ],
    patience: [
      "Om geduld vragen",
      "Bedank de klant, zeg dat we eraan werken en vraag om wat geduld. Beloof geen datum.",
    ],
    details: [
      "Om details vragen",
      "Stel in een korte lijst de vragen die we beantwoord moeten hebben om te helpen. Bied nog geen oplossing aan.",
    ],
    solved: [
      "Oplossing bevestigen",
      "Bevestig dat het probleem is opgelost, vat kort samen wat er is gedaan en nodig de klant uit om terug te komen als er nog iets onduidelijk is.",
    ],
    appointment: [
      "Gesprek voorstellen",
      "Stel voor om het telefonisch te bespreken en vraag de klant om twee of drie tijden die uitkomen.",
    ],
  },
  "pt-PT": {
    decline: [
      "Recusar com simpatia",
      "Recusa o pedido com simpatia e explica brevemente porquê. Oferece uma alternativa se fizer sentido.",
    ],
    patience: [
      "Pedir paciência",
      "Agradece ao cliente, diz que estamos a tratar do assunto e pede um pouco de paciência. Não prometas uma data.",
    ],
    details: [
      "Pedir detalhes",
      "Faz, numa lista curta, as perguntas a que precisamos de resposta para ajudar. Ainda não ofereças uma solução.",
    ],
    solved: [
      "Confirmar a solução",
      "Confirma que o problema está resolvido, resume brevemente o que foi feito e convida o cliente a contactar-nos se algo continuar pouco claro.",
    ],
    appointment: [
      "Propor uma chamada",
      "Propõe falar sobre o assunto por telefone e pede ao cliente dois ou três horários que lhe convenham.",
    ],
  },
  pl: {
    decline: [
      "Uprzejmie odmówić",
      "Uprzejmie odmów prośbie i krótko wyjaśnij dlaczego. Zaproponuj alternatywę, jeśli pasuje.",
    ],
    patience: [
      "Poprosić o cierpliwość",
      "Podziękuj klientowi, napisz, że nad tym pracujemy, i poproś o odrobinę cierpliwości. Nie obiecuj terminu.",
    ],
    details: [
      "Zapytać o szczegóły",
      "Zadaj w krótkiej liście pytania, na które potrzebujemy odpowiedzi, aby pomóc. Nie proponuj jeszcze rozwiązania.",
    ],
    solved: [
      "Potwierdzić rozwiązanie",
      "Potwierdź, że problem został rozwiązany, krótko podsumuj, co zrobiono, i zachęć klienta do kontaktu, jeśli coś jest nadal niejasne.",
    ],
    appointment: [
      "Zaproponować rozmowę",
      "Zaproponuj omówienie sprawy telefonicznie i poproś klienta o dwa lub trzy dogodne terminy.",
    ],
  },
  sv: {
    decline: [
      "Tacka vänligt nej",
      "Tacka vänligt nej till förfrågan och förklara kort varför. Erbjud ett alternativ om något passar.",
    ],
    patience: [
      "Be om tålamod",
      "Tacka kunden, säg att vi arbetar med det och be om lite tålamod. Lova inget datum.",
    ],
    details: [
      "Be om detaljer",
      "Ställ i en kort lista de frågor vi behöver svar på för att kunna hjälpa. Erbjud ingen lösning ännu.",
    ],
    solved: [
      "Bekräfta lösningen",
      "Bekräfta att problemet är löst, sammanfatta kort vad som gjordes och be kunden höra av sig om något fortfarande är oklart.",
    ],
    appointment: [
      "Föreslå ett samtal",
      "Föreslå att ni pratar igenom det per telefon och be kunden om två eller tre tider som passar.",
    ],
  },
  da: {
    decline: [
      "Afvis venligt",
      "Afvis anmodningen venligt og forklar kort hvorfor. Tilbyd et alternativ, hvis der er et, der passer.",
    ],
    patience: [
      "Bed om tålmodighed",
      "Tak kunden, sig at vi arbejder på det, og bed om lidt tålmodighed. Lov ikke en dato.",
    ],
    details: [
      "Spørg om detaljer",
      "Stil i en kort liste de spørgsmål, vi skal have svar på for at kunne hjælpe. Tilbyd endnu ikke en løsning.",
    ],
    solved: [
      "Bekræft løsningen",
      "Bekræft at problemet er løst, opsummer kort hvad der blev gjort, og inviter kunden til at vende tilbage, hvis noget stadig er uklart.",
    ],
    appointment: [
      "Foreslå et opkald",
      "Foreslå at tale det igennem i telefonen, og bed kunden om to eller tre tidspunkter, der passer.",
    ],
  },
};

export function standardDraftPresets(language: string): DraftPreset[] {
  const set = standard[supportedLocale(language) ?? "en"];
  return Object.values(set).map(([name, instruction]) => ({ name, instruction }));
}

// The presets of a project: the stored list when it is valid, otherwise the standard list in the default language.
export function draftPresetsOf(stored: unknown, defaultLanguage: string): DraftPreset[] {
  const parsed = draftPresetList.safeParse(stored);
  return parsed.success ? parsed.data : standardDraftPresets(defaultLanguage);
}

// What the editor shows: the identifier and the name, never the instruction.
export const draftPresetChoices = (presets: DraftPreset[]) =>
  presets.map((preset) => ({ id: draftPresetId(preset.name), name: preset.name }));

// The instruction for one draft: that of the preset, then the words the person typed, if any.
export function presetInstruction(
  presets: DraftPreset[],
  id: string,
  extra: string | undefined,
): string | null {
  const preset = presets.find((candidate) => draftPresetId(candidate.name) === id);
  if (!preset) return null;
  const typed = extra?.trim();
  return typed ? `${preset.instruction}\n\n${typed}` : preset.instruction;
}
