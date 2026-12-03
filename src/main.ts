import './ui/styles.css';
import './ui/phone.css';
import { App } from './app/App';
import { HUD } from './ui/HUD';

const root = document.querySelector<HTMLElement>('#app')!;
const hud = new HUD(root);
let app: App | undefined;

App.create(root, hud).then((created) => { app = created; }).catch((error: unknown) => {
  console.error('Prototype startup failed:', error);
  hud.showError(`Unable to start: ${error instanceof Error ? error.message : 'Unknown error'}. Reload to retry, or choose the movement playground.`);
});

if (import.meta.hot) import.meta.hot.dispose(() => app?.dispose());
