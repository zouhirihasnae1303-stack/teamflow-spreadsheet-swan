<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (SOUR console)

- UI copy is French; `<html>` stays `dir="ltr"`; any element showing a user message uses `dir="auto"`. Why: Arabic messages must not flip the interface.
- Analysis goes through one of two adapters chosen by `ACTIVE_ADAPTER` in `src/lib/sour/config.ts`: local simulation (`src/lib/sour/simulation.ts`) or the SOUR API server function (`src/lib/sour-api.functions.ts`). Never fall back from the API to the simulation on error. Why: simulated results must never pass as real ones.
- The SOUR API URL and key are server-only env vars (`SOUR_API_URL`, `SOUR_API_KEY`); no invented URL, schema or key. Why: the real contract is not yet provided.
- Message text is never logged or written to localStorage, sessionStorage, IndexedDB, cookies or the URL; session history lives in React state (`src/lib/sour/session.tsx`) and holds metadata only. Why: privacy requirement.
- Decision colours come from the `allow`/`warn`/`block` tokens in `src/styles.css` and always appear with the word and score (`DecisionBadge`). Why: colour alone must never carry a result.
- Logos are the supplied files via `src/assets/*.asset.json`; never redraw or recolour them. Missing media gets a named slot (`src/lib/sour/media.ts`).
