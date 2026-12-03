import config from './playwright.config';
// Start `pnpm preview --port 5182 --strictPort` separately. Explicit ownership
// avoids a Windows child-process shutdown hang in Playwright's managed server.
export default {...config,use:{...config.use,baseURL:'http://127.0.0.1:5182'},webServer:undefined};
