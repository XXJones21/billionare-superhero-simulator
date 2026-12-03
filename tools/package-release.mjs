import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
const windows=process.platform==='win32';
const python=resolve('.venv',windows?'Scripts':'bin',windows?'python.exe':'python');
const result=spawnSync(python,['tools/package_release.py'],{stdio:'inherit'});
if(result.error)console.error('Project Python environment could not run:',result.error.message);
process.exitCode=result.status??1;
