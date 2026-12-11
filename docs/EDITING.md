# Proporre e modificare ricette · Proposing and editing recipes

Il sito ha un editor: chiunque della famiglia abbia accesso può proporre una ricetta nuova o una
modifica. La proposta arriva su GitHub come *pull request* e va sul sito solo quando Marco la approva.

*English summary at the end.*

## Per chi propone

### Una volta sola: account e token

1. **Account GitHub.** Crea un account gratuito su [github.com](https://github.com) e manda il tuo
   nome utente a Marco, che ti aggiunge come collaboratore. Arriva un'email di invito: accettala.
2. **Token personale.** È la "chiave" con cui il sito invia le proposte a tuo nome.
   Su GitHub: foto profilo → **Settings** → **Developer settings** → **Personal access tokens** →
   **Tokens (classic)** → **Generate new token (classic)**.
   - *Note*: `Ricettario`
   - *Expiration*: 90 giorni (poi se ne crea uno nuovo)
   - *Scopes*: spunta solo **`public_repo`**
   - **Generate token**, poi copia il codice (inizia con `ghp_`): GitHub lo mostra una volta sola.
3. **Sul sito**: **Impostazioni** → **Proporre ricette (GitHub)** → incolla il token → **Salva token**.
   Deve comparire *«Collegato come … con accesso in scrittura»*.

Il token resta solo nel browser in cui l'hai salvato (va rifatto su ogni telefono o computer) e non
finisce nell'esportazione delle impostazioni. Non condividerlo: se pensi che qualcuno l'abbia visto,
cancellalo su GitHub nella stessa pagina e creane uno nuovo.

### Proporre una ricetta

- **Nuova ricetta**: nella pagina delle ricette, **+ Nuova ricetta**.
- **Modifica**: apri la ricetta e premi **✎ Modifica** sotto il titolo.

Compila i campi in italiano e, se puoi, in inglese (se manca l'inglese la proposta si può inviare
lo stesso: la traduzione viene completata prima dell'approvazione). Alcune regole:

- **Grammi per tutto**, anche i liquidi (100 ml d'acqua = 100 g). Se il testo originale dà un peso
  preciso, usa quello. Se non lo dà («1 cipolla media», «2 cucchiai di farina»), stimalo con
  [la tabella delle conversioni](conversions.md), spunta **Peso stimato** e copia le parole originali
  in **Testo originale**.
- **Ingredienti**: scrivi e scegli dall'elenco. Se non c'è, scrivi il nome e basta: diventa un
  ingrediente nuovo e compare nella sezione **Nuovi ingredienti e attrezzi**, dove puoi aggiungere
  il nome inglese e i pesi (di un pezzo, di un cucchiaio…).
- **Passaggi**: minuti di lavoro (mani occupate) e minuti di attesa (forno, lievitazione) a parte.
  Le operazioni che crescono con le dosi (tritare cipolle, formare panini) vanno in
  **Operazioni ripetute**.
- **Anteprima** mostra la ricetta come apparirà sul sito.
- **Invia proposta** la manda su GitHub. Mentre scrivi, la bozza si salva da sola su questo
  dispositivo: puoi chiudere e riprendere più tardi.
- **Senza token** puoi comunque premere **Scarica file** e mandare il file a Marco.

Per ora le foto non si aggiungono dall'editor, e l'editor non cancella ricette.

## Per Marco: approvare le proposte

### Preparazione

- **Collaboratori**: sul repository, **Settings** → **Collaborators** → **Add people**.
- **Il tuo token**: puoi usare un token *fine-grained* limitato a `Family-Recipes` con
  **Contents: Read and write** e **Pull requests: Read and write**. (I familiari usano un token
  *classic* con `public_repo`, perché i token fine-grained di norma non possono scrivere sul
  repository personale di un'altra persona.)
- **Facoltativo, consigliato con più collaboratori**: un collaboratore potrebbe approvare da solo
  la propria proposta. Per evitarlo: **Settings** → **Rules** → **Rulesets** → nuova regola per il
  branch `main` con **Require a pull request before merging** (1 approvazione) e, in
  **Bypass list**, il ruolo **Repository admin**, così tu e Claude potete continuare a pubblicare
  direttamente.

### Revisione

1. Ogni proposta compare in **Pull requests**, con titolo «Nuova ricetta: …» o «Modifica: …».
2. Il controllo automatico (spunta verde o croce rossa) esegue lo stesso validatore del sito.
   Una croce rossa di solito significa traduzioni inglesi mancanti o un dato incompleto: i dettagli
   sono in **Details**.
3. In **Files changed** si vede esattamente cosa cambia.
4. Per completare o correggere una proposta si può chiedere a Claude (per esempio *«completa la
   proposta del ragù»*): Claude scarica il branch, traduce, sistema e aggiorna la stessa proposta.
5. **Merge pull request** pubblica la ricetta; il sito si aggiorna in un paio di minuti.
   Per scartarla: **Close pull request**.

## Dettagli tecnici

- L'editor è `editor.html` / `js/page-editor.js`; la parte GitHub è `js/github.js`.
- Ogni proposta è un solo commit su un branch nuovo `proposta/<id>-<data>` più una pull request verso `main`.
- Se la proposta aggiunge ingredienti o attrezzi, l'editor rilegge `data/*.json` da `main` e li
  riscrive nel formato canonico di `tools/format_data.py`, così cambiano solo le righe nuove.
  Dopo modifiche fatte a mano ai file, `python3 tools/format_data.py` riporta tutto in quel formato.
- I link inseriti nell'editor hanno `url_status: "unchecked"` finché qualcuno non li controlla.
- Gli id dei nuovi ingredienti sono creati dal nome italiano (es. `farina-di-castagne`); in revisione
  si possono rinominare in inglese come gli altri.

---

## English summary

The site has an editor (**+ New recipe** on the list, **✎ Edit** on each recipe). Proposals are sent
as GitHub pull requests and only go live when Marco merges them.

- **Family members**: create a GitHub account, ask Marco to add you as a collaborator, accept the
  invite, then create a *classic* token with only the `public_repo` scope and save it on the site in
  **Settings → Proposing recipes (GitHub)**. The token stays in that browser only.
- **Writing**: grams for everything; exact amounts from the original are kept; estimated ones are
  ticked as estimated with the original wording copied. Unknown ingredients become new entries.
  Drafts save automatically. **Preview** shows the result; **Send proposal** opens the pull request;
  **Download file** works without a token.
- **Marco**: review in **Pull requests**; the automatic check runs the site's validator (a red cross is
  usually a missing English translation); ask Claude to complete a proposal; **Merge** publishes it.
  Optionally add a ruleset on `main` requiring a pull request with one approval, with
  *Repository admin* in the bypass list.
