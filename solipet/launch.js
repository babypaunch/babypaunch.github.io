'use strict';

const canvas = document.getElementById('canvas');
const loading = document.getElementById('loading');
const language = new URLSearchParams(location.search).get('lang') || navigator.language;
const korean = language.startsWith('ko');
document.documentElement.lang = korean ? 'ko' : 'en';
const message = (ko, en) => korean ? ko : en;
let timeout;
function notice(ko, en) {
  const status = document.getElementById('notice');
  status.textContent = message(ko, en);
  clearTimeout(timeout);
  timeout = setTimeout(() => { status.textContent = ''; }, 2000);
}

function failed() {
  loading.hidden = false;
  document.getElementById('status').textContent = message(
    '게임을 시작할 수 없습니다. 연결과 WebGL 설정을 확인해 주세요.',
    'Could not start the game. Check your connection and WebGL settings.');
  document.getElementById('retry').hidden = false;
}

function connectStorage(fs) {
  const dir = '/home/web_user/love/solipet/';
  fs.mkdirTree(dir.slice(0, -1));
  fs.writeFile(dir + 'web-locale.txt', korean ? 'ko' : 'en');
  const saves = ['records.txt', 'records.bak', 'wins.txt'];
  const unavailable = () => notice('브라우저에 기록을 저장할 수 없습니다.', 'Browser storage is unavailable.');
  try {
    for (const name of saves) {
      const record = localStorage.getItem('solipet.' + name);
      if (record !== null) fs.writeFile(dir + name, record);
    }
  } catch { unavailable(); }

  // LÖVE closes each record before the queued read. Never sync other games on the same origin.
  fs.trackingDelegate.onWriteToFile = path => {
    if (!path.startsWith(dir)) return;
    const name = path.slice(dir.length);
    if (name !== 'web-copy.txt' && !saves.includes(name)) return;
    queueMicrotask(async () => {
      try {
        const value = fs.readFile(path, { encoding: 'utf8' });
        if (name === 'web-copy.txt') {
          await navigator.clipboard.writeText(value);
          notice('복사 완료', 'Copied!');
        } else {
          localStorage.setItem('solipet.' + name, value);
        }
      } catch {
        if (name === 'web-copy.txt') notice('복사하지 못했습니다.', 'Copy failed.');
        else unavailable();
      }
    });
  };
}

async function startGame() {
  const response = await fetch('game.data?v=25868ef2dca5c0cc');
  if (!response.ok) throw Error('Game download failed');
  const data = new Uint8Array(await response.arrayBuffer());
  const options = {
    arguments: ['./game.love'],
    INITIAL_MEMORY: 268435456,
    canvas,
    preRun() {
      options.FS_createDataFile('/', 'game.love', data, true, false, true);
      connectStorage(options.FS);
    },
    postRun() { loading.hidden = document.getElementById('retry').hidden; },
    onAbort: failed,
    openLink(url) {
      if (/^https:\/\/babypaunch\.com\/(?:en\/)?(?:policies\/solipet\/privacy|support\/solipet)\/$/.test(url)) {
        location.assign(url);
      }
    },
  };
  await Love(options);
}

canvas.addEventListener('contextmenu', event => event.preventDefault());
canvas.addEventListener('webglcontextlost', failed);
window.addEventListener('keydown', event => {
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'F1'].includes(event.key)) event.preventDefault();
});
startGame().catch(failed);
