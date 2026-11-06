/* Append this action to the hosted builder without replacing its existing actions. */
function installAirdataScreenAction(api: PluginAPI, spec: AirdataScreenSpec) {
  const previous = api.ui.onmessage;
  let busy = false;
  api.ui.onmessage = async (message: { type?: string }, props: OnMessageProperties) => {
    if (message.type !== 'COMPOSE_SCREENS') { if (previous) await previous(message, props); return; }
    if (busy) return;
    busy = true;
    try {
      api.ui.postMessage({type:'PROGRESS',action:'COMPOSE_SCREENS',phase:'read-only-preflight'});
      const result = await composeAirdataScreens(api,spec);
      api.ui.postMessage({type:'RESULT',action:'COMPOSE_SCREENS',...result});
    } catch (error) { api.ui.postMessage({type:'ERROR',action:'COMPOSE_SCREENS',message:String(error)}); }
    finally { busy = false; }
  };
}
