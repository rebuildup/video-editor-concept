/* STRATA foundation — command contract (contracts.md §6, MF-09).
   A CommandDef owns id/target/enabled/run/projections in exactly one
   place. Menus, toolbars, keyboard maps and context menus are
   projections of the registry: they render label/state from the def
   and dispatch by id — they never re-declare the operation. Adding a
   feature registers commands; it does not add host branches. */
window.STRATA_COMMANDS = (() => {
  const PROJECTIONS = new Set(['menu', 'toolbar', 'keyboard', 'context']);
  const commands = new Map();
  const errors = [];

  function register(def) {
    const errs = [];
    if (!def || typeof def.id !== 'string' || !def.id) errs.push('command: missing id');
    else if (commands.has(def.id)) errs.push(`${def.id}: duplicate command id`);
    if (!def || typeof def.label !== 'string' || !def.label) errs.push(`${def.id || '?'}: missing label`);
    if (def.enabled !== undefined && typeof def.enabled !== 'function')
      errs.push(`${def.id}: enabled must be a function`);
    if (typeof def.run !== 'function') errs.push(`${def.id}: run must be a function`);
    if (!Array.isArray(def.projections) || !def.projections.length)
      errs.push(`${def.id}: projections must be a non-empty array`);
    else for (const p of def.projections)
      if (!PROJECTIONS.has(p)) errs.push(`${def.id}: unknown projection "${p}"`);
    if (errs.length) { errors.push(...errs); return false; }
    commands.set(def.id, def);
    return true;
  }

  const get = (id) => commands.get(id) || null;
  const list = () => [...commands.values()];

  /* Commands projected to a surface, in registration order. */
  const forProjection = (surface) =>
    list().filter(c => c.projections.includes(surface));

  /* Single source of truth for the enabled state — every projection
     (menu item, toolbar button, key handler) asks here. */
  const enabled = (id, ctx = {}) => {
    const c = commands.get(id);
    if (!c) return false;
    try { return c.enabled ? !!c.enabled(ctx) : true; }
    catch { return false; }
  };

  /* Dispatch by id. Disabled or unknown commands are rejected before
     run() so no projection can bypass the enabled contract. */
  function exec(id, ctx = {}) {
    const c = commands.get(id);
    if (!c) return { ok: false, reason: `unknown command "${id}"` };
    if (!enabled(id, ctx)) return { ok: false, reason: `command "${id}" disabled` };
    try { c.run(ctx); return { ok: true }; }
    catch (e) { return { ok: false, reason: String(e && e.message || e) }; }
  }

  /* keyboard projection: defs may declare `kbd` (display label) and
     `shortcut` ({key, meta/ctrl/shift/alt}) for the host keymap. */
  const shortcuts = () =>
    list().filter(c => c.shortcut && c.projections.includes('keyboard'));

  return { register, get, list, forProjection, enabled, exec, shortcuts,
    _commands: commands, _errors: errors };
})();
