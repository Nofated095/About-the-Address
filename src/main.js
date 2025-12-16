import './style.css'
// 引入本地字体
import '@fontsource/red-hat-display/500.css';
import '@fontsource/red-hat-mono/400.css';

const ipDisplay = document.getElementById('ip-display');
const jsonDisplay = document.getElementById('json-display');

import { registerSW } from 'virtual:pwa-register'

// 1. 优先读取服务端注入的数据
// 如果本地开发没有注入，则使用 mock 数据
const initialData = window.__IP_DATA__ || {
    "ip": "127.0.0.1",
    "from": "local-dev",
    "message": "Local Development Mode (Run npm run build & deploy to see real data)"
};

registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('refresh cache.')
  },
  onOfflineReady() {
    console.log('Ready to work offline')
  },
})

function syntaxHighlight(json) {
    if (typeof json != 'string') {
        json = JSON.stringify(json, undefined, 4);
    }
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
        let cls = 'json-number';
        if (/^"/.test(match)) {
            if (/:$/.test(match)) {
                cls = 'json-key';
            } else {
                cls = 'json-string';
            }
        } else if (/true|false/.test(match)) {
            cls = 'json-boolean';
        } else if (/null/.test(match)) {
            cls = 'json-null';
        }
        return '<span class="' + cls + '">' + match + '</span>';
    });
}

function render(data) {
    if(!data) return;
    ipDisplay.textContent = data.ip;
    jsonDisplay.innerHTML = syntaxHighlight(data);
}

// 立即渲染，无需等待
render(initialData);