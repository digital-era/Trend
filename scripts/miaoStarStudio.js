// ============================================================
//  miaoStarStudio.js
//  MiaoStar (喵星) · 对话节点多模态 Agent 工作台（画册 / 声音 / 视频）
//  设计特色：
//    · 延续北极星暗黑星辰 + 羊皮纸金美学，玻璃拟态沉浸工作台
//    · 零 API Key 网页大模型桥接 + 预留 setAutoRunner() 全自动管线接口
//    · 行业最佳实践：SVG交互画册 / JSON剧本+WebAudio双声道合成 / Canvas时间轴+MediaRecorder导出视频
// ============================================================
(function () {
    'use strict';

    const DEFAULT_LLM_SITES = [
        { label: 'DeepSeek',      url: 'https://chat.deepseek.com/' },
        { label: 'KIMI',          url: 'https://www.kimi.ai/' },
        { label: '智谱清言',      url: 'https://chatglm.cn/' },
        { label: '通义千问',      url: 'https://chat.qwen.ai/' },
        { label: '豆包',          url: 'https://www.doubao.com/chat' },
        { label: 'ChatGPT',       url: 'https://chatgpt.com/' },
        { label: 'Claude',        url: 'https://claude.ai/new' },
        { label: 'Gemini',        url: 'https://aistudio.google.com/' },
        { label: 'Grok (xAI)',    url: 'https://grok.com/' },
        { label: 'Perplexity',    url: 'https://www.perplexity.ai/' },
        { label: '自定义 URL...', url: 'custom' }
    ];

    const TTS_CONFIG_KEY = 'qgr_ms_tts_config_v1';
    const DEFAULT_TTS_ENDPOINT = 'https://voiceflow.aivibeinvestment.com/v1/audio/speech';
    
function voiceEntry(id, desc, gender, alias, styles, roles) {
        const gLabel = gender === 'Female' ? '女' : (gender === 'Male' ? '男' : '');
        const localeMatch = String(id || '').match(/^([a-z]{2}-[A-Z]{2})/);
        const locale = localeMatch ? localeMatch[1] : '';
        const isHot = /最热门|多风格|阳光|专业|激情|沉稳/.test(desc || '');
        const tag = [gLabel, locale].filter(Boolean).join(' · ');
        return {
            id: id,
            name: desc,
            gender: gender || '',
            alias: alias || '',
            styles: styles ? String(styles).trim().split(/\s+/).filter(Boolean) : [],
            roles: roles ? String(roles).trim().split(/\s+/).filter(Boolean) : [],
            label: (isHot ? '✨ ' : '') + desc + (tag ? (' [' + tag + ']') : '')
        };
    }

    const CLOUD_TTS_VOICES = [
        voiceEntry('zh-CN-XiaoxiaoNeural', '晓晓（多风格 · 最热门）', 'Female', 'coral', 'affectionate angry assistant calm chat chat-casual cheerful customerservice disgruntled excited fearful friendly gentle lyrical newscast poetry-reading sad serious sorry whispering'),
        voiceEntry('zh-CN-XiaoyiNeural', '晓伊（活泼）', 'Female', 'nova', 'affectionate angry cheerful disgruntled embarrassed fearful gentle sad serious'),
        voiceEntry('zh-CN-XiaochenNeural', '晓辰（开朗）', 'Female', '', 'livecommercial'),
        voiceEntry('zh-CN-XiaohanNeural', '晓涵（轻松）', 'Female', 'ballad', 'affectionate angry calm cheerful disgruntled embarrassed fearful gentle sad serious'),
        voiceEntry('zh-CN-XiaorouNeural', '晓柔（温柔）', 'Female'),
        voiceEntry('zh-CN-XiaoyanNeural', '晓颜（专业）', 'Female', 'marin'),
        voiceEntry('zh-CN-XiaoqiuNeural', '晓秋（沉稳）', 'Female', 'cedar'),
        voiceEntry('zh-CN-XiaozhenNeural', '晓甄（激情）', 'Female', '', 'angry cheerful disgruntled fearful sad serious'),
        voiceEntry('zh-CN-XiaomengNeural', '晓梦（甜美清新）', 'Female', '', 'chat'),
        voiceEntry('zh-CN-XiaomoNeural', '晓墨（多变表现力）', 'Female', 'verse', 'affectionate angry calm cheerful depressed disgruntled embarrassed envious fearful gentle sad serious', 'Boy Girl OlderAdultFemale OlderAdultMale SeniorFemale SeniorMale YoungAdultFemale YoungAdultMale'),
        voiceEntry('zh-CN-XiaoruiNeural', '晓睿（年长）', 'Female', 'shimmer', 'angry calm fearful sad'),
        voiceEntry('zh-CN-XiaoshuangNeural', '晓双（儿童）', 'Female', '', 'chat'),
        voiceEntry('zh-CN-XiaoyouNeural', '晓悠（儿童）', 'Female'),
        voiceEntry('zh-CN-XiaoxuanNeural', '晓萱', 'Female', 'sage'),
        voiceEntry('zh-CN-YunyangNeural', '云扬（专业 · 最热门）', 'Male', 'alloy', 'customerservice narration-professional newscast-casual'),
        voiceEntry('zh-CN-YunxiNeural', '云希（阳光）', 'Male', 'ash', 'angry assistant chat cheerful depressed disgruntled embarrassed fearful narration-relaxed newscast sad serious', 'Boy Narrator YoungAdultMale'),
        voiceEntry('zh-CN-YunjianNeural', '云健（激情）', 'Male', 'fable', 'angry cheerful depressed disgruntled documentary-narration narration-relaxed sad serious sports-commentary sports-commentary-excited'),
        voiceEntry('zh-CN-YunjieNeural', '云杰（自然随性）', 'Male'),
        voiceEntry('zh-CN-YunfengNeural', '云枫（沉稳磁性）', 'Male', '', 'angry cheerful depressed disgruntled fearful sad serious'),
        voiceEntry('zh-CN-YunhaoNeural', '云皓（阳光活力）', 'Male', '', 'advertisement-upbeat'),
        voiceEntry('zh-CN-YunzeNeural', '云泽（浑厚）', 'Male', 'onyx', 'angry calm cheerful depressed disgruntled documentary-narration fearful sad serious', 'OlderAdultMale SeniorMale'),
        voiceEntry('zh-CN-YunyeNeural', '云野（豪迈粗犷）', 'Male', '', 'angry calm cheerful depressed disgruntled embarrassed fearful sad serious', 'Boy Girl OlderAdultFemale OlderAdultMale SeniorFemale SeniorMale YoungAdultFemale YoungAdultMale'),
        voiceEntry('zh-CN-YunxiaNeural', '云夏（儿童）', 'Male', '', 'angry calm cheerful fearful sad'),

        voiceEntry('zh-CN-liaoning-XiaobeiNeural', '晓北（辽宁 · 女）', 'Female', 'echo'),
        voiceEntry('zh-CN-liaoning-YunbiaoNeural', '云彪（辽宁 · 男）', 'Male'),
        voiceEntry('zh-CN-shaanxi-XiaoniNeural', '晓妮（陕西 · 女）', 'Female'),
        voiceEntry('zh-CN-henan-YundengNeural', '云登（河南 · 男）', 'Male'),
        voiceEntry('zh-CN-shandong-YunxiangNeural', '云翔（山东 · 男）', 'Male'),
        voiceEntry('zh-CN-sichuan-YunxiNeural', '云希（四川 · 男）', 'Male'),
        voiceEntry('zh-CN-guangxi-YunqiNeural', '云琦（广西 · 男）', 'Male'),

        voiceEntry('zh-TW-HsiaoChenNeural', '曉臻（女）', 'Female'),
        voiceEntry('zh-TW-HsiaoYuNeural', '曉雨（女）', 'Female'),
        voiceEntry('zh-TW-YunJheNeural', '雲哲（男）', 'Male'),

        voiceEntry('zh-HK-HiuMaanNeural', '曉曼（女）', 'Female'),
        voiceEntry('zh-HK-HiuGaaiNeural', '曉佳（女）', 'Female'),
        voiceEntry('zh-HK-WanLungNeural', '雲龍（男）', 'Male'),

        voiceEntry('en-US-JennyNeural', 'Jenny（最热门）', 'Female', '', 'angry assistant chat cheerful customerservice excited friendly hopeful newscast sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-AriaNeural', 'Aria', 'Female', '', 'angry chat cheerful customerservice empathetic excited friendly hopeful narration-professional newscast-casual newscast-formal sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-MichelleNeural', 'Michelle', 'Female'),
        voiceEntry('en-US-MonicaNeural', 'Monica', 'Female'),
        voiceEntry('en-US-NancyNeural', 'Nancy', 'Female', '', 'angry cheerful excited friendly hopeful sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-SaraNeural', 'Sara', 'Female', '', 'angry cheerful excited friendly hopeful sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-AmberNeural', 'Amber', 'Female'),
        voiceEntry('en-US-AshleyNeural', 'Ashley', 'Female'),
        voiceEntry('en-US-CoraNeural', 'Cora', 'Female'),
        voiceEntry('en-US-ElizabethNeural', 'Elizabeth', 'Female'),
        voiceEntry('en-US-JaneNeural', 'Jane', 'Female', '', 'angry cheerful excited friendly hopeful sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-AnaNeural', 'Ana（儿童）', 'Female'),
        voiceEntry('en-US-GuyNeural', 'Guy（最热门）', 'Male', '', 'angry cheerful excited friendly hopeful newscast sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-DavisNeural', 'Davis', 'Male', '', 'angry chat cheerful excited friendly hopeful sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-ChristopherNeural', 'Christopher', 'Male'),
        voiceEntry('en-US-EricNeural', 'Eric', 'Male'),
        voiceEntry('en-US-RogerNeural', 'Roger', 'Male'),
        voiceEntry('en-US-SteffanNeural', 'Steffan', 'Male'),
        voiceEntry('en-US-BrandonNeural', 'Brandon', 'Male'),
        voiceEntry('en-US-JasonNeural', 'Jason', 'Male', '', 'angry cheerful excited friendly hopeful sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-TonyNeural', 'Tony', 'Male', '', 'angry cheerful excited friendly hopeful sad shouting terrified unfriendly whispering'),
        voiceEntry('en-US-JacobNeural', 'Jacob', 'Male')
    ];

    function normalizeTtsEndpoint(rawUrl) {
        let u = String(rawUrl || '').trim();
        if (!u) return DEFAULT_TTS_ENDPOINT;
        if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
        u = u.replace(/\/+$/, '');
        if (!/\/v1\/audio\/speech$/i.test(u)) {
            u += '/v1/audio/speech';
        }
        return u;
    }

    function loadTtsConfig() {
        try {
            const raw = localStorage.getItem(TTS_CONFIG_KEY);
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && typeof parsed === 'object') {
                return {
                    engine: parsed.engine === 'browser' ? 'browser' : 'cloud',
                    endpoint: normalizeTtsEndpoint(parsed.endpoint || DEFAULT_TTS_ENDPOINT),
                    apiKey: String(parsed.apiKey || ''),
                    voice: String(parsed.voice || 'zh-CN-YunxiNeural')
                };
            }
        } catch (e) {}
        return {
            engine: 'cloud',
            endpoint: DEFAULT_TTS_ENDPOINT,
            apiKey: '',
            voice: 'zh-CN-YunxiNeural'
        };
    }

    function saveTtsConfig(cfg) {
        try {
            localStorage.setItem(TTS_CONFIG_KEY, JSON.stringify({
                engine: cfg.engine === 'browser' ? 'browser' : 'cloud',
                endpoint: normalizeTtsEndpoint(cfg.endpoint),
                apiKey: String(cfg.apiKey || ''),
                voice: String(cfg.voice || 'zh-CN-YunxiNeural')
            }));
            return true;
        } catch (e) {
            return false;
        }
    }

    const FORMAT_META = {
        album: {
            key: 'album',
            icon: '🎨',
            label: { 'zh-CN': '星际画册', 'en': 'Visual Album' },
            desc:  { 'zh-CN': 'SVG 概念插画 · 交互式叙事翻页网页', 'en': 'Bespoke SVG art · Interactive storybook' },
            styles: [
                { id: 'cosmos',    zh: '星辰哲思（暗金+青蓝）', en: 'Cosmic Gold & Cyan' },
                { id: 'parchment', zh: '古典手稿（羊皮纸+墨金）', en: 'Classic Parchment' },
                { id: 'bauhaus',   zh: '极简几何（高对比包豪斯）', en: 'Minimal Bauhaus' }
            ]
        },
        audio: {
            key: 'audio',
            icon: '🎙️',
            label: { 'zh-CN': '有声漫谈', 'en': 'Audio Cast' },
            desc:  { 'zh-CN': '导演脚本 · 多声线语音+氛围音景合成', 'en': 'Director script · Multi-voice + Ambient synth' },
            styles: [
                { id: 'dialogue',  zh: '双人深度漫谈（主持+大师）', en: 'Dual-Host Dialogue' },
                { id: 'monologue', zh: '大师深夜独白（沉浸叙事）',   en: 'Master Monologue' },
                { id: 'brief',     zh: '3分钟高密度洞察速递',       en: '3-Min Insight Brief' },
                { id: 'original',  zh: '原文朗读',                   en: 'Read Original' }
            ]
        },
        video: {
            key: 'video',
            icon: '🎬',
            label: { 'zh-CN': 'HTML 视频', 'en': 'HTML Video' },
            desc:  { 'zh-CN': 'Canvas 时间轴动效 · 支持直接导出 .mp4/.webm', 'en': 'Canvas timeline · Export .mp4/.webm directly' },
            styles: [
                { id: '45s', zh: '45秒 · 概念可视化短片（4分镜）', en: '45s · Concept Short (4 Scenes)' },
                { id: '75s', zh: '75秒 · 深度推演纪录短片（6分镜）', en: '75s · Deep Essay Film (6 Scenes)' },
                { id: '30s', zh: '30秒 · 高燃金句动力学卡片',       en: '30s · Kinetic Quote Reel' },
                { id: 'narration', zh: '生成分镜台词（基于视频HTML）', en: 'Generate Narration Script (from Video HTML)' }                
            ]
        }
    };

    let overlayEl = null;
    let els = {};
    let currentCtx = null;           // { nodeId, question, answer, leaderInfo, lang }
    let activeFormat = 'album';      // 'album' | 'audio' | 'video'
    let lastVideoStyle = '45s';
    let currentPrompt = '';
    let autoRunnerFn = null;         // 未来自动化生成管线钩子
    let isRunningAuto = false;
    let prevBodyOverflow = '';
    let inputDebounce = null;

    // 节点级草稿记忆（同一会话切换画册/声音/视频不丢失已粘贴内容）
    const nodeDraftCache = new Map();

    // --------------------------------------------------------
    // 基础工具函数
    // --------------------------------------------------------
    function getLang() {
        return (currentCtx && currentCtx.lang) || window.currentLang || 'zh-CN';
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function sanitizeFilename(name) {
        return String(name || 'MiaoStar').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '') || 'MiaoStar';
    }

    function sanitizeHttpUrl(rawUrl) {
        const u = String(rawUrl || '').trim();
        if (!u) return '';
        if (/^(javascript|data|vbscript):/i.test(u)) return '';
        if (/^https?:\/\//i.test(u)) return u;
        if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(u) || /^localhost[:/]/i.test(u)) return 'https://' + u;
        return '';
    }

    async function copyTextReliable(text) {
        if (!text) return false;
        if (navigator.clipboard && window.isSecureContext) {
            try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
        }
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
            document.body.appendChild(ta);
            ta.focus(); ta.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return !!ok;
        } catch (e) { return false; }
    }

    function isHtmlReportMode(ctx) {
        if (!ctx) return false;
        if (ctx.sourceType === 'html' || ctx.htmlContent || ctx.htmlUrl || ctx.reportTitle) return true;
        // 若既没有提问也没有对话人物，也按报告/文本模式兜底兼容
        return !ctx.question && !(ctx.leaderInfo && ctx.leaderInfo.name);
    }

    // ============================================================
    // 纯词法解析 <script> 中的 JS 数据数组（零 eval，防 CSP 拦截）
    // 兼容：chaptersData / chapters / coreConcepts / 任意自定义对象数组
    // ============================================================
    function parseJsDataArrayLiteral(src, startIdx) {
        const len = src.length;
        let i = startIdx;
    
        function skipWsAndComments() {
            while (i < len) {
                const ch = src[i];
                if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') { i++; continue; }
                if (ch === '/' && src[i + 1] === '/') {
                    i += 2;
                    while (i < len && src[i] !== '\n') i++;
                    continue;
                }
                if (ch === '/' && src[i + 1] === '*') {
                    i += 2;
                    while (i < len && !(src[i] === '*' && src[i + 1] === '/')) i++;
                    i += 2;
                    continue;
                }
                break;
            }
        }
    
        function readStringLiteral(quote) {
            i++; // skip opening quote
            let out = '';
            while (i < len) {
                const ch = src[i];
                if (ch === quote) { i++; break; }
                if (ch === '\\') {
                    i++;
                    if (i >= len) break;
                    const esc = src[i++];
                    if (esc === 'n') out += '\n';
                    else if (esc === 'r') out += '\r';
                    else if (esc === 't') out += '\t';
                    else if (esc === 'u') {
                        const hex = src.slice(i, i + 4);
                        if (/^[0-9a-fA-F]{4}$/.test(hex)) {
                            out += String.fromCharCode(parseInt(hex, 16));
                            i += 4;
                        }
                    } else {
                        out += esc;
                    }
                } else {
                    out += ch;
                    i++;
                }
            }
            return out;
        }
    
        function parseValue() {
            skipWsAndComments();
            if (i >= len) return undefined;
            const ch = src[i];
    
            if (ch === '\'' || ch === '"' || ch === '`') {
                let s = readStringLiteral(ch);
                // 兼容 '+' 字符串拼接
                while (true) {
                    const save = i;
                    skipWsAndComments();
                    if (src[i] === '+') {
                        i++;
                        skipWsAndComments();
                        if (src[i] === '\'' || src[i] === '"' || src[i] === '`') {
                            s += readStringLiteral(src[i]);
                            continue;
                        }
                    }
                    i = save;
                    break;
                }
                return s;
            }
            if (ch === '{') return parseObject();
            if (ch === '[') return parseArray();
            if (ch === '-' || (ch >= '0' && ch <= '9')) {
                const m = src.slice(i).match(/^-?\d+(?:\.\d+)?/);
                if (m) { i += m[0].length; return Number(m[0]); }
            }
            if (src.startsWith('true', i)) { i += 4; return true; }
            if (src.startsWith('false', i)) { i += 5; return false; }
            if (src.startsWith('null', i)) { i += 4; return null; }
            if (src.startsWith('undefined', i)) { i += 9; return undefined; }
    
            // 遇到未知表达式时安全跳到下一个分隔符
            while (i < len && src[i] !== ',' && src[i] !== '}' && src[i] !== ']') i++;
            return undefined;
        }
    
        function parseObject() {
            i++; // skip '{'
            const obj = {};
            while (i < len) {
                skipWsAndComments();
                if (src[i] === '}') { i++; break; }
                let key = '';
                if (src[i] === '\'' || src[i] === '"') {
                    key = readStringLiteral(src[i]);
                } else {
                    const km = src.slice(i).match(/^[A-Za-z_$][\w$]*/);
                    if (!km) break;
                    key = km[0];
                    i += key.length;
                }
                skipWsAndComments();
                if (src[i] !== ':') break;
                i++; // skip ':'
                const val = parseValue();
                if (key) obj[key] = val;
                skipWsAndComments();
                if (src[i] === ',') i++;
                else if (src[i] === '}') { i++; break; }
                else break;
            }
            return obj;
        }
    
        function parseArray() {
            i++; // skip '['
            const arr = [];
            while (i < len) {
                skipWsAndComments();
                if (src[i] === ']') { i++; break; }
                arr.push(parseValue());
                skipWsAndComments();
                if (src[i] === ',') i++;
                else if (src[i] === ']') { i++; break; }
                else break;
            }
            return arr;
        }
    
        return parseArray();
    }

    function stripInlineHtmlTags(str) {
        const s = String(str || '').trim();
        if (!/[<>]/.test(s)) return s;
        return s
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/gi, ' ')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }
    
    function extractScriptDataArrays(doc) {
        // 仅保留极少数字面无意义的单字母/拼音别名（也可随时清空，不影响提取）
        const OPTIONAL_LABEL_MAP = {
            m: '名句', s: '原文', y: '通义', p: '玄览', u: '照见',
            original: '原文', translation: '通义', tongyi: '通义',
            insight: '玄览', xuanlan: '玄览', practical: '照见', rilun: '照见'
        };
        const SKIP_KEYS = new Set(['id', 'n', 'part', 'chapterId', 'pdfPage', 'start', 'end', 'visualType', 'color', 'icon', 'href', 'url', 'src']);
        const TITLE_KEYS = ['title', 'name', 't', 'headline', 'kicker', 'subject'];
    
        const blocks = [];
        const scripts = Array.from(doc.querySelectorAll('script'));
    
        for (const sc of scripts) {
            if (sc.src) continue;
            const code = sc.textContent || '';
            if (code.length < 400) continue;
    
            // 兼容 const/let/var xxx = [ 以及 window.xxx = [
            const declRe = /(?:(?:const|let|var)\s+([A-Za-z_$][\w$]*)|window\.([A-Za-z_$][\w$]*))\s*=\s*\[/g;
            let m;
            while ((m = declRe.exec(code)) !== null) {
                const varName = m[1] || m[2];
                const openBracketIdx = m.index + m[0].length - 1;
                const arr = parseJsDataArrayLiteral(code, openBracketIdx);
                if (!Array.isArray(arr) || arr.length === 0) continue;
    
                const validItems = arr.filter(item =>
                    item && typeof item === 'object' && !Array.isArray(item) &&
                    Object.values(item).some(v => typeof v === 'string' && v.trim().length >= 15)
                );
                if (validItems.length === 0) continue;
    
                const itemSections = [];
                validItems.forEach((item, idx) => {
                    const numId = item.id != null ? item.id : (item.n != null ? item.n : (idx + 1));
                    let titleVal = '';
                    for (const tk of TITLE_KEYS) {
                        if (typeof item[tk] === 'string' && item[tk].trim()) {
                            titleVal = stripInlineHtmlTags(item[tk]);
                            break;
                        }
                    }
                    const lines = [];
                    const prefix = (item.id != null || item.n != null) ? `第${numId}章 ` : '';
                    if (titleVal) lines.push(`## ${prefix}${titleVal}`);
    
                    for (const [k, v] of Object.entries(item)) {
                        if (SKIP_KEYS.has(k) || TITLE_KEYS.includes(k)) continue;
    
                        const isChineseKey = /[\u4e00-\u9fff]/.test(k);
                        const mappedLabel = OPTIONAL_LABEL_MAP[k] || (isChineseKey ? k : '');
    
                        if (Array.isArray(v) && v.length > 0) {
                            const txt = v.filter(x => typeof x === 'string').map(stripInlineHtmlTags).filter(Boolean).join('；');
                            if (txt) lines.push(mappedLabel ? `${mappedLabel}：${txt}` : txt);
                        } else if (typeof v === 'string' && v.trim()) {
                            const cleanVal = stripInlineHtmlTags(v);
                            if (!cleanVal || cleanVal.length < 2) continue;
                            // 跳过纯 URL / CSS 颜色值 / 纯英文短标识符
                            if (/^(https?:\/\/|#[0-9a-f]{3,8}$|[a-z0-9_-]{1,12}$)/i.test(cleanVal)) continue;
    
                            lines.push(mappedLabel ? `${mappedLabel}：${cleanVal}` : cleanVal);
                        }
                    }
                    if (lines.length > 0) {
                        itemSections.push({ heading: titleVal ? `${prefix}${titleVal}` : '', lines });
                    }
                });
    
                if (itemSections.length > 0) {
                    blocks.push({ varName, items: itemSections });
                }
            }
        }
        return blocks;
    }

    function extractTextFromHtmlReport(htmlStr) {
        const raw = String(htmlStr || '').trim();
        if (!raw) return { docTitle: '', text: '' };
        try {
            const doc = new DOMParser().parseFromString(raw, 'text/html');
            const docTitle = (doc.querySelector('title')?.textContent || '').trim();

            // ⭐ 1. 在移除 <script> 前先抽取 JS 数据数组（道德经81章 / 自由体系15篇等）
            const scriptBlocks = extractScriptDataArrays(doc);
            const scriptText = scriptBlocks
                .map(b => b.items.map(it => it.lines.join('\n')).join('\n\n'))
                .join('\n\n')
                .trim();

            const body = doc.body;
            if (!body) return { docTitle, text: scriptText || raw };

            body.querySelectorAll('script, style, noscript, svg, iframe, button').forEach((n) => n.remove());
            if (scriptText.length >= 500) {
                body.querySelectorAll('aside, nav, header, footer, .catalog-sidebar, .sidebar, #toc, #sidebar').forEach((n) => n.remove());
            }

            body.querySelectorAll('table').forEach((tbl) => {
                const lines = [];
                tbl.querySelectorAll('tr').forEach((tr, idx) => {
                    const cells = Array.from(tr.querySelectorAll('th, td')).map((td) =>
                        td.textContent.replace(/\s+/g, ' ').trim()
                    );
                    if (cells.length) {
                        lines.push('| ' + cells.join(' | ') + ' |');
                        if (idx === 0) lines.push('| ' + cells.map(() => '---').join(' | ') + ' |');
                    }
                });
                const pre = doc.createElement('div');
                pre.textContent = '\n' + lines.join('\n') + '\n';
                tbl.replaceWith(pre);
            });
            body.querySelectorAll('h1, h2, h3, h4, p, li, section, article').forEach((el) => {
                el.insertAdjacentText('beforebegin', '\n');
                el.insertAdjacentText('afterend', '\n');
            });

            const domText = (body.textContent || '')
                .replace(/\u00a0/g, ' ')
                .replace(/[ \t]+\n/g, '\n')
                .replace(/\n{3,}/g, '\n\n')
                .trim();

            let finalText = domText;
            if (scriptText.length >= 500) {
                finalText = (domText && domText.length > 20 && !domText.includes(scriptText.slice(0, 40)))
                    ? (domText + '\n\n' + scriptText)
                    : scriptText;
            }
            return { docTitle, text: finalText };
        } catch (e) {
            return { docTitle: '', text: raw };
        }
    }

   function quickHash(str) {
        const s = String(str || '');
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return (h >>> 0).toString(36);
    }

    function getCacheKey(fmt) {
        if (!currentCtx) return 'default::' + (fmt || activeFormat);
        const explicitId = currentCtx.nodeId || currentCtx.reportKey || currentCtx.fileName || currentCtx.htmlUrl || '';
        const subject = (currentCtx.leaderInfo && currentCtx.leaderInfo.name) || currentCtx.subjectName || '';
        const bodyFull = String(currentCtx.answer || currentCtx.htmlContent || '');
        const rawSig = (currentCtx.question || '') + '|' + bodyFull + '|' + (currentCtx.reportTitle || '');
        const contentSig = rawSig !== '||' ? (bodyFull.length + '_' + quickHash(rawSig)) : '';

        const prefix = [explicitId, subject, contentSig].filter(Boolean).join('::') || 'default';
        return prefix + '::' + (fmt || activeFormat);
    }

    function extractHtmlDocument(rawInput) {
        let text = String(rawInput || '').trim();
        if (!text) return '';
        text = text.replace(/^```(?:html|htm)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();
        const startIdx = text.search(/<!DOCTYPE\s+html|<html[\s>]/i);
        if (startIdx >= 0) {
            const endIdx = text.toLowerCase().lastIndexOf('</html>');
            return endIdx > startIdx ? text.slice(startIdx, endIdx + 7) : (text.slice(startIdx) + '\n</html>');
        }
        return '';
    }

function buildVideoSeekableFixScript() {
        var MEDIABUNNY_CDN = 'https://cdn.jsdelivr.net/npm/mediabunny@1.66.7/dist/bundles/mediabunny.min.mjs';
        return '<script>(function(){'
            + 'if(window.__msVideoSeekPatch)return;window.__msVideoSeekPatch=true;'
            + 'var OrigMR=window.MediaRecorder;'
            + 'var OrigAC=window.AudioContext||window.webkitAudioContext;'
            + 'var OrigOfflineAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;'
            + 'var MB_CDN=' + JSON.stringify(MEDIABUNNY_CDN) + ';'
            + 'var mbLoadPromise=null;'
            + 'var lastDurMs=0,blobUrlMap=new Map();'
            + 'var dubState={armed:false,scenes:[],activeSources:[],progressTimer:null,armTimer:null,mixCtx:null,bgmSrc:null,bgmGain:null,voiceGain:null,mixedDest:null};'
            + 'function postDub(payload){try{if(window.parent)window.parent.postMessage(Object.assign({type:"MS_DUB_EVENT"},payload),"*");}catch(_){}}'
            + 'function clearArmTimer(){if(dubState.armTimer){clearTimeout(dubState.armTimer);dubState.armTimer=null;}}'
            + 'function cleanupDubNodes(){'
            + '  clearArmTimer();'
            + '  if(dubState.progressTimer){clearInterval(dubState.progressTimer);dubState.progressTimer=null;}'
            + '  dubState.activeSources.forEach(function(s){try{s.stop();}catch(_){}});'
            + '  dubState.activeSources=[];'
            + '  try{if(dubState.bgmSrc)dubState.bgmSrc.disconnect();}catch(_){}'
            + '  try{if(dubState.bgmGain)dubState.bgmGain.disconnect();}catch(_){}'
            + '  try{if(dubState.voiceGain)dubState.voiceGain.disconnect();}catch(_){}'
            + '  dubState.bgmSrc=null;dubState.bgmGain=null;dubState.voiceGain=null;dubState.mixedDest=null;'
            + '}'
            + 'function getMixCtx(){'
            + '  if(!dubState.mixCtx&&OrigAC)dubState.mixCtx=new OrigAC();'
            + '  return dubState.mixCtx;'
            + '}'
            + 'function loadMediabunny(){'
            + '  if(window.Mediabunny)return Promise.resolve(window.Mediabunny);'
            + '  if(mbLoadPromise)return mbLoadPromise;'
            + '  var timeout=new Promise(function(_,rej){setTimeout(function(){rej(new Error("Mediabunny CDN 加载超时"));},12000);});'
            + '  mbLoadPromise=Promise.race([import(MB_CDN),timeout]).then(function(mod){'
            + '    if(!mod||!mod.Output)throw new Error("Mediabunny 模块导出异常");'
            + '    window.Mediabunny=mod;return mod;'
            + '  }).catch(function(err){mbLoadPromise=null;throw err;});'
            + '  return mbLoadPromise;'
            + '}'
            + 'function getOfflineVideoApi(){'
            + '  var api=window.__msVideo;'
            + '  if(api&&api.canvas&&typeof api.renderFrame==="function"&&Number(api.duration)>0)return api;'
            + '  return null;'
            + '}'
            + 'function renderOfflineMixedAudio(scenes,totalDur){'
            + '  if(!OrigOfflineAC)return Promise.reject(new Error("不支持 OfflineAudioContext"));'
            + '  var sr=48000,len=Math.max(sr,Math.ceil(totalDur*sr));'
            + '  var off=new OrigOfflineAC(2,len,sr);'
            + '  var bgmGain=off.createGain();'
            + '  bgmGain.gain.setValueAtTime(0.001,0);'
            + '  bgmGain.gain.linearRampToValueAtTime(0.032,Math.min(0.8,totalDur*0.1));'
            + '  var lp=off.createBiquadFilter();lp.type="lowpass";lp.frequency.value=420;'
            + '  bgmGain.connect(lp);lp.connect(off.destination);'
            + '  [110,164.81,220,277.18].forEach(function(freq,i){'
            + '    var osc=off.createOscillator();'
            + '    osc.type=i%2===0?"sine":"triangle";osc.frequency.value=freq;'
            + '    var g=off.createGain();g.gain.value=0.25/(i+1);'
            + '    osc.connect(g);g.connect(bgmGain);osc.start(0);osc.stop(totalDur);'
            + '  });'
            + '  var vGain=off.createGain();vGain.gain.value=1.0;vGain.connect(off.destination);'
            + '  scenes.forEach(function(sc){'
            + '    if(!sc.buffer)return;'
            + '    var startOff=Math.max(0,(Number(sc.start)||0)+0.2);'
            + '    var rate=sc.playRate||1.0;'
            + '    var eff=(sc.buffer.duration||0)/rate;'
            + '    var src=off.createBufferSource();'
            + '    src.buffer=sc.buffer;src.playbackRate.value=rate;'
            + '    src.connect(vGain);src.start(startOff);'
            + '    bgmGain.gain.setTargetAtTime(0.011,Math.max(0,startOff-0.15),0.08);'
            + '    bgmGain.gain.setTargetAtTime(0.032,Math.min(totalDur,startOff+eff+0.12),0.18);'
            + '  });'
            + '  if(totalDur>1.5){'
            + '    bgmGain.gain.setValueAtTime(0.03,Math.max(0,totalDur-1.2));'
            + '    bgmGain.gain.linearRampToValueAtTime(0.0001,totalDur);'
            + '  }'
            + '  return off.startRendering();'
            + '}'
            + 'function triggerDownloadBlob(blob,fileName){'
            + '  var u=origCreateObj(blob);'
            + '  var a=document.createElement("a");'
            + '  a.__msFixed=true;a.href=u;a.download=fileName;'
            + '  document.body.appendChild(a);origClick.call(a);document.body.removeChild(a);'
            + '  setTimeout(function(){try{origRevokeObj(u);}catch(_){}},8000);'
            + '}'
            + 'async function tryExportViaMediabunny(scenes){'
            + '  var api=getOfflineVideoApi();'
            + '  if(!api)return {ok:false,reason:"no_api"};'
            + '  if(typeof window.VideoEncoder!=="function"||typeof window.AudioEncoder!=="function")return {ok:false,reason:"no_webcodecs"};'
            + '  var MB;'
            + '  try{MB=await loadMediabunny();}catch(e){return {ok:false,reason:"cdn_fail",detail:(e&&e.message)||""};}'
            + '  var canvas=api.canvas;'
            + '  var w=(canvas.width||1280)&~1,h=(canvas.height||720)&~1;'
            + '  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;'
            + '  var fps=30,frameDur=1/fps;'
            + '  var maxEnd=0;'
            + '  scenes.forEach(function(sc){'
            + '    var e=Math.max(0,(Number(sc.start)||0)+0.2)+((sc.effDur)||0);'
            + '    if(e>maxEnd)maxEnd=e;'
            + '  });'
            + '  var totalDur=Math.max(Number(api.duration)||0,maxEnd+0.5);'
            + '  var vBitrate=w>=1920?12000000:(w>=1280?8000000:5000000);'
            + '  var vQual=MB.Quality?new MB.Quality({bitrate:vBitrate}):MB.QUALITY_HIGH;'
            + '  var aQual=MB.Quality?new MB.Quality({bitrate:128000}):MB.QUALITY_HIGH;'
            + '  var canV=false,canA=false;'
            + '  try{canV=await MB.canEncodeVideo("avc",{width:w,height:h,frameRate:fps,quality:vQual});}catch(_){}'
            + '  try{canA=await MB.canEncodeAudio("aac");}catch(_){}'
            + '  if(!canV||!canA)return {ok:false,reason:"codec_unsupported"};'
            + '  postDub({event:"recording",mode:"mediabunny",elapsed:0,total:+totalDur.toFixed(1)});'
            + '  var mixedBuf=await renderOfflineMixedAudio(scenes,totalDur);'
            + '  var output=new MB.Output({'
            + '    format:new MB.Mp4OutputFormat({fastStart:"in-memory"}),'
            + '    target:new MB.BufferTarget()'
            + '  });'
            + '  var videoSource=new MB.CanvasSource(canvas,{codec:"avc",quality:vQual,latencyMode:"quality"});'
            + '  output.addVideoTrack(videoSource,{frameRate:fps});'
            + '  var audioSource=new MB.AudioBufferSource({codec:"aac",quality:aQual});'
            + '  output.addAudioTrack(audioSource);'
            + '  await output.start();'
            + '  var posterT=Math.min(2.2,Math.max(0.5,totalDur*0.06));'
            + '  var totalFrames=Math.max(1,Math.ceil(totalDur*fps));'
            + '  var wallStart=performance.now(),lastYield=wallStart,sumRenderMs=0,sumEncMs=0;'
            + '  var pumpVideo=(async function(){'
            + '    for(var fi=0;fi<totalFrames;fi++){'
            + '      var t=Math.min(totalDur,fi*frameDur);'
            + '      var renderT=fi<3?posterT:t;'
            + '      var r0=performance.now();api.renderFrame(renderT);var r1=performance.now();sumRenderMs+=(r1-r0);'
            + '      api.renderFrame(t);'
            + '      await videoSource.add(t,frameDur,{keyFrame:fi%(fps*2)===0});'
            + '      if(fi%5===0||fi===totalFrames-1){'
            + '        postDub({event:"recording",mode:"mediabunny",elapsed:+t.toFixed(1),total:+totalDur.toFixed(1)});'
            + '        await new Promise(function(r){setTimeout(r,0);});'
            + '      }'
            + '    }'
            + '    videoSource.close();'
            + '  })();'
            + '  var pumpAudio=(async function(){'
            + '    await audioSource.add(mixedBuf);'
            + '    audioSource.close();'
            + '  })();'
            + '  await Promise.all([pumpVideo,pumpAudio]);'
            + '  await output.finalize();'
            + '  var mp4Buf=output.target.buffer;'
            + '  var baseTitle=String(document.title||"MiaoStar_Video").replace(/[\\\\/:*?"<>|\\s]+/g,"_").slice(0,48)||"MiaoStar_Video";'
            + '  triggerDownloadBlob(new Blob([mp4Buf],{type:"video/mp4"}),baseTitle+"_HD_dubbed.mp4");'
            + '  postDub({event:"done",mode:"mediabunny"});'
            + '  return {ok:true};'
            + '}'
            + 'function decodeAllScenes(rawScenes){'
            + '  var ctx=getMixCtx();'
            + '  if(!ctx)return Promise.reject(new Error("浏览器不支持 AudioContext"));'
            + '  return Promise.all(rawScenes.map(function(sc){'
            + '    if(!sc.arrayBuffer)return Promise.resolve(Object.assign({},sc,{buffer:null,actualDur:0,slotDur:Math.max(0.8,(sc.end-sc.start)-0.35),playRate:1,effDur:0,overflow:false,delta:0}));'
            + '    var copy=sc.arrayBuffer.slice(0);'
            + '    return ctx.decodeAudioData(copy).then(function(buf){'
            + '      var actual=buf.duration||0;'
            + '      var slot=Math.max(0.8,(sc.end-sc.start)-0.35);'
            + '      var ratio=slot>0?(actual/slot):1;'
            + '      var playRate=ratio>1?Math.min(1.18,ratio):1.0;'
            + '      var effDur=actual/playRate;'
            + '      return {index:sc.index,start:sc.start,end:sc.end,sceneTitle:sc.sceneTitle,text:sc.text,buffer:buf,actualDur:actual,slotDur:slot,playRate:playRate,effDur:effDur,overflow:effDur>slot+0.15,delta:+(effDur-slot).toFixed(2)};'
            + '    });'
            + '  }));'
            + '}'
            + 'function findExportButton(){'
            + '  var btns=Array.prototype.slice.call(document.querySelectorAll("button,a")).filter(function(b){'
            + '    if(b.disabled)return false;'
            + '    var st=window.getComputedStyle?window.getComputedStyle(b):null;'
            + '    if(st&&(st.display==="none"||st.visibility==="hidden"))return false;'
            + '    return true;'
            + '  });'
            + '  var getLbl=function(b){return((b.textContent||"")+" "+(b.title||"")+" "+(b.id||"")+" "+(b.className||""));};'
            + '  return btns.find(function(b){return /导出视频|录制视频|export\\s*video/i.test(getLbl(b));})'
            + '    ||btns.find(function(b){return /导出|录制|export|record/i.test(getLbl(b));})'
            + '    ||null;'
            + '}'
            + 'function startSchemeAFallback(){'
            + '  if(!OrigMR){postDub({event:"error",message:"当前浏览器不支持 MediaRecorder"});return;}'
            + '  clearArmTimer();'
            + '  dubState.armed=true;'
            + '  try{var mc=getMixCtx();if(mc&&mc.state==="suspended")mc.resume().catch(function(){});}catch(_){}'
            + '  var btn=findExportButton();'
            + '  if(btn){'
            + '    var bTxt=String(btn.textContent||btn.title||btn.id||"导出按钮").replace(/\\s+/g," ").trim().slice(0,20);'
            + '    postDub({event:"triggered",autoClicked:true,btnText:bTxt});'
            + '    dubState.armTimer=setTimeout(function(){'
            + '      if(dubState.armed)postDub({event:"triggered",autoClicked:false,btnText:bTxt,timeout:true});'
            + '    },2500);'
            + '    try{btn.click();}catch(err){'
            + '      clearArmTimer();'
            + '      postDub({event:"error",message:"点击「"+bTxt+"」异常："+((err&&err.message)||err)});'
            + '    }'
            + '  }else{'
            + '    postDub({event:"triggered",autoClicked:false});'
            + '  }'
            + '}'
            + 'window.addEventListener("message",function(e){'
            + '  var d=e.data;if(!d||!d.type)return;'
            + '  if(d.type==="MS_DUB_PREPARE"){'
            + '    decodeAllScenes(d.scenes||[]).then(function(list){'
            + '      dubState.scenes=list;'
            + '      var report=list.map(function(x){return{index:x.index,start:x.start,end:x.end,actualDur:+x.actualDur.toFixed(2),slotDur:+x.slotDur.toFixed(2),playRate:+x.playRate.toFixed(2),effDur:+(x.effDur||0).toFixed(2),overflow:!!x.overflow,delta:x.delta||0};});'
            + '      postDub({event:"prepared",reqId:d.reqId,report:report,hasOfflineApi:!!getOfflineVideoApi()});'
            + '    }).catch(function(err){'
            + '      postDub({event:"error",reqId:d.reqId,message:(err&&err.message)||"音频解码失败"});'
            + '    });'
            + '  }else if(d.type==="MS_DUB_ARM_AND_EXPORT"){'
            + '    if(!dubState.scenes.length){postDub({event:"error",message:"尚无已解码配音"});return;}'
            + '    if(getOfflineVideoApi()){'
            + '      postDub({event:"triggered",autoClicked:true,mode:"mediabunny",btnText:"WebCodecs 高速编码"});'
            + '      tryExportViaMediabunny(dubState.scenes).then(function(res){'
            + '        if(!res||!res.ok){'
            + '          console.warn("[MS Dub] Fallback to Scheme A:",res);'
            + '          startSchemeAFallback();'
            + '        }'
            + '      }).catch(function(err){'
            + '        console.warn("[MS Dub] Mediabunny failed, fallback to Scheme A:",err);'
            + '        startSchemeAFallback();'
            + '      });'
            + '    }else{'
            + '      startSchemeAFallback();'
            + '    }'
            + '  }else if(d.type==="MS_DUB_CANCEL"){'
            + '    dubState.armed=false;cleanupDubNodes();'
            + '    postDub({event:"cancelled"});'
            + '  }'
            + '});'
            + 'function scheduleDubTracks(ctx,origAudioTracks){'
            + '  cleanupDubNodes();'
            + '  var mixedDest=ctx.createMediaStreamDestination();'
            + '  var voiceGain=ctx.createGain();voiceGain.gain.value=1.0;'
            + '  voiceGain.connect(mixedDest);voiceGain.connect(ctx.destination);'
            + '  var bgmGain=null,bgmSrc=null;'
            + '  if(origAudioTracks&&origAudioTracks.length>0){'
            + '    try{'
            + '      bgmSrc=ctx.createMediaStreamSource(new MediaStream([origAudioTracks[0]]));'
            + '      bgmGain=ctx.createGain();bgmGain.gain.value=0.42;'
            + '      bgmSrc.connect(bgmGain);bgmGain.connect(mixedDest);'
            + '      dubState.bgmSrc=bgmSrc;dubState.bgmGain=bgmGain;'
            + '    }catch(err){console.warn("[MS Dub] BGM merge skipped:",err);}'
            + '  }'
            + '  dubState.voiceGain=voiceGain;dubState.mixedDest=mixedDest;'
            + '  var t0=ctx.currentTime,totalEnd=0;'
            + '  dubState.scenes.forEach(function(sc){'
            + '    if(!sc.buffer)return;'
            + '    var startOff=Math.max(0,(Number(sc.start)||0)+0.2);'
            + '    var src=ctx.createBufferSource();'
            + '    src.buffer=sc.buffer;src.playbackRate.value=sc.playRate||1.0;'
            + '    src.connect(voiceGain);'
            + '    var eff=(sc.buffer.duration||0)/(sc.playRate||1.0);'
            + '    src.start(t0+startOff);'
            + '    dubState.activeSources.push(src);'
            + '    if(startOff+eff>totalEnd)totalEnd=startOff+eff;'
            + '    if(bgmGain){'
            + '      try{'
            + '        var ds=t0+Math.max(0,startOff-0.12);'
            + '        bgmGain.gain.setTargetAtTime(0.14,ds,0.08);'
            + '        bgmGain.gain.setTargetAtTime(0.42,t0+startOff+eff+0.12,0.18);'
            + '      }catch(_){}'
            + '    }'
            + '  });'
            + '  return {mixedDest:mixedDest,totalEnd:totalEnd,t0:t0};'
            + '}'
            + 'function pickAvMime(){'
            + '  var cands=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];'
            + '  if(!OrigMR||!OrigMR.isTypeSupported)return "";'
            + '  for(var i=0;i<cands.length;i++){if(OrigMR.isTypeSupported(cands[i]))return cands[i];}'
            + '  return "";'
            + '}'
            + 'if(OrigMR){'
            + '  var PatchedMR=function(stream,opts){'
            + '    var useDub=dubState.armed&&dubState.scenes.length>0;'
            + '    var targetStream=stream,scheduled=null;'
            + '    var mrOpts=Object.assign({},opts||{});'
            + '    if(!mrOpts.videoBitsPerSecond||mrOpts.videoBitsPerSecond<8000000){mrOpts.videoBitsPerSecond=8000000;}'
            + '    if(useDub){'
            + '      clearArmTimer();'
            + '      try{'
            + '        var ctx=getMixCtx();'
            + '        if(ctx){'
            + '          if(ctx.state==="suspended")try{ctx.resume().catch(function(){});}catch(_){}'
            + '          var vTracks=(stream&&stream.getVideoTracks)?stream.getVideoTracks():[];'
            + '          var aTracks=(stream&&stream.getAudioTracks)?stream.getAudioTracks():[];'
            + '          if(!vTracks.length)throw new Error("未检测到视频轨 (captureStream)");'
            + '          scheduled=scheduleDubTracks(ctx,aTracks);'
            + '          targetStream=new MediaStream(vTracks.concat(scheduled.mixedDest.stream.getAudioTracks()));'
            + '        }'
            + '      }catch(err){'
            + '        postDub({event:"error",message:"混音初始化失败："+((err&&err.message)||err)});'
            + '        throw err;'
            + '      }'
            + '    }'
            + '    var mr;'
            + '    try{mr=new OrigMR(targetStream,mrOpts);}'
            + '    catch(err1){'
            + '      try{'
            + '        var avMime=pickAvMime();'
            + '        mr=avMime?new OrigMR(targetStream,{mimeType:avMime,videoBitsPerSecond:8000000}):new OrigMR(targetStream,{videoBitsPerSecond:8000000});'
            + '      }catch(err2){'
            + '        try{mr=new OrigMR(targetStream);}'
            + '        catch(err3){'
            + '          if(useDub){dubState.armed=false;cleanupDubNodes();postDub({event:"error",message:"MediaRecorder 初始化失败："+((err3&&err3.message)||err3)});}'
            + '          throw err3;'
            + '        }'
            + '      }'
            + '    }'
            + '    var origStart=mr.start.bind(mr),origStop=mr.stop.bind(mr);'
            + '    var t0=0;'
            + '    mr.start=function(){'
            + '      t0=performance.now();'
            + '      if(useDub){'
            + '        clearArmTimer();dubState.armed=false;'
            + '        var estDur=Math.max(1,(scheduled&&scheduled.totalEnd)||1);'
            + '        try{'
            + '          var r=origStart();'
            + '          postDub({event:"recording",mode:"mediarecorder",elapsed:0,total:estDur});'
            + '          dubState.progressTimer=setInterval(function(){'
            + '            var el=(performance.now()-t0)/1000;'
            + '            postDub({event:"recording",mode:"mediarecorder",elapsed:+el.toFixed(1),total:+estDur.toFixed(1)});'
            + '          },350);'
            + '          return r;'
            + '        }catch(err){'
            + '          cleanupDubNodes();'
            + '          postDub({event:"error",message:"录制启动失败："+((err&&err.message)||err)});'
            + '          throw err;'
            + '        }'
            + '      }'
            + '      return origStart();'
            + '    };'
            + '    mr.stop=function(){if(t0)lastDurMs=Math.max(1000,performance.now()-t0);return origStop();};'
            + '    mr.addEventListener("stop",function(){'
            + '      if(t0)lastDurMs=Math.max(1000,performance.now()-t0);'
            + '      if(useDub){cleanupDubNodes();postDub({event:"done",mode:"mediarecorder"});}'
            + '    });'
            + '    mr.addEventListener("error",function(ev){'
            + '      if(useDub){cleanupDubNodes();postDub({event:"error",message:"录制过程出错："+((ev&&ev.error&&ev.error.message)||"MediaRecorder error")});}'
            + '    });'
            + '    return mr;'
            + '  };'
            + '  PatchedMR.prototype=OrigMR.prototype;'
            + '  PatchedMR.isTypeSupported=OrigMR.isTypeSupported?OrigMR.isTypeSupported.bind(OrigMR):function(){return false;};'
            + '  window.MediaRecorder=PatchedMR;'
            + '}'
            + 'var origCreateObj=URL.createObjectURL.bind(URL);'
            + 'var origRevokeObj=URL.revokeObjectURL.bind(URL);'
            + 'URL.createObjectURL=function(obj){'
            + '  var u=origCreateObj(obj);'
            + '  if(obj&&obj instanceof Blob&&/webm/i.test(obj.type||"")){blobUrlMap.set(u,obj);}'
            + '  return u;'
            + '};'
            + 'URL.revokeObjectURL=function(u){'
            + '  setTimeout(function(){blobUrlMap.delete(u);},6000);'
            + '  return origRevokeObj(u);'
            + '};'
            + 'function readVint(b,p,keep){'
            + '  if(p>=b.length)return null;'
            + '  var f=b[p],len=1,m=0x80;'
            + '  while(len<=8&&!(f&m)){m>>=1;len++;}'
            + '  if(len>8||p+len>b.length)return null;'
            + '  var v=keep?f:(f&(m-1)),all1=true;'
            + '  if(!keep&&v!==(m-1))all1=false;'
            + '  for(var i=1;i<len;i++){if(!keep&&b[p+i]!==0xff)all1=false;v=v*256+b[p+i];}'
            + '  return{len:len,val:(!keep&&all1)?-1:v};'
            + '}'
            + 'function writeUint64Vint(n){'
            + '  var out=new Uint8Array(8);out[0]=0x01;'
            + '  var v=n;for(var i=7;i>=1;i--){out[i]=v&0xff;v=Math.floor(v/256);}'
            + '  return out;'
            + '}'
            + 'function fixWebmDuration(blob,durMs){'
            + '  return blob.arrayBuffer().then(function(ab){'
            + '    try{'
            + '      var b=new Uint8Array(ab);'
            + '      var ebmlId=readVint(b,0,true);if(!ebmlId||ebmlId.val!==0x1a45dfa3)return blob;'
            + '      var ebmlSz=readVint(b,ebmlId.len,false);if(!ebmlSz||ebmlSz.val<0)return blob;'
            + '      var p=ebmlId.len+ebmlSz.len+ebmlSz.val;'
            + '      var segId=readVint(b,p,true);if(!segId||segId.val!==0x18538067)return blob;'
            + '      var segSz=readVint(b,p+segId.len,false);if(!segSz)return blob;'
            + '      var segBodyStart=p+segId.len+segSz.len;'
            + '      var segBodyEnd=(segSz.val<0)?b.length:Math.min(b.length,segBodyStart+segSz.val);'
            + '      var c=segBodyStart,infoStart=-1,infoSzStart=0,infoSzLen=0,infoBodyStart=0,infoBodyEnd=0,hasSeekHead=false;'
            + '      while(c<segBodyEnd){'
            + '        var id=readVint(b,c,true);if(!id)break;'
            + '        var sz=readVint(b,c+id.len,false);if(!sz)break;'
            + '        var bStart=c+id.len+sz.len;'
            + '        var bEnd=(sz.val<0)?segBodyEnd:Math.min(segBodyEnd,bStart+sz.val);'
            + '        if(id.val===0x114d9b74)hasSeekHead=true;'
            + '        if(id.val===0x1549a966){infoStart=c;infoSzStart=c+id.len;infoSzLen=sz.len;infoBodyStart=bStart;infoBodyEnd=bEnd;break;}'
            + '        if(sz.val<0)break;c=bEnd;'
            + '      }'
            + '      if(infoStart<0)return blob;'
            + '      var scale=1000000,durPos=-1,durSz=0,ic=infoBodyStart;'
            + '      while(ic<infoBodyEnd){'
            + '        var iid=readVint(b,ic,true);if(!iid)break;'
            + '        var isz=readVint(b,ic+iid.len,false);if(!isz||isz.val<0)break;'
            + '        var ib=ic+iid.len+isz.len;'
            + '        if(iid.val===0x2ad7b1&&isz.val<=8){var sv=0;for(var k=0;k<isz.val;k++)sv=sv*256+b[ib+k];if(sv>0)scale=sv;}'
            + '        if(iid.val===0x4489){durPos=ib;durSz=isz.val;}'
            + '        ic=ib+isz.val;'
            + '      }'
            + '      var ticks=(durMs*1000000)/scale;'
            + '      if(durPos>=0&&(durSz===4||durSz===8)){'
            + '        var dv=new DataView(ab);'
            + '        var cur=(durSz===8)?dv.getFloat64(durPos,false):dv.getFloat32(durPos,false);'
            + '        if(cur>0&&isFinite(cur))return blob;'
            + '        if(durSz===8)dv.setFloat64(durPos,ticks,false);else dv.setFloat32(durPos,ticks,false);'
            + '        return new Blob([ab],{type:blob.type||"video/webm"});'
            + '      }'
            + '      if(hasSeekHead)return blob;'
            + '      var durElem=new Uint8Array(11);durElem[0]=0x44;durElem[1]=0x89;durElem[2]=0x88;'
            + '      new DataView(durElem.buffer).setFloat64(3,ticks,false);'
            + '      var oldInfoLen=infoBodyEnd-infoBodyStart;'
            + '      var newInfoVint=writeUint64Vint(oldInfoLen+11);'
            + '      var delta=11+(8-infoSzLen);'
            + '      if(segSz.val>=0){'
            + '        if(segSz.len!==8)return blob;'
            + '        var newSegVint=writeUint64Vint(segSz.val+delta);'
            + '        b.set(newSegVint,p+segId.len);'
            + '      }'
            + '      return new Blob([b.subarray(0,infoSzStart),newInfoVint,b.subarray(infoBodyStart,infoBodyEnd),durElem,b.subarray(infoBodyEnd)],{type:blob.type||"video/webm"});'
            + '    }catch(e){return blob;}'
            + '  });'
            + '}'
            + 'var origClick=HTMLAnchorElement.prototype.click;'
            + 'HTMLAnchorElement.prototype.click=function(){'
            + '  var a=this,href=a.getAttribute("href")||"";'
            + '  if(a.download&&blobUrlMap.has(href)&&!a.__msFixed){'
            + '    var rawBlob=blobUrlMap.get(href);'
            + '    var dur=lastDurMs||1000;'
            + '    fixWebmDuration(rawBlob,dur).then(function(fixedBlob){'
            + '      var fixedUrl=origCreateObj(fixedBlob);'
            + '      a.__msFixed=true;a.href=fixedUrl;'
            + '      origClick.call(a);'
            + '      setTimeout(function(){try{origRevokeObj(fixedUrl);}catch(_){}},5000);'
            + '    });'
            + '    return;'
            + '  }'
            + '  return origClick.apply(a,arguments);'
            + '};'
            + '})();<\/script>';
    }

    function injectDarkScrollbarPatch(htmlStr, format) {
        let html = String(htmlStr || '');
        if (!html) return '';
        const extraLayout = format === 'video'
            ? 'html,body{box-sizing:border-box;max-width:100%;overflow-x:hidden;}'
            : 'html,body{box-sizing:border-box;max-width:100%;}';
        const patch = '<style>'
            + ':root{color-scheme:dark;}'
            + extraLayout
            + '*{scrollbar-width:thin;scrollbar-color:rgba(139,152,165,.30) transparent;}'
            + '::-webkit-scrollbar{width:5px;height:5px;}'
            + '::-webkit-scrollbar-track{background:transparent;}'
            + '::-webkit-scrollbar-thumb{background:rgba(139,152,165,.30);border-radius:999px;}'
            + '::-webkit-scrollbar-thumb:hover{background:rgba(0,229,255,.55);}'
            + '</style>';
        if (/<\/head>/i.test(html)) {
            html = html.replace(/<\/head>/i, patch + '</head>');
        } else if (/<body[^>]*>/i.test(html)) {
            html = html.replace(/<body([^>]*)>/i, patch + '<body$1>');
        } else {
            html = patch + html;
        }

        if (format === 'video') {
            const videoFix = buildVideoSeekableFixScript();
            if (/<head[^>]*>/i.test(html)) {
                html = html.replace(/<head([^>]*)>/i, '<head$1>' + videoFix);
            } else {
                html = videoFix + html;
            }
        }
        return html;
    }
    
    function extractJsonPayload(rawInput) {
        let text = String(rawInput || '').trim();
        if (!text) return null;
        const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
        if (fenceMatch && fenceMatch[1]) text = fenceMatch[1].trim();
        const firstBrace = text.indexOf('{');
        const lastBrace = text.lastIndexOf('}');
        if (firstBrace >= 0 && lastBrace > firstBrace) {
            try { return JSON.parse(text.slice(firstBrace, lastBrace + 1)); } catch (e) {}
        }
        try { return JSON.parse(text); } catch (e) { return null; }
    }


    // --------------------------------------------------------
    // 原文朗读：文本清洗与切片 + 自动生成播放器剧本 JSON
    // --------------------------------------------------------
    function cleanTextForMiaoStarTTS(rawText) {
        let s = String(rawText || '').replace(/\r\n?/g, '\n');
        // 若存在全局源头净化工具，先走一遍（清理 favicon / 来源+2 / 纯域名引用块）
        if (window.NorthStarTextUtils && typeof window.NorthStarTextUtils.sanitizeRawMarkdown === 'function') {
            s = window.NorthStarTextUtils.sanitizeRawMarkdown(s);
        }

        const isImgOrFav = (u) => {
            const url = String(u || '').trim().replace(/\\&/g, '&');
            return /^data:image\//i.test(url)
                || /^https?:\/\/(?:www\.)?google\.com\/s2\/favicons/i.test(url)
                || /\.(?:png|jpe?g|webp|gif|avif|bmp|svg)(?:[?#].*)?$/i.test(url)
                || /^https?:\/\/images\.openai\.com\/static-rsc/i.test(url)
                || /[?&]purpose=(?:inline|fullsize)\b/i.test(url);
        };

        return s
            .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
            .replace(/<img\b[^>]*>/gi, ' ')
            .replace(/```[\s\S]*?```/g, ' ')
            .replace(/\$\$[\s\S]*?\$\$/g, ' ')
            .replace(/\$(?!\s)[^\s$\n\u4e00-\u9fff，。；：、](?:[^$\n\u4e00-\u9fff，。；：、]{0,78}[^\s$\n\u4e00-\u9fff，。；：、])?\$(?![\dA-Za-z])/g, ' ')
            // 兼容 URL 含一层圆括号的 Markdown 图片，整块删除
            .replace(/!\[[^\]]*\]\((?:[^\s()<>]+|\([^\s()<>]*\))+\)/g, ' ')
            // 兜底：无 '!' 的图片/小图标超链接整段删除，不读背后标题；普通超链接仅留文字
            .replace(/\[([^\]]*)\]\(((?:https?:\/\/|data:image\/)(?:[^\s()<>]+|\([^\s()<>]*\))+)\)/gi, (_, txt, url) => {
                if (isImgOrFav(url)) return ' ';
                return txt || ' ';
            })
            .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
            .replace(/`([^`]+)`/g, '$1')
            .replace(/\|/g, '，')
            .replace(/^[\s:：\-]+$/gm, ' ')
            .replace(/[#>*_~]+/g, ' ')
            .replace(/https?:\/\/\S+/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function splitTextForMiaoStarTTS(rawText, maxLen = 140) {
        const clean = cleanTextForMiaoStarTTS(rawText);
        if (!clean) return [];
        const parts = clean.match(/[^。！？.!?;；\n]+[。！？.!?;；]?/g) || [clean];
        const chunks = [];
        let buf = '';
        for (const seg of parts) {
            if ((buf + seg).length > maxLen && buf) {
                chunks.push(buf.trim());
                buf = seg;
            } else {
                buf += seg;
            }
        }
        if (buf.trim()) chunks.push(buf.trim());
        return chunks;
    }

    function buildOriginalAudioScript(ctx) {
        const c = ctx || {};
        const leader = c.leaderInfo || {};
        const htmlMode = typeof isHtmlReportMode === 'function'
            ? isHtmlReportMode(c)
            : !!(c.sourceType === 'html' || c.htmlContent || c.htmlUrl || c.reportTitle || (!c.question && !leader.name));

        const segments = [];

        if (htmlMode) {
            const masterName = c.subjectName || c.categoryLabel || '报告播报';
            let reportTitle = c.reportTitle || c.fileName || masterName;

            if (c.htmlContent) {
                try {
                    const doc = new DOMParser().parseFromString(String(c.htmlContent), 'text/html');
                    const docTitle = (doc.querySelector('title')?.textContent || '').trim();
                    if (!c.reportTitle && docTitle) reportTitle = docTitle;

                    // ⭐ 优先检测 JS 数据驱动型 HTML（如 道德经81章 / 自由体系15篇）
                    const scriptBlocks = typeof extractScriptDataArrays === 'function' ? extractScriptDataArrays(doc) : [];
                    if (scriptBlocks.length > 0) {
                        scriptBlocks.forEach(block => {
                            block.items.forEach(it => {
                                const cue = (it.heading || reportTitle).slice(0, 28);
                                it.lines.forEach((line, lIdx) => {
                                    const cleanLine = line.replace(/^##\s*/, '');
                                    splitTextForMiaoStarTTS(cleanLine).forEach(chunk => {
                                        segments.push({
                                            speaker: masterName,
                                            role: 'master',
                                            rate: 1.0,
                                            pauseMs: lIdx === 0 ? 360 : 260,
                                            visualCue: cue,
                                            text: chunk
                                        });
                                    });
                                });
                            });
                        });
                    }

                    // ⭐ 若非数据驱动型，则按块级/行内混合 DOM 结构完整提取（兼容 Tailwind 卡片/div/span/strong 排版）
                    if (segments.length === 0 && doc.body) {
                        doc.body.querySelectorAll('script, style, noscript, svg, iframe, button, template, nav, #mobileMenu, [aria-hidden="true"]').forEach(n => n.remove());

                        const BLOCK_TAGS = new Set([
                            'ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DD', 'DETAILS', 'DIALOG',
                            'DIV', 'DL', 'DT', 'FIELDSET', 'FIGCAPTION', 'FIGURE', 'FOOTER', 'FORM',
                            'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HGROUP', 'HR', 'LI',
                            'MAIN', 'NAV', 'OL', 'P', 'PRE', 'SECTION', 'SUMMARY', 'TABLE', 'TR', 'UL'
                        ]);

                        let curHeading = reportTitle;

                        const pushChunks = (rawStr, pauseMs, cue) => {
                            splitTextForMiaoStarTTS(rawStr).forEach(chunk => {
                                segments.push({
                                    speaker: masterName,
                                    role: 'master',
                                    rate: 1.0,
                                    pauseMs: pauseMs,
                                    visualCue: cue,
                                    text: chunk
                                });
                            });
                        };

                        const isFlexOrGridEl = (el) => {
                            const cls = typeof el.className === 'string' ? el.className : '';
                            return /(?:^|\s)(?:[a-z]+:)?(?:inline-)?(?:flex|grid)(?:\s|$)/.test(cls);
                        };

                        const collectInlineText = (nodes, isFlexOrGrid) => {
                            let out = '';
                            for (const n of nodes) {
                                if (n.nodeType === 3) {
                                    const raw = n.nodeValue || '';
                                    if (!raw.trim()) {
                                        if (!isFlexOrGrid && out && !/\s$/.test(out)) out += ' ';
                                        continue;
                                    }
                                    out += raw.replace(/\s+/g, ' ');
                                } else if (n.nodeType === 1) {
                                    if (n.tagName === 'BR') {
                                        if (out && !/[，。！？.!?;；,、：:\s]$/.test(out)) out += '，';
                                        else if (out && !/\s$/.test(out)) out += ' ';
                                        continue;
                                    }
                                    const t = (n.textContent || '').replace(/\s+/g, ' ').trim();
                                    if (!t) continue;
                                    if (out) {
                                        const prevTrim = out.trimEnd();
                                        const lastCh = prevTrim.slice(-1);
                                        const firstCh = t[0];
                                        const hasPunct = /[，。！？.!?;；,、：:（(\[【]/.test(lastCh) || /[，。！？.!?;；,、：:）)\]】]/.test(firstCh);
                                        if (isFlexOrGrid && !hasPunct) {
                                            out = prevTrim + '，';
                                        } else if (!hasPunct && !/\s$/.test(out) && /[A-Za-z0-9]$/.test(lastCh) && /^[A-Za-z0-9]/.test(firstCh)) {
                                            out += ' ';
                                        }
                                    }
                                    out += t;
                                }
                            }
                            return out.trim();
                        };

                        const walkElement = (el) => {
                            if (!el || el.nodeType !== 1) return;
                            const tag = el.tagName;
                            if (tag === 'PRE') return;

                            const styleAttr = (el.getAttribute('style') || '').replace(/\s+/g, '').toLowerCase();
                            if (el.hasAttribute('hidden') || styleAttr.includes('display:none')) return;

                            if (/^H[1-6]$/.test(tag)) {
                                const hTxt = cleanTextForMiaoStarTTS(collectInlineText(Array.from(el.childNodes), isFlexOrGridEl(el)));
                                if (hTxt) {
                                    curHeading = hTxt.slice(0, 28);
                                    pushChunks(hTxt, 360, curHeading);
                                }
                                return;
                            }

                            if (tag === 'TR') {
                                const rowTxt = Array.from(el.querySelectorAll('th, td'))
                                    .map(td => td.textContent.replace(/\s+/g, ' ').trim())
                                    .filter(Boolean)
                                    .join('，');
                                if (rowTxt) pushChunks(rowTxt, 260, curHeading);
                                return;
                            }

                            const isFlexOrGrid = isFlexOrGridEl(el);
                            let inlineBuf = [];

                            const flushInline = () => {
                                if (!inlineBuf.length) return;
                                const txt = collectInlineText(inlineBuf, isFlexOrGrid);
                                inlineBuf = [];
                                if (txt) {
                                    const pause = txt.length <= 16 ? 180 : 260;
                                    pushChunks(txt, pause, curHeading);
                                }
                            };

                            for (const child of Array.from(el.childNodes)) {
                                if (child.nodeType === 1 && BLOCK_TAGS.has(child.tagName)) {
                                    if (!child.textContent || !child.textContent.trim()) continue;
                                    flushInline();
                                    walkElement(child);
                                } else {
                                    inlineBuf.push(child);
                                }
                            }
                            flushInline();
                        };

                        walkElement(doc.body);
                    }
                } catch (e) {}
            }

            // 若无 htmlContent 或 DOM 未提取到段落，兜底使用 answer 文本
            if (segments.length === 0 && c.answer) {
                splitTextForMiaoStarTTS(c.answer).forEach(chunk => {
                    segments.push({
                        speaker: masterName,
                        role: 'master',
                        rate: 1.0,
                        pauseMs: 260,
                        visualCue: reportTitle.slice(0, 28),
                        text: chunk
                    });
                });
            }

            return {
                title: reportTitle + ' · 原文朗读',
                subtitle: [c.categoryLabel, c.dateStr].filter(Boolean).join(' · ') || 'HTML 报告原文朗读',
                bgmMood: 'cosmos',
                isOriginalMode: true,
                hideHostVoice: true,
                masterLabel: '大师声线:',
                segments
            };
        }

        // 问答对话模式：先用户声线读提问，再大师声线读回答
        const masterName = leader.name || 'Miao Star';
        const qChunks = splitTextForMiaoStarTTS(c.question || '');
        qChunks.forEach((chunk, idx) => {
            segments.push({
                speaker: '用户提问',
                role: 'host',
                rate: 1.0,
                pauseMs: idx === qChunks.length - 1 ? 550 : 240,
                visualCue: '用户提问',
                text: chunk
            });
        });

        const aChunks = splitTextForMiaoStarTTS(c.answer || '');
        aChunks.forEach(chunk => {
            segments.push({
                speaker: masterName,
                role: 'master',
                rate: 1.0,
                pauseMs: 260,
                visualCue: masterName + ' · 原文解答',
                text: chunk
            });
        });

        return {
            title: masterName + ' · 对话原文朗读',
            subtitle: String(c.question || '').replace(/\s+/g, ' ').slice(0, 60),
            bgmMood: 'cosmos',
            isOriginalMode: true,
            hideHostVoice: qChunks.length === 0,
            hostLabel: '用户声线:',
            masterLabel: '大师声线:',
            syncCanvasUserVoice: true,
            segments
        };
    }


    function isVideoNarrationStyle() {
        return activeFormat === 'video' && els.styleSelect && els.styleSelect.value === 'narration';
    }

    function getCurrentCacheSlot() {
        return isVideoNarrationStyle() ? 'video_narration' : activeFormat;
    }

    function getStoredVideoHtml() {
        if (activeFormat === 'video' && !isVideoNarrationStyle() && els.codeInput) {
            const cur = els.codeInput.value.trim();
            if (cur) return extractHtmlDocument(cur) || cur;
        }
        const cached = nodeDraftCache.get(getCacheKey('video')) || '';
        return extractHtmlDocument(cached) || cached.trim();
    }

    function buildVideoNarrationPrompt(videoHtml, ctx) {
        const leader = (ctx && ctx.leaderInfo) || {};
        const name = leader.name || 'Miao Star';
        const question = (ctx && ctx.question) || '';
        const answer = (ctx && ctx.answer) || '';

        // 适度压缩多余空行，完整保留视频 HTML 中的 SCENES 时间轴与画面元素
        let compactHtml = String(videoHtml || '').replace(/\n{3,}/g, '\n\n').trim();
        if (compactHtml.length > 36000) {
            compactHtml = compactHtml.slice(0, 36000) + '\n<!-- truncated -->';
        }

        return [
            '# 角色与任务：视频分镜解说词导演',
            '下方是一段已经生成好的 **HTML5 Canvas 视频页面源码**。请你先精确解析源码里的每个分镜（起止时间 `start` / `end`、画面主标题、核心要点、视觉动效），再结合原始对话内容，为每个分镜创作严格卡点、口语化、有感染力的解说台词。',
            '',
            '【原始对话背景】',
            '- 对话人物：' + name,
            '- 用户提问：' + question,
            '- 核心回答摘要：' + String(answer).slice(0, 1200),
            '',
            '## 创作铁律（先画面后配音的时间对齐标准）',
            '1. **严格按分镜时间预算控字数**：',
            '   - 先算出每个分镜的可用时长 `slotSec = end - start`；',
            '   - 预留 `0.8 ~ 1.2` 秒的转场呼吸间隙，中文按 **`3.8 ~ 4.2 字/秒`**（英文按 `2.2 ~ 2.5 词/秒`）计算每镜字数上限，**宁少勿超**，确保不穿帮；',
            '2. **画口互补（不念 PPT）**：',
            '   - 画面上已经有的标题和短词不要机械照念，台词要负责讲清楚“为什么、因果故事、思维转折”，与画面形成互补；',
            '3. **纯净口语（适配阅读与语音朗读）**：',
            '   - `text` 字段内**严禁出现 `**`、`#`、`*`、反引号等 Markdown 符号**，长难句拆成自然短句；',
            '4. **严格输出纯正 JSON**（允许包裹在 ```json ``` 中，不要其他解释）：',
            '```json',
            '{',
            '  "title": "视频解说台词标题",',
            '  "speaker": "主讲人或大师名",',
            '  "totalDuration": 45,',
            '  "summary": "一句话概括整条视频的叙事主线",',
            '  "scenes": [',
            '    {',
            '      "index": 1,',
            '      "start": 0,',
            '      "end": 11,',
            '      "sceneTitle": "从HTML源码提取的该分镜画面标题",',
            '      "visualSummary": "该分镜画面上的图形或视觉要素简述",',
            '      "pauseMs": 450,',
            '      "rate": 1.0,',
            '      "text": "严格卡在时间预算内的纯口语解说台词"',
            '    }',
            '  ]',
            '}',
            '```',
            '',
            '========================================',
            '【待配音的视频 HTML 源码】',
            compactHtml
        ].join('\n');
    }

    // --------------------------------------------------------
    // 分镜台词浏览器阅读 & 试听网页生成器（可对照原视频）
    // --------------------------------------------------------
    function buildNarrationReaderHtml(scriptObj, sourceVideoHtml, ctx) {
        const rawList = Array.isArray(scriptObj.scenes) ? scriptObj.scenes
            : (Array.isArray(scriptObj.segments) ? scriptObj.segments : []);
        const normalized = rawList.map((s, i) => ({
            index: s.index || (i + 1),
            start: Number(s.start) || 0,
            end: Number(s.end) || 0,
            sceneTitle: s.sceneTitle || s.visualCue || ('分镜 ' + (i + 1)),
            visualSummary: s.visualSummary || '',
            pauseMs: Number(s.pauseMs) || 450,
            rate: Number(s.rate) || 1.0,
            text: String(s.text || s.narration || '').trim()
        }));

        const payload = {
            title: scriptObj.title || '视频分镜解说台词',
            speaker: scriptObj.speaker || ((ctx && ctx.leaderInfo && ctx.leaderInfo.name) || 'North Star'),
            totalDuration: Number(scriptObj.totalDuration) || (normalized.length ? normalized[normalized.length - 1].end : 0),
            summary: scriptObj.summary || '',
            scenes: normalized
        };

        const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
        const safeCloudVoices = JSON.stringify(CLOUD_TTS_VOICES).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
        const safeVideoAttr = sourceVideoHtml
            ? JSON.stringify(sourceVideoHtml).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
            : '""';

        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(payload.title)}</title>
<style>
  :root{color-scheme:dark;}
  *{box-sizing:border-box;margin:0;padding:0;scrollbar-width:thin;scrollbar-color:rgba(139,152,165,.30) transparent;}
  ::-webkit-scrollbar{width:5px;height:5px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:rgba(139,152,165,.30);border-radius:999px;}
  ::-webkit-scrollbar-thumb:hover{background:rgba(0,229,255,.55);}
  body{height:100vh;display:flex;flex-direction:column;background:radial-gradient(circle at 18% 15%,#132033 0%,#0b111e 60%,#060911 100%);color:#e7e9ea;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden;}
  .nr-top{padding:12px 18px;border-bottom:1px solid rgba(197,160,89,.24);background:rgba(11,17,30,.85);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;flex-shrink:0;}
  .nr-title{font-size:15.5px;font-weight:700;color:#FFD700;}
  .nr-summary{font-size:12px;color:#8b98a5;margin-top:3px;line-height:1.45;}
  .nr-top-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
  .nr-pill{font-size:11.5px;padding:3px 9px;border-radius:999px;border:1px solid rgba(0,229,255,.35);color:#00E5FF;background:rgba(0,229,255,.08);}
  .nr-dub-bar{display:none;padding:10px 18px;background:rgba(15,25,40,.95);border-bottom:1px solid rgba(197,160,89,.35);flex-direction:column;gap:8px;flex-shrink:0;}
  .nr-dub-bar.is-open{display:flex;}
  .nr-dub-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
  .nr-dub-status{font-size:12.5px;color:#00E5FF;font-weight:600;}
  .nr-dub-chips{display:flex;flex-wrap:wrap;gap:6px;}
  .nr-dub-chip{font-size:11px;padding:2px 8px;border-radius:6px;border:1px solid rgba(0,186,124,.4);color:#00ba7c;background:rgba(0,186,124,.10);}
  .nr-dub-chip.is-fit{border-color:rgba(0,229,255,.4);color:#00E5FF;background:rgba(0,229,255,.10);}
  .nr-dub-chip.is-over{border-color:rgba(245,158,11,.5);color:#f59e0b;background:rgba(245,158,11,.12);}
  .nr-main{flex:1;min-height:0;display:flex;overflow:hidden;}
  .nr-video-pane{display:none;width:48%;border-right:1px solid rgba(56,68,77,.7);background:#05080f;flex-shrink:0;}
  .nr-video-pane.is-open{display:block;}
  .nr-video-pane iframe{width:100%;height:100%;border:none;}
  @media(max-width:780px){.nr-main{flex-direction:column;}.nr-video-pane{width:100%;height:240px;border-right:none;border-bottom:1px solid rgba(56,68,77,.7);}}
  .nr-list{flex:1;overflow-y:auto;padding:16px 20px;display:flex;flex-direction:column;gap:12px;}
  .nr-card{max-width:860px;width:100%;margin:0 auto;padding:14px 16px;border-radius:12px;border:1px solid rgba(56,68,77,.65);background:rgba(22,32,46,.62);cursor:pointer;transition:all .18s ease;}
  .nr-card:hover{border-color:rgba(0,229,255,.45);background:rgba(26,38,54,.85);}
  .nr-card.is-active{border-color:#00E5FF;background:rgba(0,229,255,.09);box-shadow:0 0 22px rgba(0,229,255,.12);}
  .nr-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;}
  .nr-card-left{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
  .nr-idx{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:6px;background:rgba(197,160,89,.18);color:#FFD700;border:1px solid rgba(197,160,89,.35);}
  .nr-time{font-size:12px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;color:#00E5FF;}
  .nr-scene-title{font-size:13.5px;font-weight:700;color:#fff;}
  .nr-budget{font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid rgba(0,186,124,.4);color:#00ba7c;background:rgba(0,186,124,.10);}
  .nr-budget.is-tight{border-color:rgba(245,158,11,.45);color:#f59e0b;background:rgba(245,158,11,.10);}
  .nr-visual{font-size:12px;color:#8b98a5;margin-bottom:8px;padding-left:8px;border-left:2px solid rgba(197,160,89,.45);}
  .nr-text{font-size:15px;line-height:1.8;color:#f0f3f6;letter-spacing:.2px;}
  .nr-controls{padding:9px 18px;background:rgba(11,17,30,.95);border-top:1px solid rgba(56,68,77,.7);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;flex-shrink:0;}
  .nr-btns{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
  .nr-btn{appearance:none;border:1px solid #38444d;background:#16202a;color:#e7e9ea;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:600;cursor:pointer;transition:all .15s;}
  .nr-btn:hover{border-color:#00E5FF;color:#00E5FF;}
  .nr-btn:disabled{opacity:.5;cursor:not-allowed;}
  .nr-btn-main{background:linear-gradient(135deg,#00c6ff,#0072ff);border:none;color:#fff;padding:6px 15px;}
  .nr-btn-main:hover{opacity:.92;color:#fff;}
  .nr-btn-gold{background:linear-gradient(135deg,#c5a059,#9a7635);border:none;color:#0b111e;font-weight:700;padding:6px 12px;}
  .nr-btn-gold:hover{opacity:.92;color:#0b111e;}
  .nr-select{background:#0f1419;color:#e7e9ea;border:1px solid #38444d;border-radius:6px;padding:4px 8px;font-size:12px;max-width:230px;outline:none;}
  .nr-status{font-size:12px;color:#8b98a5;max-width:260px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .nr-cfg-overlay{display:none;position:fixed;inset:0;z-index:99;background:rgba(4,8,16,.75);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:16px;}
  .nr-cfg-overlay.is-open{display:flex;}
  .nr-cfg-box{width:100%;max-width:420px;background:#131c2b;border:1px solid rgba(197,160,89,.45);border-radius:12px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.75);}
  .nr-cfg-head{padding:11px 15px;border-bottom:1px solid #263241;display:flex;align-items:center;justify-content:space-between;font-weight:700;color:#FFD700;font-size:14px;}
  .nr-cfg-body{padding:13px 15px;display:flex;flex-direction:column;gap:10px;font-size:12.5px;}
  .nr-cfg-inp{width:100%;background:#0b111e;color:#e7e9ea;border:1px solid #38444d;border-radius:7px;padding:7px 9px;font-size:12.5px;outline:none;}
  .nr-cfg-inp:focus{border-color:#00E5FF;}
  .nr-cfg-secret{-webkit-text-security:disc;text-security:disc;}
  .nr-cfg-foot{padding:9px 15px;border-top:1px solid #263241;display:flex;justify-content:flex-end;gap:8px;}
</style>
</head>
<body>
  <div class="nr-top">
    <div>
      <div class="nr-title" id="nrTitle"></div>
      <div class="nr-summary" id="nrSummary"></div>
    </div>
    <div class="nr-top-right">
      <span class="nr-pill" id="nrMeta"></span>
      ${sourceVideoHtml ? '<button class="nr-btn" id="btnToggleVideo">🎬 对照原视频</button>' : ''}
      ${sourceVideoHtml ? '<button class="nr-btn nr-btn-gold" id="btnDubExport">🎞 合成配音视频</button>' : ''}
    </div>
  </div>
  ${sourceVideoHtml ? '<div class="nr-dub-bar" id="nrDubBar"><div class="nr-dub-row"><span class="nr-dub-status" id="nrDubStatus">准备合成各分镜配音...</span><div class="nr-btns"><button class="nr-btn nr-btn-gold" id="btnDubStart" style="display:none;">▶ 开始录制导出</button><button class="nr-btn" id="btnDubClose">✕ 关闭</button></div></div><div class="nr-dub-chips" id="nrDubChips"></div></div>' : ''}
  <div class="nr-main">
    ${sourceVideoHtml ? '<div class="nr-video-pane" id="nrVideoPane"><iframe id="nrVideoFrame" sandbox="allow-scripts allow-same-origin allow-downloads allow-popups"></iframe></div>' : ''}
    <div class="nr-list" id="nrList"></div>
  </div>
  <div class="nr-controls">
    <div class="nr-btns">
      <button class="nr-btn nr-btn-main" id="btnPlay">▶ 试听</button>
      <button class="nr-btn" id="btnPrev">⏮ 上一镜</button>
      <button class="nr-btn" id="btnNext">⏭ 下一镜</button>
      <select class="nr-select" id="voiceSel" title="朗读声线"></select>
      <button class="nr-btn" id="btnTtsCfg" title="配置云端语音或切换浏览器原生">⚙</button>
    </div>
    <div class="nr-btns">
      <span class="nr-status" id="nrProgress">0 / 0</span>
      <select class="nr-select" id="speedSel" title="语速" style="width:auto;">
        <option value="0.9">0.9x</option>
        <option value="1" selected>1.0x</option>
        <option value="1.15">1.15x</option>
        <option value="1.3">1.3x</option>
      </select>
    </div>
  </div>

  <div class="nr-cfg-overlay" id="nrCfgOverlay">
    <div class="nr-cfg-box">
      <div class="nr-cfg-head">
        <span>🎙️ 语音引擎设置</span>
        <button class="nr-btn" id="cfgClose" style="padding:2px 8px;">×</button>
      </div>
      <div class="nr-cfg-body">
        <div>
          <div style="margin-bottom:4px;color:#dbe2e8;font-weight:600;">语音模式</div>
          <select class="nr-cfg-inp" id="cfgEngine">
            <option value="cloud">☁️ 云端神经语音 (/v1/audio/speech)</option>
            <option value="browser">💻 浏览器原生 (speechSynthesis)</option>
          </select>
        </div>
        <div id="cfgCloudWrap" style="display:flex;flex-direction:column;gap:9px;">
          <div>
            <div style="margin-bottom:4px;color:#dbe2e8;font-weight:600;">接入点 URL</div>
            <input type="text" class="nr-cfg-inp" id="cfgEndpoint" autocomplete="off" placeholder="${DEFAULT_TTS_ENDPOINT}" />
          </div>
          <div>
            <div style="margin-bottom:4px;color:#dbe2e8;font-weight:600;">API Key</div>
            <input type="text" class="nr-cfg-inp nr-cfg-secret" id="cfgKey" autocomplete="one-time-code" spellcheck="false" data-lpignore="true" placeholder="输入 API_KEY..." />
          </div>
        </div>
      </div>
      <div class="nr-cfg-foot">
        <button class="nr-btn" id="cfgCancel">取消</button>
        <button class="nr-btn nr-btn-main" id="cfgSave">保存</button>
      </div>
    </div>
  </div>
<script>
(function(){
  var DATA = ${safeJson};
  var CLOUD_VOICES = ${safeCloudVoices};
  var DEFAULT_EP = ${JSON.stringify(DEFAULT_TTS_ENDPOINT)};
  var TTS_KEY = ${JSON.stringify(TTS_CONFIG_KEY)};
  var VIDEO_HTML = ${safeVideoAttr};
  var scenes = DATA.scenes || [];

  document.getElementById('nrTitle').textContent = DATA.title || '视频分镜台词';
  document.getElementById('nrSummary').textContent = DATA.summary || '';
  document.getElementById('nrMeta').textContent = (DATA.speaker || 'North Star') + ' · ' + scenes.length + ' 镜 / ' + (DATA.totalDuration || 0) + 's';

  function fmtSec(sec) {
    var s = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function normEp(raw) {
    var u = String(raw || '').trim();
    if (!u) return DEFAULT_EP;
    if (!/^https?:\\/\\//i.test(u)) u = 'https://' + u;
    u = u.replace(/\\/+$/, '');
    if (!/\\/v1\\/audio\\/speech$/i.test(u)) u += '/v1/audio/speech';
    return u;
  }

  function readCfg() {
    try {
      var raw = localStorage.getItem(TTS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        return {
          engine: o.engine === 'browser' ? 'browser' : 'cloud',
          endpoint: normEp(o.endpoint || DEFAULT_EP),
          apiKey: String(o.apiKey || ''),
          voice: String(o.voice || 'zh-CN-YunxiNeural')
        };
      }
    } catch(e){}
    return { engine: 'cloud', endpoint: DEFAULT_EP, apiKey: '', voice: 'zh-CN-YunxiNeural' };
  }

  function writeCfg(cfg) {
    try { localStorage.setItem(TTS_KEY, JSON.stringify(cfg)); } catch(e){}
  }

  var listEl = document.getElementById('nrList');
  var btnPlay = document.getElementById('btnPlay');
  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  var voiceSel = document.getElementById('voiceSel');
  var speedSel = document.getElementById('speedSel');
  var progressEl = document.getElementById('nrProgress');

  var curIdx = 0, isPlaying = false, playToken = 0, timer = null;
  var curAudio = null, sortedBrowserVoices = [];
  var audioBlobCache = new Map();
  var audioUrlCache = new Map();

  scenes.forEach(function(sc, i){
    var winSec = Math.max(1, (sc.end - sc.start) || 8);
    var textLen = (sc.text || '').length;
    var estSec = +(textLen / 4.0).toFixed(1);
    var isTight = estSec > Math.max(1, winSec - 0.5);

    var card = document.createElement('div');
    card.className = 'nr-card';
    card.innerHTML = '<div class="nr-card-head">'
      + '<div class="nr-card-left">'
      + '  <span class="nr-idx">分镜 #' + sc.index + '</span>'
      + '  <span class="nr-time">' + fmtSec(sc.start) + ' → ' + fmtSec(sc.end) + ' (' + winSec + 's)</span>'
      + '  <span class="nr-scene-title"></span>'
      + '</div>'
      + '<span class="nr-budget ' + (isTight ? 'is-tight' : '') + '">' + textLen + ' 字 · 约 ' + estSec + 's / ' + winSec + 's ' + (isTight ? '⚠ 略紧凑' : '✓ 适中') + '</span>'
      + '</div>'
      + (sc.visualSummary ? '<div class="nr-visual"></div>' : '')
      + '<div class="nr-text"></div>';

    card.querySelector('.nr-scene-title').textContent = sc.sceneTitle || '';
    if (sc.visualSummary) card.querySelector('.nr-visual').textContent = '画面：' + sc.visualSummary;
    card.querySelector('.nr-text').textContent = sc.text || '';
    card.addEventListener('click', function(){ playFrom(i); });
    listEl.appendChild(card);
  });

  var toggleVideoBtn = document.getElementById('btnToggleVideo');
  var videoPane = document.getElementById('nrVideoPane');
  var videoFrame = document.getElementById('nrVideoFrame');
  var videoLoaded = false;

  function ensureVideoFrameLoaded() {
    if (!videoPane || !videoFrame || !VIDEO_HTML) return Promise.resolve(false);
    if (!videoPane.classList.contains('is-open')) {
      videoPane.classList.add('is-open');
      if (toggleVideoBtn) toggleVideoBtn.textContent = '✕ 收起原视频';
    }
    if (videoLoaded) return Promise.resolve(true);
    return new Promise(function(resolve){
      var done = false;
      var onLoad = function(){
        if (done) return;
        done = true;
        videoLoaded = true;
        setTimeout(function(){ resolve(true); }, 180);
      };
      videoFrame.addEventListener('load', onLoad, { once: true });
      videoFrame.srcdoc = VIDEO_HTML;
      setTimeout(onLoad, 2000);
    });
  }

  if (toggleVideoBtn && videoPane && videoFrame && VIDEO_HTML) {
    toggleVideoBtn.addEventListener('click', function(){
      var opening = !videoPane.classList.contains('is-open');
      if (opening) {
        ensureVideoFrameLoaded();
      } else {
        videoPane.classList.remove('is-open');
        toggleVideoBtn.textContent = '🎬 对照原视频';
      }
    });
  }

  function populateVoices() {
    var cfg = readCfg();
    voiceSel.innerHTML = '';
    if (cfg.engine === 'cloud') {
      CLOUD_VOICES.forEach(function(v){
        var opt = document.createElement('option');
        opt.value = v.id;
        opt.textContent = v.label;
        if (v.id === cfg.voice) opt.selected = true;
        voiceSel.appendChild(opt);
      });
      if (!voiceSel.value && CLOUD_VOICES.length) voiceSel.value = CLOUD_VOICES[0].id;
    } else if (window.speechSynthesis) {
      var raw = window.speechSynthesis.getVoices() || [];
      sortedBrowserVoices = raw.slice().sort(function(a, b){
        var sa = /zh-cn/i.test(a.lang) ? 500 : (/zh/i.test(a.lang) ? 300 : 0);
        var sb = /zh-cn/i.test(b.lang) ? 500 : (/zh/i.test(b.lang) ? 300 : 0);
        if (/natural|neural|online|google/i.test(a.name)) sa += 200;
        if (/natural|neural|online|google/i.test(b.name)) sb += 200;
        return sb - sa;
      });
      sortedBrowserVoices.forEach(function(v){
        var opt = document.createElement('option');
        opt.value = v.name;
        opt.textContent = v.name + ' (' + v.lang + ')';
        voiceSel.appendChild(opt);
      });
    }
    btnPlay.textContent = isPlaying ? '⏸ 暂停' : (cfg.engine === 'cloud' ? '▶ 云端试听' : '▶ 浏览器试听');
  }

  function updateUI(extraStatus) {
    var cards = listEl.querySelectorAll('.nr-card');
    cards.forEach(function(c, i){
      c.classList.toggle('is-active', i === curIdx);
      if (i === curIdx && isPlaying) c.scrollIntoView({ behavior:'smooth', block:'nearest' });
    });
    if (extraStatus) {
      progressEl.textContent = extraStatus;
    } else {
      progressEl.textContent = (scenes.length ? (curIdx + 1) : 0) + ' / ' + scenes.length;
    }
  }

  function stopPlay() {
    playToken++;
    isPlaying = false;
    var cfg = readCfg();
    btnPlay.textContent = cfg.engine === 'cloud' ? '▶ 云端试听' : '▶ 浏览器试听';
    if (timer) { clearTimeout(timer); timer = null; }
    if (curAudio) {
      try { curAudio.pause(); curAudio.onended = null; curAudio.onerror = null; curAudio = null; } catch(e){}
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch(e){}
  }

  function fetchCloudAudioBlob(text, voiceId, speedVal, cfg) {
    var cKey = cfg.endpoint + '::' + voiceId + '::' + speedVal + '::' + text;
    if (audioBlobCache.has(cKey)) {
      return Promise.resolve(audioBlobCache.get(cKey));
    }
    var headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers['Authorization'] = 'Bearer ' + cfg.apiKey;
    return fetch(cfg.endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ model: 'tts-1', input: text, voice: voiceId, speed: speedVal })
    }).then(function(res){
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.blob();
    }).then(function(blob){
      if (!blob || blob.size === 0 || /json|html|text/i.test(blob.type || '')) {
        throw new Error('返回格式非音频');
      }
      audioBlobCache.set(cKey, blob);
      return blob;
    });
  }

  function fetchCloudAudioUrl(text, voiceId, speedVal, cfg) {
    var cKey = cfg.endpoint + '::' + voiceId + '::' + speedVal + '::' + text;
    if (audioUrlCache.has(cKey)) {
      return Promise.resolve(audioUrlCache.get(cKey));
    }
    return fetchCloudAudioBlob(text, voiceId, speedVal, cfg).then(function(blob){
      var objUrl = URL.createObjectURL(blob);
      audioUrlCache.set(cKey, objUrl);
      return objUrl;
    });
  }

  function prefetchNext(nextIdx, voiceId, speedVal, cfg) {
    if (nextIdx >= scenes.length) return;
    var nextText = String(scenes[nextIdx].text || '').trim();
    if (!nextText) return;
    fetchCloudAudioUrl(nextText, voiceId, speedVal, cfg).catch(function(){});
  }

  function playBrowserSpeech(sc, idx, token, pause) {
    var text = String(sc.text || '').trim();
    if (!window.speechSynthesis || !text) {
      timer = setTimeout(function(){ playOne(idx + 1, token); }, Math.max(1800, text.length * 160));
      return;
    }
    try { window.speechSynthesis.cancel(); } catch(e){}
    var u = new SpeechSynthesisUtterance(text);
    var v = sortedBrowserVoices.find(function(x){ return x.name === voiceSel.value; }) || sortedBrowserVoices[0];
    if (v) u.voice = v;
    u.rate = Math.max(0.6, Math.min(1.8, (Number(sc.rate) || 1) * (parseFloat(speedSel.value) || 1)));
    u.onend = function(){ if (token === playToken) timer = setTimeout(function(){ playOne(idx + 1, token); }, pause); };
    u.onerror = function(){ if (token === playToken) timer = setTimeout(function(){ playOne(idx + 1, token); }, 600); };
    window.speechSynthesis.speak(u);
  }

  function playOne(idx, token) {
    if (token !== playToken) return;
    if (idx >= scenes.length) { stopPlay(); curIdx = 0; updateUI(); return; }
    curIdx = idx;
    var sc = scenes[idx];
    var text = String(sc.text || '').trim();
    var pause = Math.max(200, Math.min(2000, Number(sc.pauseMs) || 450));
    var cfg = readCfg();

    if (cfg.engine === 'cloud' && text) {
      var voiceId = voiceSel.value || cfg.voice || 'zh-CN-YunxiNeural';
      var speedVal = Math.max(0.5, Math.min(2.0, +(Number(sc.rate || 1) * (parseFloat(speedSel.value) || 1)).toFixed(2)));
      updateUI('⏳ 合成 #' + (idx + 1) + '...');

      fetchCloudAudioUrl(text, voiceId, speedVal, cfg).then(function(url){
        if (token !== playToken) return;
        updateUI((idx + 1) + ' / ' + scenes.length + ' · ☁️');
        curAudio = new Audio(url);
        curAudio.onended = function(){
          if (token === playToken) timer = setTimeout(function(){ playOne(idx + 1, token); }, pause);
        };
        curAudio.onerror = function(){
          if (token === playToken) timer = setTimeout(function(){ playOne(idx + 1, token); }, 600);
        };
        curAudio.play().catch(function(){
          if (token === playToken) playBrowserSpeech(sc, idx, token, pause);
        });
        prefetchNext(idx + 1, voiceId, speedVal, cfg);
      }).catch(function(err){
        if (token !== playToken) return;
        updateUI('⚠️ 云端异常(' + (err && err.message ? err.message : '失败') + ')，已切原生');
        playBrowserSpeech(sc, idx, token, pause);
      });
      return;
    }

    updateUI();
    playBrowserSpeech(sc, idx, token, pause);
  }

  function playFrom(idx) {
    stopPlay();
    if (!scenes.length) return;
    isPlaying = true;
    btnPlay.textContent = '⏸ 暂停';
    playOne(idx, ++playToken);
  }

  btnPlay.addEventListener('click', function(){ isPlaying ? stopPlay() : playFrom(curIdx); });
  btnPrev.addEventListener('click', function(){ playFrom(Math.max(0, curIdx - 1)); });
  btnNext.addEventListener('click', function(){ playFrom(Math.min(scenes.length - 1, curIdx + 1)); });
  speedSel.addEventListener('change', function(){ if (isPlaying) playFrom(curIdx); });
  voiceSel.addEventListener('change', function(){
    var cfg = readCfg();
    if (cfg.engine === 'cloud') {
      cfg.voice = voiceSel.value;
      writeCfg(cfg);
    }
    if (isPlaying) playFrom(curIdx);
  });

  // ========== 方案 A：合成带配音视频（批量预合成 -> 时长对齐报告 -> 混音录制导出） ==========
  var btnDubExport = document.getElementById('btnDubExport');
  var nrDubBar = document.getElementById('nrDubBar');
  var nrDubStatus = document.getElementById('nrDubStatus');
  var nrDubChips = document.getElementById('nrDubChips');
  var btnDubStart = document.getElementById('btnDubStart');
  var btnDubClose = document.getElementById('btnDubClose');
  var dubReqId = 0;

  function setDubStatus(msg, color) {
    if (!nrDubStatus) return;
    nrDubStatus.textContent = msg;
    nrDubStatus.style.color = color || '#00E5FF';
  }

  if (btnDubExport && nrDubBar && videoFrame) {
    btnDubExport.addEventListener('click', function(){
      stopPlay();
      var cfg = readCfg();
      if (cfg.engine !== 'cloud') {
        nrDubBar.classList.add('is-open');
        btnDubStart.style.display = 'none';
        nrDubChips.innerHTML = '';
        setDubStatus('⚠️ 视频混音导出需使用云端神经语音，请点击底部 ⚙ 切换至云端并填写 API Key', '#f59e0b');
        return;
      }
      if (!scenes.length) return;

      nrDubBar.classList.add('is-open');
      nrDubChips.innerHTML = '';
      btnDubStart.style.display = 'none';
      btnDubExport.disabled = true;

      var myReq = ++dubReqId;
      var voiceId = voiceSel.value || cfg.voice || 'zh-CN-YunxiNeural';
      var baseSpeed = parseFloat(speedSel.value) || 1;
      var doneCount = 0;

      setDubStatus('⏳ 第 1/2 步：正在批量合成各镜配音 (0/' + scenes.length + ')...', '#00E5FF');

      Promise.all([
        ensureVideoFrameLoaded(),
        Promise.all(scenes.map(function(sc){
          var text = String(sc.text || '').trim();
          var sp = Math.max(0.5, Math.min(2.0, +(Number(sc.rate || 1) * baseSpeed).toFixed(2)));
          if (!text) {
            doneCount++;
            setDubStatus('⏳ 第 1/2 步：正在批量合成各镜配音 (' + doneCount + '/' + scenes.length + ')...', '#00E5FF');
            return Promise.resolve({ index: sc.index, start: sc.start, end: sc.end, sceneTitle: sc.sceneTitle, text: '', arrayBuffer: null });
          }
          return fetchCloudAudioBlob(text, voiceId, sp, cfg).then(function(blob){
            return blob.arrayBuffer();
          }).then(function(ab){
            doneCount++;
            setDubStatus('⏳ 第 1/2 步：正在批量合成各镜配音 (' + doneCount + '/' + scenes.length + ')...', '#00E5FF');
            return { index: sc.index, start: sc.start, end: sc.end, sceneTitle: sc.sceneTitle, text: text, arrayBuffer: ab };
          });
        }))
      ]).then(function(pair){
        if (myReq !== dubReqId) return;
        var scenePayloads = pair[1];
        setDubStatus('⏳ 第 2/2 步：正在校验各镜真实时长与视频窗口对齐...', '#00E5FF');
        videoFrame.contentWindow.postMessage({ type: 'MS_DUB_PREPARE', reqId: myReq, scenes: scenePayloads }, '*');
      }).catch(function(err){
        if (myReq !== dubReqId) return;
        btnDubExport.disabled = false;
        setDubStatus('❌ 合成配音失败：' + ((err && err.message) || '请检查接入点与 API Key'), '#f4212e');
      });
    });

    btnDubStart.addEventListener('click', function(){
      stopPlay();
      if (!videoFrame || !videoFrame.contentWindow) return;
      btnDubStart.disabled = true;
      setDubStatus('🎬 正在启动视频录制（配音 + 自动闪避 BGM 混音中）...', '#00E5FF');
      videoFrame.contentWindow.postMessage({ type: 'MS_DUB_ARM_AND_EXPORT' }, '*');
    });

    btnDubClose.addEventListener('click', function(){
      dubReqId++;
      btnDubExport.disabled = false;
      btnDubStart.disabled = false;
      btnDubStart.style.display = 'none';
      nrDubBar.classList.remove('is-open');
      try { if (videoFrame && videoFrame.contentWindow) videoFrame.contentWindow.postMessage({ type: 'MS_DUB_CANCEL' }, '*'); } catch(e){}
    });

    window.addEventListener('message', function(e){
      if (!videoFrame || e.source !== videoFrame.contentWindow) return;
      var d = e.data;
      if (!d || d.type !== 'MS_DUB_EVENT') return;

      if (d.event === 'prepared') {
        btnDubExport.disabled = false;
        btnDubStart.disabled = false;
        btnDubStart.style.display = 'inline-flex';
        nrDubChips.innerHTML = '';
        var hasOver = false, hasFit = false;
        (d.report || []).forEach(function(r){
          var chip = document.createElement('span');
          if (r.overflow) {
            hasOver = true;
            chip.className = 'nr-dub-chip is-over';
            chip.textContent = '#' + r.index + ' ⚠ ' + r.actualDur + 's / ' + r.slotDur + 's (已压' + r.playRate + 'x 仍超' + r.delta + 's)';
          } else if (r.playRate > 1.01) {
            hasFit = true;
            chip.className = 'nr-dub-chip is-fit';
            chip.textContent = '#' + r.index + ' ⚡ ' + r.actualDur + 's → ' + r.effDur + 's (' + r.playRate + 'x)';
          } else {
            chip.className = 'nr-dub-chip';
            chip.textContent = '#' + r.index + ' ✓ ' + r.actualDur + 's / ' + r.slotDur + 's';
          }
          nrDubChips.appendChild(chip);
        });
        if (hasOver) {
          setDubStatus('⚠ 个别分镜配音略长（已标黄），可直接点「▶ 开始录制导出」或先调快语速/精简台词', '#f59e0b');
        } else if (hasFit) {
          setDubStatus('✅ 配音已就绪（部分分镜已自动无感微加速对齐），点击「▶ 开始录制导出」生成成片', '#00ba7c');
        } else {
          setDubStatus('✅ 全部配音完美对齐！点击「▶ 开始录制导出」即可生成带配音视频', '#00ba7c');
        }
      } else if (d.event === 'triggered') {
        if (d.autoClicked) {
          setDubStatus('⏳ 已触发「' + (d.btnText || '导出视频') + '」，正在等待录制启动...', '#00E5FF');
        } else {
          btnDubStart.disabled = false;
          setDubStatus(
            d.timeout
              ? '⚠️ 已点击「' + (d.btnText || '导出视频') + '」但 2.5s 内未启动录制，请手动点击左侧视频的导出按钮（配音仍已挂载）'
              : '✅ 配音轨已就绪！请直接点击左侧视频底部的「导出视频」按钮开始录制',
            '#f59e0b'
          );
        }
      } else if (d.event === 'recording') {
        var pct = d.total > 0 ? Math.min(99, Math.round((d.elapsed / d.total) * 100)) : 0;
        var prefix = d.mode === 'mediabunny'
          ? '🚀 高速离线编码 MP4（WebCodecs）：'
          : '🔴 正在实时录制（8Mbps 兜底）：';
        setDubStatus(prefix + fmtSec(d.elapsed) + ' / ' + fmtSec(d.total) + ' (' + pct + '%)，请勿关闭页面...', '#00E5FF');
      } else if (d.event === 'done') {
        btnDubStart.disabled = false;
        var suffix = d.mode === 'mediabunny'
          ? '（标准 moov 前置 MP4，支持全平台秒拖）'
          : '（MediaRecorder 成片）';
        setDubStatus('✅ 带配音视频导出完成 ' + suffix + '，已自动触发下载！', '#00ba7c');
      } else if (d.event === 'error') {
        btnDubExport.disabled = false;
        btnDubStart.disabled = false;
        setDubStatus('❌ 配音挂载失败：' + (d.message || '未知错误'), '#f4212e');
      }
    });
  }

  // 播放器内嵌设置弹窗
  var cfgOverlay = document.getElementById('nrCfgOverlay');
  var cfgEngine = document.getElementById('cfgEngine');
  var cfgEndpoint = document.getElementById('cfgEndpoint');
  var cfgKey = document.getElementById('cfgKey');
  var cfgCloudWrap = document.getElementById('cfgCloudWrap');

  function openInnerCfg() {
    var c = readCfg();
    cfgEngine.value = c.engine;
    cfgEndpoint.value = c.endpoint;
    cfgKey.value = c.apiKey;
    cfgCloudWrap.style.display = c.engine === 'cloud' ? 'flex' : 'none';
    cfgOverlay.classList.add('is-open');
  }
  function closeInnerCfg() {
    cfgKey.value = '';
    cfgOverlay.classList.remove('is-open');
  }

  document.getElementById('btnTtsCfg').addEventListener('click', openInnerCfg);
  document.getElementById('cfgClose').addEventListener('click', closeInnerCfg);
  document.getElementById('cfgCancel').addEventListener('click', closeInnerCfg);
  cfgOverlay.addEventListener('click', function(e){ if (e.target === cfgOverlay) closeInnerCfg(); });
  cfgEngine.addEventListener('change', function(){
    cfgCloudWrap.style.display = cfgEngine.value === 'cloud' ? 'flex' : 'none';
  });
  document.getElementById('cfgSave').addEventListener('click', function(){
    var c = readCfg();
    c.engine = cfgEngine.value === 'browser' ? 'browser' : 'cloud';
    c.endpoint = normEp(cfgEndpoint.value);
    c.apiKey = String(cfgKey.value || '').trim();
    writeCfg(c);
    closeInnerCfg();
    populateVoices();
    if (isPlaying) playFrom(curIdx);
  });

  window.addEventListener('pagehide', stopPlay);
  window.addEventListener('beforeunload', stopPlay);

  populateVoices();
  if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = populateVoices;
  }
  updateUI();
})();
<\/script>
</body>
</html>`;
    }

    // --------------------------------------------------------
    // 行业最佳实践 Prompt 构建引擎（画册 / 声音 / 视频）
    // --------------------------------------------------------
    function buildMiaoStarPrompt(format, styleId, ctx) {
        const c = ctx || {};
        const leader = c.leaderInfo || {};
        const name = leader.name || c.subjectName || c.categoryLabel || 'Miao Star';
        const field = leader.field || '';
        const question = c.question || '（用户探索对话）';

        // 判断是否为 HTML 报告模式（兼容缺少 question / leaderInfo 等原画布参数的情况）
        const htmlMode = (typeof isHtmlReportMode === 'function')
            ? isHtmlReportMode(c)
            : !!(c.sourceType === 'html' || c.htmlContent || c.htmlUrl || c.reportTitle || (!c.question && !leader.name));

        // 优先取已提取的 answer；若仅传入 htmlContent，则在此兜底提取正文
        let answer = String(c.answer || '').trim();
        let extractedTitle = '';
        if (!answer && c.htmlContent) {
            if (typeof extractTextFromHtmlReport === 'function') {
                const parsed = extractTextFromHtmlReport(c.htmlContent);
                answer = parsed.text || '';
                extractedTitle = parsed.docTitle || '';
            } else {
                try {
                    const doc = new DOMParser().parseFromString(String(c.htmlContent), 'text/html');
                    extractedTitle = (doc.querySelector('title')?.textContent || '').trim();
                    if (doc.body) {
                        doc.body.querySelectorAll('script, style, noscript, svg, iframe, button').forEach((n) => n.remove());
                        answer = (doc.body.textContent || '')
                            .replace(/\u00a0/g, ' ')
                            .replace(/[ \t]+\n/g, '\n')
                            .replace(/\n{3,}/g, '\n\n')
                            .trim();
                    }
                } catch (e) {
                    answer = String(c.htmlContent);
                }
            }
        }

        // 安全截断，防止超长 HTML 正文撑爆大模型输入框或剪贴板
        const MAX_CHARS = 45000;
        if (answer.length > MAX_CHARS) {
            answer = answer.slice(0, MAX_CHARS) + '\n\n...(后略，以上为报告核心主体内容)';
        }

        const sourceBlock = htmlMode
            ? [
                '【HTML 报告灵感素材】',
                c.categoryLabel ? ('- 所属栏目：' + c.categoryLabel) : '',
                '- 报告主题：' + (c.reportTitle || extractedTitle || c.fileName || name),
                c.dateStr ? ('- 报告日期：' + c.dateStr) : '',
                '- 报告提纯正文：',
                answer || '（暂无正文内容）'
            ].filter(Boolean).join('\n')
            : [
                '【对话灵感素材】',
                '- 对话人物：' + name + (field ? ('（领域：' + field + '）') : ''),
                '- 用户提问：' + question,
                '- 大师洞察全文：',
                answer
            ].join('\n');

        // 1. 画册 Prompt：自包含 SVG 概念插画 + 叙事跨页 HTML
        if (format === 'album') {
            const paletteMap = {
                cosmos:    '主背景 #0b111e 深空蓝黑，辅色 #16202a，强调色 #c5a059 典雅星金与 #00E5FF 极光青，正文 #e7e9ea',
                parchment: '主背景 #120e0a 深褐夜幕，卡片 #f4ecd8 羊皮纸质感配 #2c1e12 深棕墨字，星金 #c5a059 点缀',
                bauhaus:   '主背景 #0d0f14，极简几何色块 #FFD700、#00E5FF、#ff5e5b，大留白瑞士网格排版'
            };
            const paletteDesc = paletteMap[styleId] || paletteMap.cosmos;

            return [
                '# 角色与任务：星际视觉叙事画册导演',
                '请将下方' + (htmlMode ? '这份「深度分析报告」' : '这段「用户与大师的对话」') + '提炼并设计为一部 **5–7 页的交互式视觉叙事画册（Single-File HTML5 Storybook）**，帮助读者瞬间直观理解其中的核心洞见。',
                '',
                sourceBlock,
                '',
                '## 行业最佳实践与技术铁律',
                '1. **叙事弧线（非平铺摘要）**：严格按「封面（隐喻主标题）→ ' + (htmlMode ? '核心议题/背景' : '核心困境/提问') + ' → 3–4 个递进视觉跨页（每页只讲透 1 个核心洞见）→ 终章思考金句」编排；',
                '2. **零外部图片依赖 · 定制矢量概念插画**：每一页都必须配备一段**量身定制的精美内联 `<svg>` 概念插画/信息图**（如因果漏斗、冰山剖面、树搜索路径、双曲线对比、粒子星轨等），带柔和 CSS 微动效，禁止使用占位符或外部图片链接；',
                '3. **视觉美学**：' + paletteDesc + '。字号层次分明，克制文字密度（每页正文 ≤ 90 字），留白充足；',
                '4. **流畅交互**：单屏一页（`100vw x 100vh`，禁止整页竖向滚动溢出版面），内置**左右翻页按钮、键盘 `← / →` 切换、底部页码进度条、以及右上角全屏按钮**；',
                '5. **输出格式**：**直接输出完整可运行的纯正 HTML 代码**（以 `<!DOCTYPE html>` 开头，`</html>` 结尾），不要附带解释文字。'
            ].join('\n');
        }

        // 2. 声音 Prompt：结构化有声导演剧本 JSON（由内置双引擎播放器精准合成）
        if (format === 'audio') {
            const modeGuide = styleId === 'monologue'
                ? (htmlMode
                    ? '采用「首席分析师第一人称深夜独白」形式：先点出报告核心议题，再娓娓道来拆解底层逻辑，最后留出一个耐人寻味的思想余韵。'
                    : '采用「大师第一人称深夜独白」形式：先共情用户提问，再娓娓道来拆解底层逻辑，最后留出一个耐人寻味的思想余韵。')
                : (styleId === 'brief'
                    ? '采用「3分钟高密度洞察速递」形式：干脆利落、金句频出，4–6 段直击核心。'
                    : (htmlMode
                        ? '采用「双人深度漫谈（Host 主持人 + Master 主讲专家）」形式：主持人先抛出核心看点与困惑追问，主讲专家结合报告层层剖析并穿插类比，最后主持人提炼收束，节奏自然有呼吸感。'
                        : '采用「双人深度漫谈（Host 主持人 + Master 大师）」形式：主持人先抛出困惑与追问，大师层层剖析并穿插类比，最后主持人提炼收束，节奏自然有呼吸感。'));

            return [
                '# 角色与任务：有声思想电台导演',
                '请将下方' + (htmlMode ? '报告' : '对话') + '改编为一段适合**闭眼聆听、画面感极强**的音频剧本。',
                modeGuide,
                '',
                sourceBlock,
                '',
                '## 声音剧本写作铁律（适配语音合成最佳体验）',
                '1. **彻底口语化**：把书面长难句拆成适合朗读的短句（每句 15–35 字），多用自然停顿、设问和具象比喻；**`text` 字段内严禁出现 Markdown 符号（如 `**`、`#`、`*`、反引号、URL 或 `[1]` 等）**，括号内容请转化为自然口语；',
                '2. **声线与节奏控制**：每段（`segments`）控制在 40–110 字，合理设置 `rate`（0.9–1.15）、`pitch`（0.9–1.15）与段后停顿 `pauseMs`（400–1200），共 6–10 段；',
                '3. **视觉提示词**：为每段配一句简短的 `visualCue`（8–16 字意象标题），供播放器在星辰舞台中央同步展示；',
                '4. **严格输出纯正 JSON**（允许包裹在 ```json ``` 中，不要其他解释）：',
                '```json',
                '{',
                '  "title": "电台节目标题（15字以内）",',
                '  "subtitle": "一句话副标题",',
                '  "bgmMood": "cosmos",',
                '  "segments": [',
                '    {',
                '      "speaker": "主持人 或 ' + (htmlMode ? '主讲专家' : '大师名') + '",',
                '      "role": "host 或 master",',
                '      "rate": 1.0,',
                '      "pitch": 1.05,',
                '      "pauseMs": 600,',
                '      "visualCue": "屏幕中央同步展示的短意象/金句",',
                '      "text": "纯净口语化朗读文本，无任何Markdown符号"',
                '    }',
                '  ]',
                '}',
                '```'
            ].join('\n');
        }



        // 3. 视频 Prompt（HTML-to-Video 行业最佳实践：确定性 Canvas 时间轴 + Web Audio + MediaRecorder）
        
        // 3.0 视频分镜台词模式（自动读取已生成的视频 HTML）
        if (format === 'video' && styleId === 'narration') {
            const videoHtml = getStoredVideoHtml();
            if (!videoHtml) return '';
            return buildVideoNarrationPrompt(videoHtml, ctx);
        }
        
        const durMap = { '30s': 30, '45s': 45, '75s': 75 };
        const totalSec = durMap[styleId] || 45;
        const sceneCount = styleId === '30s' ? 3 : (styleId === '75s' ? 6 : 4);

        return [
            '# 角色与任务：HTML5 Canvas 动力学视频工程师（HTML-to-Video 最佳实践）',
            '请将下方' + (htmlMode ? '报告' : '对话') + '改编并编码为一部 **' + totalSec + ' 秒（' + sceneCount + ' 个分镜）的 16:9 高清动态信息视频网页**（单文件自包含 HTML5）。',
            '注意：本视频既支持在浏览器实时流畅播放，也将通过内置录制功能直接导出为真实 `.mp4` / `.webm` 视频文件，因此**必须严格采用 HTML5 `<canvas>` 确定性时间轴架构，而不是纯 CSS 动画**。',
            '',
            sourceBlock,
            '',
            '## HTML 生成视频的行业最佳实践架构（必须全部落实）',
            '1. **标准 16:9 画布舞台（无滚动条溢出）**：使用 `<canvas id="stage" width="1280" height="720"></canvas>`，外层 `html,body{margin:0;height:100vh;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;}`，画布通过 `aspect-ratio: 16 / 9; max-width: 100%; max-height: calc(100vh - 70px);` 自适应居中，确保非全屏与全屏下控制条都完整可见且不出现滚动条；',
            '2. **确定性时间轴渲染函数 `renderFrame(t)`**：',
            '   - 用 `SCENES` 数组定义 ' + sceneCount + ' 个分镜（包含 `start`、`end`、`kicker`、`headline`、`subtitle`、`keyPoints`、`visualType`）；',
            '   - 所有文字滑入、数字递增、粒子星轨、概念几何图形（如世界模型/树搜索/对比天平/共振波纹等）**必须完全由时间参数 `t`（0 ~ ' + totalSec + ' 秒）数学函数驱动**（缓动函数 `easeOutCubic`），确保暂停、拖拽进度条、重播与录帧 100% 精准同步；',
            '   - 必须在脚本末尾暴露 `window.__msVideo = { canvas: document.getElementById("stage"), duration: ' + totalSec + ', renderFrame: renderFrame };`（供外部离线高速 MP4 合成器逐帧调用，严禁省略）；',
            '3. **中英文排版安全铁律**：',
            '   - 必须内置 `wrapText(ctx, text, x, y, maxWidth, lineHeight)` 自动换行工具，所有主标题、要点与底部电影级字幕条**绝不能超出画布左右边界或互相遮挡**；',
            '   - 视觉延续深空黑金+极光青（`#0b111e`、`#c5a059`、`#00E5FF`、`#e7e9ea`），背景有优雅缓慢流动的星尘粒子与高光暗角；',
            '4. **Web Audio 程序化配乐 + 一键导出可拖动视频**：',
            '   - 用 Web Audio API 合成柔和空灵的环境和弦（`AudioContext` + `OscillatorNode` + 低通滤波），并同时接到 `ctx.destination` 与 `MediaStreamAudioDestinationNode`；',
            '   - 底部悬浮极简控制条：**播放/暂停、时间轴滑块、时间码 (`00:12 / 00:' + totalSec + '`)、全屏按钮、以及「🎬 导出视频」按钮**；',
            '   - 「🎬 导出视频」铁律：必须按 `["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]` 顺序通过 `MediaRecorder.isTypeSupported` 选择格式（**优先原生 MP4**，下载文件名后缀随 MIME 自动用 `.mp4` 或 `.webm`）；从 `t=0` 重新播放，调用 `recorder.start()` 时**严禁传 `timeslice` 分片参数**，播至 `' + totalSec + 's` 自动 `recorder.stop()` 并在 `onstop` 生成完整文件下载；',
            '5. **零外部依赖 · 无报错**：禁止引用外部字体/图片/CDN，所有变量与函数完整闭合，直接输出纯正 HTML 代码（`<!DOCTYPE html>` 开头，`</html>` 结尾），不要额外解释。'
        ].join('\n');
    }
    // --------------------------------------------------------
    // 内置有声漫谈 HTML5 播放器生成器（Web Speech + Web Audio + 星空波形）
    // --------------------------------------------------------
    function buildAudioPlayerHtml(scriptObj, ctx) {
        const hideHostVoice = scriptObj.hideHostVoice || !(Array.isArray(scriptObj.segments) && scriptObj.segments.some(s => s.role === 'host'));
        const hostLabelText = escapeHtml(scriptObj.hostLabel || '主持声线:');
        const masterLabelText = escapeHtml(scriptObj.masterLabel || '大师声线:');

        const safeJson = JSON.stringify(scriptObj || { title: 'MiaoStar Audio', segments: [] })
            .replace(/</g, '\\u003c')
            .replace(/>/g, '\\u003e');
        const safeCloudVoices = JSON.stringify(CLOUD_TTS_VOICES)
            .replace(/</g, '\\u003c')
            .replace(/>/g, '\\u003e');
        const masterName = escapeHtml(
            (ctx && ctx.leaderInfo && ctx.leaderInfo.name) ||
            (ctx && (ctx.subjectName || ctx.categoryLabel)) ||
            'North Star'
        );

        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(scriptObj.title || (masterName + ' · 有声漫谈'))}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  :root{color-scheme:dark;}
  *{scrollbar-width:thin;scrollbar-color:rgba(139,152,165,.30) transparent;}
  ::-webkit-scrollbar{width:5px;height:5px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:rgba(139,152,165,.30);border-radius:999px;}
  ::-webkit-scrollbar-thumb:hover{background:rgba(0,229,255,.55);}
  body{min-height:100vh;background:radial-gradient(circle at 20% 20%,#122033 0%,#0b111e 55%,#05080f 100%);color:#e7e9ea;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;display:flex;flex-direction:column;overflow:hidden;height:100vh}
  .ms-ap-top{padding:12px 18px;border-bottom:1px solid rgba(197,160,89,.22);display:flex;align-items:center;justify-content:space-between;gap:12px;background:rgba(11,17,30,.72);backdrop-filter:blur(8px);flex-shrink:0}
  .ms-ap-title{font-size:15px;font-weight:700;color:#FFD700;letter-spacing:.4px}
  .ms-ap-sub{font-size:12px;color:#8b98a5;margin-top:2px}
  .ms-ap-badge{font-size:11px;padding:3px 9px;border-radius:999px;border:1px solid rgba(0,229,255,.35);color:#00E5FF;background:rgba(0,229,255,.08);white-space:nowrap}
  .ms-ap-stage{position:relative;height:165px;flex-shrink:0;display:flex;align-items:center;justify-content:center;overflow:hidden;border-bottom:1px solid rgba(56,68,77,.6)}
  #waveCanvas{position:absolute;inset:0;width:100%;height:100%}
  .ms-ap-cue{position:relative;z-index:2;text-align:center;padding:0 28px;max-width:760px}
  .ms-ap-speaker{font-size:11.5px;letter-spacing:1.5px;text-transform:uppercase;color:#00E5FF;margin-bottom:6px;font-weight:600}
  .ms-ap-cue-text{font-size:19px;font-weight:700;color:#fff;text-shadow:0 2px 18px rgba(0,229,255,.35);line-height:1.45}
  .ms-ap-list{flex:1;overflow-y:auto;padding:12px 18px;display:flex;flex-direction:column;gap:8px}
  .ms-ap-seg{padding:10px 14px;border-radius:10px;border:1px solid rgba(56,68,77,.55);background:rgba(22,32,42,.55);cursor:pointer;transition:all .18s ease}
  .ms-ap-seg:hover{border-color:rgba(0,229,255,.45);background:rgba(26,38,52,.8)}
  .ms-ap-seg.is-active{border-color:#00E5FF;background:rgba(0,229,255,.10);box-shadow:0 0 18px rgba(0,229,255,.12)}
  .ms-ap-seg-head{display:flex;align-items:center;justify-content:space-between;font-size:11.5px;margin-bottom:4px;color:#c5a059;font-weight:600}
  .ms-ap-seg.is-host .ms-ap-seg-head{color:#00E5FF}
  .ms-ap-seg-txt{font-size:13.5px;line-height:1.65;color:#dbe2e8}
  .ms-ap-voices{padding:7px 18px;background:rgba(15,23,36,.88);border-top:1px solid rgba(56,68,77,.5);display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:12px;color:#8b98a5;flex-shrink:0}
  .ms-ap-vgrp{display:flex;align-items:center;gap:6px;min-width:0;flex:1;max-width:340px}
  .ms-ap-vgrp label{white-space:nowrap;color:#c5a059;font-weight:600}
  .ms-ap-vgrp.is-host label{color:#00E5FF}
  .ms-ap-select{background:#0f1419;color:#e7e9ea;border:1px solid #38444d;border-radius:6px;padding:4px 8px;font-size:12px;outline:none;max-width:100%;min-width:0;flex:1}
  .ms-ap-select:focus{border-color:#00E5FF}
  .ms-ap-controls{padding:9px 18px;background:rgba(11,17,30,.95);border-top:1px solid rgba(56,68,77,.7);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;flex-shrink:0}
  .ms-ap-btns{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .ms-ap-btn{appearance:none;border:1px solid #38444d;background:#16202a;color:#e7e9ea;border-radius:8px;padding:6px 12px;font-size:12.5px;font-weight:600;cursor:pointer;transition:all .15s}
  .ms-ap-btn:hover{border-color:#00E5FF;color:#00E5FF}
  .ms-ap-btn-main{background:linear-gradient(135deg,#00c6ff,#0072ff);border:none;color:#fff;padding:7px 16px}
  .ms-ap-btn-main:hover{opacity:.92;color:#fff}
  .ms-ap-meta{font-size:12px;color:#8b98a5;display:flex;align-items:center;gap:10px}
  .ms-ap-status{max-width:260px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ms-ap-cfg-overlay{display:none;position:fixed;inset:0;z-index:99;background:rgba(4,8,16,.75);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:16px}
  .ms-ap-cfg-overlay.is-open{display:flex}
  .ms-ap-cfg-box{width:100%;max-width:420px;background:#131c2b;border:1px solid rgba(197,160,89,.45);border-radius:12px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.75)}
  .ms-ap-cfg-head{padding:11px 15px;border-bottom:1px solid #263241;display:flex;align-items:center;justify-content:space-between;font-weight:700;color:#FFD700;font-size:14px}
  .ms-ap-cfg-body{padding:13px 15px;display:flex;flex-direction:column;gap:10px;font-size:12.5px}
  .ms-ap-cfg-inp{width:100%;background:#0b111e;color:#e7e9ea;border:1px solid #38444d;border-radius:7px;padding:7px 9px;font-size:12.5px;outline:none}
  .ms-ap-cfg-inp:focus{border-color:#00E5FF}
  .ms-ap-cfg-secret{-webkit-text-security:disc;text-security:disc}
  .ms-ap-cfg-foot{padding:9px 15px;border-top:1px solid #263241;display:flex;justify-content:flex-end;gap:8px}
</style>
</head>
<body>
  <div class="ms-ap-top">
    <div>
      <div class="ms-ap-title" id="apTitle"></div>
      <div class="ms-ap-sub" id="apSub"></div>
    </div>
    <span class="ms-ap-badge">🎙️ ${masterName}</span>
  </div>
  <div class="ms-ap-stage">
    <canvas id="waveCanvas"></canvas>
    <div class="ms-ap-cue">
      <div class="ms-ap-speaker" id="cueSpeaker">READY</div>
      <div class="ms-ap-cue-text" id="cueText">点击下方「播放」开启星辰有声漫谈</div>
    </div>
  </div>
  <div class="ms-ap-list" id="segList"></div>
  <div class="ms-ap-voices">
    <div class="ms-ap-vgrp is-host" style="${hideHostVoice ? 'display:none;' : ''}">
      <label for="hostVoiceSel">${hostLabelText}</label>
      <select class="ms-ap-select" id="hostVoiceSel"></select>
    </div>
    <div class="ms-ap-vgrp">
      <label for="masterVoiceSel">${masterLabelText}</label>
      <select class="ms-ap-select" id="masterVoiceSel"></select>
    </div>
  </div>
  <div class="ms-ap-controls">
    <div class="ms-ap-btns">
      <button class="ms-ap-btn ms-ap-btn-main" id="btnPlay">▶ 播放</button>
      <button class="ms-ap-btn" id="btnPrev">⏮ 上一段</button>
      <button class="ms-ap-btn" id="btnNext">⏭ 下一段</button>
      <button class="ms-ap-btn" id="btnBgm">🌌 氛围音：开</button>
      <button class="ms-ap-btn" id="btnTtsCfg" title="配置云端语音或切换浏览器原生">⚙</button>
    </div>
    <div class="ms-ap-meta">
      <span class="ms-ap-status" id="segProgress">0 / 0</span>
      <select class="ms-ap-select" id="speedSel" title="语速" style="flex:0 0 auto;">
        <option value="0.9">0.9x</option>
        <option value="1" selected>1.0x</option>
        <option value="1.15">1.15x</option>
        <option value="1.3">1.3x</option>
      </select>
    </div>
  </div>

  <div class="ms-ap-cfg-overlay" id="apCfgOverlay">
    <div class="ms-ap-cfg-box">
      <div class="ms-ap-cfg-head">
        <span>🎙️ 语音引擎设置</span>
        <button class="ms-ap-btn" id="apCfgClose" style="padding:2px 8px;">×</button>
      </div>
      <div class="ms-ap-cfg-body">
        <div>
          <div style="margin-bottom:4px;color:#dbe2e8;font-weight:600;">语音模式</div>
          <select class="ms-ap-cfg-inp" id="apCfgEngine">
            <option value="cloud">☁️ 云端神经语音 (/v1/audio/speech)</option>
            <option value="browser">💻 浏览器原生 (speechSynthesis)</option>
          </select>
        </div>
        <div id="apCfgCloudWrap" style="display:flex;flex-direction:column;gap:9px;">
          <div>
            <div style="margin-bottom:4px;color:#dbe2e8;font-weight:600;">接入点 URL</div>
            <input type="text" class="ms-ap-cfg-inp" id="apCfgEndpoint" autocomplete="off" placeholder="${DEFAULT_TTS_ENDPOINT}" />
          </div>
          <div>
            <div style="margin-bottom:4px;color:#dbe2e8;font-weight:600;">API Key</div>
            <input type="text" class="ms-ap-cfg-inp ms-ap-cfg-secret" id="apCfgKey" autocomplete="one-time-code" spellcheck="false" data-lpignore="true" placeholder="输入 API_KEY..." />
          </div>
        </div>
      </div>
      <div class="ms-ap-cfg-foot">
        <button class="ms-ap-btn" id="apCfgCancel">取消</button>
        <button class="ms-ap-btn ms-ap-btn-main" id="apCfgSave">保存</button>
      </div>
    </div>
  </div>
<script>
(function(){
  var DATA = ${safeJson};
  var CLOUD_VOICES = ${safeCloudVoices};
  var DEFAULT_EP = ${JSON.stringify(DEFAULT_TTS_ENDPOINT)};
  var TTS_KEY = ${JSON.stringify(TTS_CONFIG_KEY)};
  var segments = Array.isArray(DATA.segments) ? DATA.segments : [];
  document.getElementById('apTitle').textContent = DATA.title || 'MiaoStar 有声漫谈';
  document.getElementById('apSub').textContent = DATA.subtitle || '';

  var listEl = document.getElementById('segList');
  var cueSpeaker = document.getElementById('cueSpeaker');
  var cueText = document.getElementById('cueText');
  var btnPlay = document.getElementById('btnPlay');
  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  var btnBgm = document.getElementById('btnBgm');
  var speedSel = document.getElementById('speedSel');
  var hostVoiceSel = document.getElementById('hostVoiceSel');
  var masterVoiceSel = document.getElementById('masterVoiceSel');
  var segProgress = document.getElementById('segProgress');

  var curIdx = 0;
  var isPlaying = false;
  var bgmOn = true;
  var playToken = 0;
  var fallbackTimer = null;
  var sortedVoices = [];
  var curAudio = null;
  var audioUrlCache = new Map();

  function readPref(k) { try { return localStorage.getItem(k) || ''; } catch(e) { return ''; } }
  function savePref(k, v) { try { localStorage.setItem(k, v || ''); } catch(e) {} }

  function normEp(raw) {
    var u = String(raw || '').trim();
    if (!u) return DEFAULT_EP;
    if (!/^https?:\\/\\//i.test(u)) u = 'https://' + u;
    u = u.replace(/\\/+$/, '');
    if (!/\\/v1\\/audio\\/speech$/i.test(u)) u += '/v1/audio/speech';
    return u;
  }

  function readCfg() {
    try {
      var raw = localStorage.getItem(TTS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        return {
          engine: o.engine === 'browser' ? 'browser' : 'cloud',
          endpoint: normEp(o.endpoint || DEFAULT_EP),
          apiKey: String(o.apiKey || ''),
          voice: String(o.voice || 'zh-CN-YunxiNeural')
        };
      }
    } catch(e){}
    return { engine: 'cloud', endpoint: DEFAULT_EP, apiKey: '', voice: 'zh-CN-YunxiNeural' };
  }

  function writeCfg(cfg) {
    try { localStorage.setItem(TTS_KEY, JSON.stringify(cfg)); } catch(e){}
  }

  function getPlayBtnIdleText() {
    return readCfg().engine === 'cloud' ? '▶ 云端播放' : '▶ 播放';
  }

  // 按自然度对浏览器原生语音包排序
  function scoreVoice(v, preferZh) {
    var name = (v.name || '').toLowerCase();
    var lang = (v.lang || '').toLowerCase();
    var s = 0;
    if (preferZh) {
      if (lang.indexOf('zh-cn') === 0 || lang.indexOf('cmn') >= 0) s += 500;
      else if (lang.indexOf('zh') === 0) s += 400;
    } else {
      if (lang.indexOf('en') === 0) s += 450;
    }
    if (name.indexOf('natural') >= 0 || name.indexOf('neural') >= 0) s += 300;
    if (name.indexOf('microsoft') >= 0 && name.indexOf('online') >= 0) s += 180;
    if (name.indexOf('xiaoxiao') >= 0 || name.indexOf('yunxi') >= 0 || name.indexOf('yunjian') >= 0 || name.indexOf('xiaoyi') >= 0) s += 160;
    if (name.indexOf('tingting') >= 0 || name.indexOf('siri') >= 0) s += 120;
    if (name.indexOf('google') >= 0) s += 20;
    if (name.indexOf('huihui') >= 0 || name.indexOf('kangkang') >= 0 || name.indexOf('yaoyao') >= 0) s -= 40;
    if (v.localService) s += 30;
    return s;
  }

  var curHostChoice = DATA.defaultHostVoice || '';
  var curMasterChoice = DATA.defaultMasterVoice || '';
  var curCloudHostChoice = '';
  var curCloudMasterChoice = '';

  function voiceMatchesLang(v, preferZh) {
    var l = ((v && v.lang) || '').toLowerCase();
    return preferZh ? (l.indexOf('zh') === 0 || l.indexOf('cmn') >= 0) : (l.indexOf('en') === 0);
  }

  function idMatchesLang(voiceId, preferZh) {
    var id = String(voiceId || '').toLowerCase();
    return preferZh ? id.indexOf('zh-') === 0 : id.indexOf('en-') === 0;
  }

  function populateVoiceSelectors() {
    var cfg = readCfg();
    var allText = segments.map(function(s){ return s.text || ''; }).join('');
    var preferZh = /[\u4e00-\u9fff]/.test(allText);

    if (cfg.engine === 'cloud') {
      var savedCHost = curCloudHostChoice || (DATA.syncCanvasUserVoice
        ? (readPref('ms_cloud_canvas_user_voice') || readPref('ms_cloud_host_voice'))
        : (readPref('ms_cloud_host_voice') || readPref('ms_cloud_canvas_user_voice')));
      var savedCMaster = curCloudMasterChoice || readPref('ms_cloud_master_voice') || cfg.voice || '';

      var defCHost = preferZh ? 'zh-CN-XiaoxiaoNeural' : 'en-US-JennyNeural';
      var defCMaster = preferZh ? 'zh-CN-YunxiNeural' : 'en-US-GuyNeural';

      var hasHost = CLOUD_VOICES.some(function(v){ return v.id === savedCHost && idMatchesLang(v.id, preferZh); });
      var hasMaster = CLOUD_VOICES.some(function(v){ return v.id === savedCMaster && idMatchesLang(v.id, preferZh); });

      var selHost = hasHost ? savedCHost : defCHost;
      var selMaster = hasMaster ? savedCMaster : defCMaster;
      // 若双人模式且两角撞音色且无手动指定，自动错开
      if (!DATA.hideHostVoice && !curCloudHostChoice && !curCloudMasterChoice && selHost === selMaster) {
        selHost = selMaster === defCMaster ? defCHost : defCMaster;
      }

      [
        { el: hostVoiceSel, selected: selHost },
        { el: masterVoiceSel, selected: selMaster }
      ].forEach(function(pair){
        pair.el.innerHTML = '';
        CLOUD_VOICES.forEach(function(v){
          var opt = document.createElement('option');
          opt.value = v.id;
          opt.textContent = v.label;
          if (v.id === pair.selected) opt.selected = true;
          pair.el.appendChild(opt);
        });
      });

      btnPlay.textContent = isPlaying ? '⏸ 暂停' : getPlayBtnIdleText();
      return;
    }

    // 浏览器原生模式
    if (!window.speechSynthesis) {
      btnPlay.textContent = isPlaying ? '⏸ 暂停' : getPlayBtnIdleText();
      return;
    }
    var rawVoices = window.speechSynthesis.getVoices() || [];
    if (!rawVoices.length) {
      btnPlay.textContent = isPlaying ? '⏸ 暂停' : getPlayBtnIdleText();
      return;
    }

    sortedVoices = rawVoices.slice().sort(function(a, b){
      return scoreVoice(b, preferZh) - scoreVoice(a, preferZh);
    });

    var savedHost = curHostChoice || (DATA.syncCanvasUserVoice
      ? (readPref('ms_canvas_user_voice') || readPref('ms_host_voice'))
      : (readPref('ms_host_voice') || readPref('ms_canvas_user_voice')));
    var savedMaster = curMasterChoice || readPref('ms_master_voice');

    var zhPool = sortedVoices.filter(function(v){ return voiceMatchesLang(v, preferZh); });
    if (!zhPool.length) zhPool = sortedVoices;

    var defaultHost = (zhPool[0] && zhPool[0].name) || '';
    var defaultMasterObj = zhPool.find(function(v){
      var n = (v.name || '').toLowerCase();
      return v.name !== defaultHost && (n.indexOf('yunxi') >= 0 || n.indexOf('yunjian') >= 0 || n.indexOf('male') >= 0);
    }) || zhPool[1] || zhPool[0];
    var defaultMaster = (defaultMasterObj && defaultMasterObj.name) || defaultHost;

    var hostObj = savedHost && sortedVoices.find(function(v){ return v.name === savedHost; });
    var masterObj = savedMaster && sortedVoices.find(function(v){ return v.name === savedMaster; });
    var validSavedHost = (hostObj && voiceMatchesLang(hostObj, preferZh)) ? hostObj.name : '';
    var validSavedMaster = (masterObj && voiceMatchesLang(masterObj, preferZh)) ? masterObj.name : '';

    [
      { el: hostVoiceSel, saved: validSavedHost || defaultHost },
      { el: masterVoiceSel, saved: validSavedMaster || defaultMaster }
    ].forEach(function(pair){
      pair.el.innerHTML = '';
      sortedVoices.forEach(function(v){
        var opt = document.createElement('option');
        opt.value = v.name;
        var isHi = /natural|neural|online|google/i.test(v.name || '');
        opt.textContent = (isHi ? '✨ ' : '') + v.name + ' (' + v.lang + ')';
        if (v.name === pair.saved) opt.selected = true;
        pair.el.appendChild(opt);
      });
    });

    btnPlay.textContent = isPlaying ? '⏸ 暂停' : getPlayBtnIdleText();
  }

  // Web Audio 柔和宇宙氛围音景
  var audioCtx = null, bgmGain = null, bgmNodes = [];
  function ensureBgm() {
    if (!bgmOn) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) {
        audioCtx = new AC();
        bgmGain = audioCtx.createGain();
        bgmGain.gain.value = 0.032;
        var filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        bgmGain.connect(filter);
        filter.connect(audioCtx.destination);
        [110, 164.81, 220, 277.18].forEach(function(freq, i){
          var osc = audioCtx.createOscillator();
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          var g = audioCtx.createGain();
          g.gain.value = 0.25 / (i + 1);
          osc.connect(g); g.connect(bgmGain);
          osc.start();
          bgmNodes.push(osc);
        });
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      if (bgmGain) bgmGain.gain.setTargetAtTime(isPlaying ? 0.025 : 0.008, audioCtx.currentTime, 0.3);
    } catch(e){}
  }

  function duckBgm(speaking) {
    if (audioCtx && bgmGain) {
      try {
        var target = (bgmOn && isPlaying) ? (speaking ? 0.02 : 0.042) : 0.0001;
        bgmGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.25);
      } catch(e){}
    }
  }

  segments.forEach(function(seg, i){
    var div = document.createElement('div');
    div.className = 'ms-ap-seg ' + (seg.role === 'host' ? 'is-host' : 'is-master');
    var head = document.createElement('div');
    head.className = 'ms-ap-seg-head';
    var sp = document.createElement('span');
    sp.textContent = seg.speaker || (seg.role === 'host' ? '主持人' : '大师');
    var num = document.createElement('span');
    num.textContent = '#' + (i + 1);
    head.appendChild(sp);
    head.appendChild(num);
    var txt = document.createElement('div');
    txt.className = 'ms-ap-seg-txt';
    txt.textContent = seg.text || '';
    div.appendChild(head);
    div.appendChild(txt);
    div.addEventListener('click', function(){ playFrom(i); });
    listEl.appendChild(div);
  });

  function updateHighlight(extraStatus) {
    var nodes = listEl.querySelectorAll('.ms-ap-seg');
    nodes.forEach(function(n, idx){
      n.classList.toggle('is-active', idx === curIdx);
      if (idx === curIdx && isPlaying) n.scrollIntoView({ behavior:'smooth', block:'nearest' });
    });
    if (extraStatus) {
      segProgress.textContent = extraStatus;
    } else {
      segProgress.textContent = (segments.length ? (curIdx + 1) : 0) + ' / ' + segments.length;
    }
    var seg = segments[curIdx];
    if (seg) {
      cueSpeaker.textContent = seg.speaker || 'MiaoStar';
      cueText.textContent = seg.visualCue || (seg.text || '').slice(0, 32);
    }
  }

  function pickBrowserVoice(role) {
    if (!sortedVoices.length) populateVoiceSelectors();
    var targetName = role === 'host' ? hostVoiceSel.value : masterVoiceSel.value;
    return sortedVoices.find(function(v){ return v.name === targetName; }) || sortedVoices[0] || null;
  }

  function pickCloudVoiceId(role, cfg) {
    var sel = role === 'host' ? hostVoiceSel.value : masterVoiceSel.value;
    if (sel && CLOUD_VOICES.some(function(v){ return v.id === sel; })) return sel;
    return role === 'host' ? 'zh-CN-XiaoxiaoNeural' : (cfg.voice || 'zh-CN-YunxiNeural');
  }

  function fetchCloudAudioUrl(text, voiceId, speedVal, cfg) {
    var cKey = cfg.endpoint + '::' + voiceId + '::' + speedVal + '::' + text;
    if (audioUrlCache.has(cKey)) {
      return Promise.resolve(audioUrlCache.get(cKey));
    }
    var headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers['Authorization'] = 'Bearer ' + cfg.apiKey;
    return fetch(cfg.endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        model: 'tts-1',
        input: text,
        voice: voiceId,
        speed: speedVal
      })
    }).then(function(res){
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.blob();
    }).then(function(blob){
      if (!blob || blob.size === 0 || /json|html|text/i.test(blob.type || '')) {
        throw new Error('返回格式非音频');
      }
      var objUrl = URL.createObjectURL(blob);
      audioUrlCache.set(cKey, objUrl);
      return objUrl;
    });
  }

  function prefetchNext(nextIdx, cfg) {
    if (nextIdx >= segments.length) return;
    var nextSeg = segments[nextIdx];
    var nextText = String(nextSeg.text || '').trim();
    if (!nextText) return;
    var nextVoice = pickCloudVoiceId(nextSeg.role, cfg);
    var nextSpeed = Math.max(0.5, Math.min(2.0, +(Number(nextSeg.rate || 1) * (parseFloat(speedSel.value) || 1)).toFixed(2)));
    fetchCloudAudioUrl(nextText, nextVoice, nextSpeed, cfg).catch(function(){});
  }

  var activeUtterance = null;
  var lastCancelAt = 0;
  var needVoiceRefresh = false;

  function stopPlayback() {
    playToken++;
    isPlaying = false;
    activeUtterance = null;
    btnPlay.textContent = getPlayBtnIdleText();
    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
    if (curAudio) {
      try { curAudio.pause(); curAudio.onended = null; curAudio.onerror = null; curAudio = null; } catch(e){}
    }
    try {
      if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending || window.speechSynthesis.paused)) {
        window.speechSynthesis.cancel();
        lastCancelAt = Date.now();
      }
    } catch(e){}
    duckBgm(false);
    if (needVoiceRefresh) {
      needVoiceRefresh = false;
      populateVoiceSelectors();
    }
  }

  function playBrowserSegment(idx, token, retryStage, pause, seg, text) {
    if (token !== playToken) return;
    if (window.speechSynthesis && window.speechSynthesis.paused) {
      try { window.speechSynthesis.resume(); } catch(e){}
    }
    if (!window.speechSynthesis || !text) {
      fallbackTimer = setTimeout(function(){ playSegment(idx + 1, token, 0); }, Math.max(1500, text.length * 160));
      return;
    }

    if (!sortedVoices.length) {
      var raw = window.speechSynthesis.getVoices() || [];
      var preferZh = /[\u4e00-\u9fff]/.test(text);
      sortedVoices = raw.slice().sort(function(a, b){ return scoreVoice(b, preferZh) - scoreVoice(a, preferZh); });
    }
    var v = null;
    if (retryStage >= 2) {
      var isZh = /[\u4e00-\u9fff]/.test(text);
      v = sortedVoices.find(function(item){
        return item.localService && voiceMatchesLang(item, isZh);
      }) || sortedVoices.find(function(item){ return item.localService; }) || null;
    } else {
      v = pickBrowserVoice(seg.role);
    }

    var utter = new SpeechSynthesisUtterance(text);
    if (v) utter.voice = v;
    utter.lang = (v && v.lang) || (/[\u4e00-\u9fff]/.test(text) ? 'zh-CN' : 'en-US');

    var baseSpeed = parseFloat(speedSel.value) || 1;
    utter.rate = Math.max(0.6, Math.min(1.8, (Number(seg.rate) || 1) * baseSpeed));
    var isNeural = v && /natural|neural|online/i.test(v.name || '');
    var defaultPitch = isNeural ? (seg.role === 'host' ? 1.02 : 0.98) : (seg.role === 'host' ? 1.05 : 0.95);
    utter.pitch = Math.max(0.7, Math.min(1.4, Number(seg.pitch) ? ((Number(seg.pitch) + defaultPitch) / 2) : defaultPitch));
    activeUtterance = utter;

    utter.onend = function(){
      if (token !== playToken) return;
      duckBgm(false);
      fallbackTimer = setTimeout(function(){ playSegment(idx + 1, token, 0); }, pause);
    };
    utter.onerror = function(ev){
      if (token !== playToken) return;
      var errCode = ev && ev.error;
      if (errCode === 'canceled' || errCode === 'interrupted') return;
      if (retryStage === 0 && v) {
        fallbackTimer = setTimeout(function(){ playBrowserSegment(idx, token, 1, pause, seg, text); }, 250);
        return;
      }
      if (retryStage === 1 && v && !v.localService) {
        fallbackTimer = setTimeout(function(){ playBrowserSegment(idx, token, 2, pause, seg, text); }, 100);
        return;
      }
      fallbackTimer = setTimeout(function(){ playSegment(idx + 1, token, 0); }, 350);
    };
    window.speechSynthesis.speak(utter);
  }

  function playSegment(idx, token, retryStage) {
    if (token !== playToken) return;
    if (idx >= segments.length) {
      stopPlayback();
      curIdx = 0;
      updateHighlight();
      return;
    }
    retryStage = retryStage || 0;
    curIdx = idx;
    ensureBgm();

    var seg = segments[idx];
    var text = String(seg.text || '').trim();
    var pause = Math.max(180, Math.min(2000, Number(seg.pauseMs) || 350));
    var cfg = readCfg();

    if (cfg.engine === 'cloud' && text) {
      var voiceId = pickCloudVoiceId(seg.role, cfg);
      var speedVal = Math.max(0.5, Math.min(2.0, +(Number(seg.rate || 1) * (parseFloat(speedSel.value) || 1)).toFixed(2)));
      updateHighlight('⏳ 合成 #' + (idx + 1) + '...');

      fetchCloudAudioUrl(text, voiceId, speedVal, cfg).then(function(url){
        if (token !== playToken) return;
        duckBgm(true);
        updateHighlight((idx + 1) + ' / ' + segments.length + ' · ☁️');
        curAudio = new Audio(url);
        curAudio.onended = function(){
          if (token !== playToken) return;
          duckBgm(false);
          fallbackTimer = setTimeout(function(){ playSegment(idx + 1, token, 0); }, pause);
        };
        curAudio.onerror = function(){
          if (token !== playToken) return;
          duckBgm(false);
          fallbackTimer = setTimeout(function(){ playSegment(idx + 1, token, 0); }, 500);
        };
        curAudio.play().catch(function(){
          if (token !== playToken) return;
          updateHighlight('⚠️ 播放受限，已切原生');
          playBrowserSegment(idx, token, 0, pause, seg, text);
        });
        prefetchNext(idx + 1, cfg);
      }).catch(function(err){
        if (token !== playToken) return;
        duckBgm(true);
        updateHighlight('⚠️ 云端异常(' + (err && err.message ? err.message : '失败') + ')，已切原生');
        playBrowserSegment(idx, token, 0, pause, seg, text);
      });
      return;
    }

    duckBgm(true);
    updateHighlight();
    playBrowserSegment(idx, token, retryStage, pause, seg, text);
  }

  function playFrom(idx) {
    stopPlayback();
    if (!segments.length) return;
    isPlaying = true;
    btnPlay.textContent = '⏸ 暂停';
    var tk = ++playToken;
    var elapsed = Date.now() - lastCancelAt;
    var waitMs = (readCfg().engine === 'browser' && lastCancelAt > 0 && elapsed < 180) ? (180 - elapsed) : 0;
    if (waitMs > 0) {
      fallbackTimer = setTimeout(function(){ playSegment(idx, tk, 0); }, waitMs);
    } else {
      playSegment(idx, tk, 0);
    }
  }

  btnPlay.addEventListener('click', function(){
    if (isPlaying) { stopPlayback(); }
    else { playFrom(curIdx >= segments.length ? 0 : curIdx); }
  });
  btnPrev.addEventListener('click', function(){ playFrom(Math.max(0, curIdx - 1)); });
  btnNext.addEventListener('click', function(){ playFrom(Math.min(segments.length - 1, curIdx + 1)); });
  btnBgm.addEventListener('click', function(){
    bgmOn = !bgmOn;
    btnBgm.textContent = bgmOn ? '🌌 氛围音：开' : '🌌 氛围音：关';
    if (bgmOn && isPlaying) ensureBgm();
    duckBgm(isPlaying);
  });
  speedSel.addEventListener('change', function(){ if (isPlaying) playFrom(curIdx); });

  hostVoiceSel.addEventListener('change', function(){
    if (readCfg().engine === 'cloud') {
      curCloudHostChoice = hostVoiceSel.value;
      savePref('ms_cloud_host_voice', curCloudHostChoice);
      if (DATA.syncCanvasUserVoice) savePref('ms_cloud_canvas_user_voice', curCloudHostChoice);
    } else {
      curHostChoice = hostVoiceSel.value;
      savePref('ms_host_voice', curHostChoice);
      if (DATA.syncCanvasUserVoice) savePref('ms_canvas_user_voice', curHostChoice);
    }
    if (isPlaying) playFrom(curIdx);
  });
  masterVoiceSel.addEventListener('change', function(){
    if (readCfg().engine === 'cloud') {
      curCloudMasterChoice = masterVoiceSel.value;
      savePref('ms_cloud_master_voice', curCloudMasterChoice);
    } else {
      curMasterChoice = masterVoiceSel.value;
      savePref('ms_master_voice', curMasterChoice);
    }
    if (isPlaying) playFrom(curIdx);
  });

  // 播放器内嵌语音设置弹窗
  var cfgOverlay = document.getElementById('apCfgOverlay');
  var cfgEngine = document.getElementById('apCfgEngine');
  var cfgEndpoint = document.getElementById('apCfgEndpoint');
  var cfgKey = document.getElementById('apCfgKey');
  var cfgCloudWrap = document.getElementById('apCfgCloudWrap');

  function openInnerCfg() {
    var c = readCfg();
    cfgEngine.value = c.engine;
    cfgEndpoint.value = c.endpoint;
    cfgKey.value = c.apiKey;
    cfgCloudWrap.style.display = c.engine === 'cloud' ? 'flex' : 'none';
    cfgOverlay.classList.add('is-open');
  }
  function closeInnerCfg() {
    cfgKey.value = '';
    cfgOverlay.classList.remove('is-open');
  }

  document.getElementById('btnTtsCfg').addEventListener('click', openInnerCfg);
  document.getElementById('apCfgClose').addEventListener('click', closeInnerCfg);
  document.getElementById('apCfgCancel').addEventListener('click', closeInnerCfg);
  cfgOverlay.addEventListener('click', function(e){ if (e.target === cfgOverlay) closeInnerCfg(); });
  cfgEngine.addEventListener('change', function(){
    cfgCloudWrap.style.display = cfgEngine.value === 'cloud' ? 'flex' : 'none';
  });
  document.getElementById('apCfgSave').addEventListener('click', function(){
    var c = readCfg();
    c.engine = cfgEngine.value === 'browser' ? 'browser' : 'cloud';
    c.endpoint = normEp(cfgEndpoint.value);
    c.apiKey = String(cfgKey.value || '').trim();
    writeCfg(c);
    closeInnerCfg();
    populateVoiceSelectors();
    if (isPlaying) playFrom(curIdx);
  });

  window.addEventListener('pagehide', stopPlayback);
  window.addEventListener('beforeunload', stopPlayback);

  populateVoiceSelectors();
  if (window.speechSynthesis) {
    var onVoicesUpdate = function() {
      if (readCfg().engine === 'cloud') return;
      if (isPlaying && masterVoiceSel.options.length > 0) {
        needVoiceRefresh = true;
        return;
      }
      needVoiceRefresh = false;
      populateVoiceSelectors();
    };
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', onVoicesUpdate);
    } else if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = onVoicesUpdate;
    }
  }

  updateHighlight();

  // 星辰波形画布动画
  var canvas = document.getElementById('waveCanvas');
  var cctx = canvas.getContext('2d');
  var phase = 0;
  function drawWave() {
    var w = canvas.width = canvas.offsetWidth || 640;
    var h = canvas.height = canvas.offsetHeight || 165;
    cctx.clearRect(0, 0, w, h);
    var amp = isPlaying ? 24 : 6;
    phase += isPlaying ? 0.055 : 0.015;
    [
      { color:'rgba(0,229,255,0.32)', mul:1, offset:0 },
      { color:'rgba(197,160,89,0.28)', mul:1.4, offset:1.8 },
      { color:'rgba(102,126,234,0.22)', mul:0.75, offset:3.5 }
    ].forEach(function(layer){
      cctx.beginPath();
      for (var x = 0; x <= w; x += 6) {
        var env = Math.sin((x / w) * Math.PI);
        var y = h / 2 + Math.sin(x * 0.018 * layer.mul + phase + layer.offset) * amp * env;
        if (x === 0) cctx.moveTo(x, y); else cctx.lineTo(x, y);
      }
      cctx.strokeStyle = layer.color;
      cctx.lineWidth = 2;
      cctx.stroke();
    });
    requestAnimationFrame(drawWave);
  }
  requestAnimationFrame(drawWave);
})();
<\/script>
</body>
</html>`;
    }

    // --------------------------------------------------------
    // 样式注入（MiaoStar 宇宙星金 + 极光青美学）
    // --------------------------------------------------------
    function ensureStyles() {
        if (document.getElementById('ms-studio-styles')) return;
        const style = document.createElement('style');
        style.id = 'ms-studio-styles';
        style.textContent = [
            '.ms-overlay{display:none;position:fixed;inset:0;z-index:100000;background:rgba(4,8,16,.82);backdrop-filter:blur(10px);align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;}',
            '.ms-overlay.is-open{display:flex;}',
            '.ms-modal{width:min(1100px,96vw);height:min(90vh,820px);background:linear-gradient(160deg,#0f1724 0%,#0b111e 60%,#11192b 100%);border:1px solid rgba(197,160,89,.38);border-radius:16px;box-shadow:0 28px 80px rgba(0,0,0,.78),0 0 40px rgba(0,229,255,.08);display:flex;flex-direction:column;overflow:hidden;color:#e7e9ea;}',

              /* 滚动条设置 */
            '.ms-modal{color-scheme:dark;}',
            '.ms-modal,.ms-modal *{scrollbar-width:thin;scrollbar-color:rgba(139,152,165,.30) transparent;}',
            '.ms-modal ::-webkit-scrollbar{width:5px;height:5px;}',
            '.ms-modal ::-webkit-scrollbar-track{background:transparent;}',
            '.ms-modal ::-webkit-scrollbar-thumb{background:rgba(139,152,165,.30);border-radius:999px;}',
            '.ms-modal ::-webkit-scrollbar-thumb:hover{background:rgba(0,229,255,.55);}',
            
            '.ms-header{padding:12px 18px;border-bottom:1px solid rgba(197,160,89,.2);background:rgba(15,23,38,.9);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-shrink:0;}',
            '.ms-brand{display:flex;align-items:center;gap:10px;min-width:0;}',
            '.ms-logo{width:32px;height:32px;border-radius:10px;background:linear-gradient(135deg,rgba(197,160,89,.24),rgba(0,229,255,.2));border:1px solid rgba(197,160,89,.5);display:flex;align-items:center;justify-content:center;color:#FFD700;flex-shrink:0;box-shadow:0 0 14px rgba(197,160,89,.2);}',
            '.ms-title-block{min-width:0;}',
            '.ms-title{font-size:15px;font-weight:700;color:#FFD700;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
            '.ms-sub-pill{font-size:11px;font-weight:600;padding:1px 8px;border-radius:999px;background:rgba(0,229,255,.12);color:#00E5FF;border:1px solid rgba(0,229,255,.35);}',
            '.ms-context-line{font-size:11.5px;color:#8b98a5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:62vw;margin-top:2px;}',
            '.ms-close{appearance:none;background:rgba(255,255,255,.05);border:1px solid #38444d;color:#8b98a5;border-radius:8px;width:32px;height:32px;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;}',
            '.ms-close:hover{border-color:#00E5FF;color:#fff;background:rgba(0,229,255,.12);}',

            /* 三模态切换卡片 */
            '.ms-formats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:10px 18px;background:rgba(11,17,30,.7);border-bottom:1px solid #263241;flex-shrink:0;}',
            '@media(max-width:720px){.ms-formats{grid-template-columns:1fr;}}',
            '.ms-fmt-card{appearance:none;text-align:left;padding:9px 12px;border-radius:10px;border:1px solid #2d3a49;background:rgba(22,32,48,.65);cursor:pointer;color:#e7e9ea;transition:all .18s ease;display:flex;align-items:center;gap:10px;}',
            '.ms-fmt-card:hover{border-color:rgba(0,229,255,.45);transform:translateY(-1px);}',
            '.ms-fmt-card.is-active{border-color:#c5a059;background:linear-gradient(135deg,rgba(197,160,89,.16),rgba(0,229,255,.09));box-shadow:0 4px 18px rgba(197,160,89,.14);}',
            '.ms-fmt-icon{font-size:22px;line-height:1;flex-shrink:0;}',
            '.ms-fmt-name{font-size:13.5px;font-weight:700;color:#fff;}',
            '.ms-fmt-card.is-active .ms-fmt-name{color:#FFD700;}',
            '.ms-fmt-desc{font-size:11px;color:#8b98a5;margin-top:2px;}',

            /* 工具控制条 */
            '.ms-toolbar{padding:8px 18px;background:rgba(20,29,43,.85);border-bottom:1px solid #263241;display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex-shrink:0;}',
            '.ms-select,.ms-input{background:#0b111e;color:#e7e9ea;border:1px solid #38444d;border-radius:7px;padding:5px 9px;font-size:12.5px;outline:none;}',
            '.ms-select:focus,.ms-input:focus{border-color:#00E5FF;}',
            '.ms-btn{appearance:none;border:1px solid #38444d;background:#182334;color:#e7e9ea;border-radius:7px;padding:5px 11px;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;transition:all .15s;white-space:nowrap;}',
            '.ms-btn:hover{border-color:#00E5FF;color:#00E5FF;}',
            '.ms-btn:disabled{opacity:.5;cursor:not-allowed;}',
            '.ms-btn-primary{background:rgba(0,229,255,.14);border-color:#00E5FF;color:#00E5FF;}',
            '.ms-btn-gold{background:linear-gradient(135deg,#c5a059,#9a7635);border:none;color:#0b111e;font-weight:700;}',
            '.ms-btn-gold:hover{opacity:.92;color:#0b111e;}',
            '.ms-spacer{flex:1;}',

            /* 状态条与双栏舞台 */
            '.ms-status{padding:5px 18px;font-size:12px;color:#8b98a5;background:rgba(11,17,30,.92);border-bottom:1px solid #222d3b;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-shrink:0;}',
            '.ms-workspace{flex:1;min-height:0;display:grid;grid-template-columns:320px 1fr;overflow:hidden;}',
            '.ms-workspace.is-preview-full{grid-template-columns:0px 1fr;}',
            '@media(max-width:860px){.ms-workspace{grid-template-columns:1fr;grid-template-rows:190px 1fr;}.ms-workspace.is-preview-full{grid-template-rows:0px 1fr;}}',
            '.ms-pane-left{border-right:1px solid #263241;display:flex;flex-direction:column;min-height:0;overflow:hidden;background:rgba(11,17,30,.6);}',
            '.ms-workspace.is-preview-full .ms-pane-left{border-right:none;}',
            '.ms-pane-head{padding:8px 12px;font-size:11.5px;color:#8b98a5;border-bottom:1px solid #222d3b;display:flex;align-items:center;justify-content:space-between;}',
            '.ms-textarea{flex:1;width:100%;box-sizing:border-box;background:transparent;border:none;color:#dbe2e8;padding:12px;font-size:12.5px;line-height:1.6;resize:none;outline:none;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}',
            '.ms-pane-right{position:relative;display:flex;flex-direction:column;min-height:0;background:#070b12;}',
            '.ms-stage-empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px;color:#8b98a5;gap:10px;}',
            '.ms-stage-empty-icon{font-size:40px;filter:drop-shadow(0 0 16px rgba(197,160,89,.35));}',
            '.ms-stage-frame{width:100%;height:100%;border:none;background:#070b12;display:none;}',
            '.ms-stage-frame.is-visible{display:block;}',

            /*语音设置按钮与子弹窗*/
            '.ms-secret-input{-webkit-text-security:disc;text-security:disc;}',
            '.ms-sub-overlay{display:none;position:fixed;inset:0;z-index:100020;background:rgba(4,8,16,.72);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:16px;}',
            '.ms-sub-overlay.is-open{display:flex;}',
            '.ms-sub-modal{width:100%;max-width:460px;background:#131c2b;border:1px solid rgba(197,160,89,.42);border-radius:12px;box-shadow:0 22px 60px rgba(0,0,0,.78);overflow:hidden;color:#e7e9ea;}',
            '.ms-sub-head{padding:12px 16px;border-bottom:1px solid #263241;background:rgba(20,29,43,.9);display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:700;color:#FFD700;}',
            '.ms-sub-body{padding:14px 16px;display:flex;flex-direction:column;gap:11px;font-size:12.5px;}',
            '.ms-sub-field{display:flex;flex-direction:column;gap:5px;}',
            '.ms-sub-field label{font-weight:600;color:#dbe2e8;display:flex;justify-content:space-between;}',
            '.ms-sub-field span{font-weight:400;color:#8b98a5;font-size:11.5px;}',
            '.ms-sub-foot{padding:10px 16px;border-top:1px solid #263241;background:rgba(15,23,38,.9);display:flex;justify-content:flex-end;gap:8px;}',

            /* 底部导出栏 */
            '.ms-footer{padding:9px 18px;border-top:1px solid #263241;background:rgba(15,23,38,.92);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;flex-shrink:0;}',
            '.ms-footer-left,.ms-footer-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}'
        ].join('\n');
        document.head.appendChild(style);
    }

    // --------------------------------------------------------
    // DOM 构建（单例）
    // --------------------------------------------------------
    function ensureDom() {
        ensureStyles();
        if (overlayEl) return;

        overlayEl = document.createElement('div');
        overlayEl.className = 'ms-overlay';
        overlayEl.id = 'miaoStarOverlay';
        overlayEl.innerHTML = [
            '<div class="ms-modal" role="dialog" aria-modal="true">',
            '  <div class="ms-header">',
            '    <div class="ms-brand">',
            '      <div class="ms-logo">',
            '        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">',
            '          <path d="M4 9l2-5 4 3h4l4-3 2 5v5a8 8 0 0 1-16 0V9z"/>',
            '          <path d="M12 10l1.1 2.2 2.4.3-1.8 1.7.4 2.3L12 15.3l-2.1 1.2.4-2.3-1.8-1.7 2.4-.3z" fill="currentColor"/>',
            '        </svg>',
            '      </div>',
            '      <div class="ms-title-block">',
            '        <div class="ms-title">MiaoStar 喵星创意工坊 <span class="ms-sub-pill" id="msMasterBadge">Miao Star</span></div>',
            '        <div class="ms-context-line" id="msContextLine"></div>',
            '      </div>',
            '    </div>',
            '    <button type="button" class="ms-close" id="msCloseBtn" title="关闭 (Esc)">×</button>',
            '  </div>',

            '  <div class="ms-formats" id="msFormatCards"></div>',

            '  <div class="ms-toolbar">',
            '    <select class="ms-select" id="msStyleSelect" title="风格/节奏"></select>',
            '    <button type="button" class="ms-btn" id="msTtsSettingsBtn" title="配置云端语音接口与 API Key" style="display:none;">🎙️ 语音设置</button>',
            '    <select class="ms-select" id="msLlmSelect" title="选择大模型"></select>',
            '    <input type="url" class="ms-input" id="msCustomUrl" placeholder="自定义大模型 URL..." style="display:none;width:190px;" />',
            '    <button type="button" class="ms-btn ms-btn-primary" id="msCopyPromptBtn">① 复制创作提示词</button>',
            '    <button type="button" class="ms-btn" id="msOpenLlmBtn">② 打开大模型</button>',
            '    <button type="button" class="ms-btn ms-btn-gold" id="msAutoRunBtn" style="display:none;">⚡ 自动生成</button>',
            '    <span class="ms-spacer"></span>',
            '    <button type="button" class="ms-btn" id="msTogglePaneBtn">◧ 收起输入栏</button>',
            '  </div>',

            '  <div class="ms-status">',
            '    <span id="msStatusText"></span>',
            '    <span id="msDraftLen" style="white-space:nowrap;">0 字</span>',
            '  </div>',

            '  <div class="ms-workspace" id="msWorkspace">',
            '    <div class="ms-pane-left">',
            '      <div class="ms-pane-head">',
            '        <span id="msPasteHint">粘贴大模型返回的 HTML / JSON</span>',
            '        <div style="display:flex;gap:6px;">',
            '          <button type="button" class="ms-btn" id="msPasteBtn" style="padding:2px 7px;font-size:11px;display:none;">📋 粘贴</button>',
            '          <button type="button" class="ms-btn" id="msClearBtn" style="padding:2px 7px;font-size:11px;">清空</button>',
            '        </div>',
            '      </div>',
            '      <textarea class="ms-textarea" id="msCodeInput" placeholder="在大模型中运行刚刚复制的提示词后，将返回的全部代码或 JSON 粘贴到这里，右侧会立即实时渲染预览..."></textarea>',
            '    </div>',
            '    <div class="ms-pane-right">',
            '      <div class="ms-stage-empty" id="msStageEmpty">',
            '        <div class="ms-stage-empty-icon">✨</div>',
            '        <div style="font-size:14px;font-weight:600;color:#e7e9ea;" id="msEmptyTitle">等待大模型生成多模态作品</div>',
            '        <div style="font-size:12px;max-width:420px;line-height:1.6;" id="msEmptyDesc">点击上方「① 复制创作提示词」→「② 打开大模型」发送提问，然后将结果粘贴到左侧即可实时欣赏与导出。</div>',
            '      </div>',
            '      <iframe class="ms-stage-frame" id="msStageFrame" sandbox="allow-scripts allow-same-origin allow-downloads allow-popups"></iframe>',
            '    </div>',
            '  </div>',

            '  <div class="ms-footer">',
            '    <div class="ms-footer-left">',
            '      <button type="button" class="ms-btn" id="msRenderBtn">▶ 刷新预览</button>',
            '      <button type="button" class="ms-btn" id="msFullscreenBtn">⛶ 全屏体验</button>',
            '    </div>',
            '    <div class="ms-footer-right">',
            '      <button type="button" class="ms-btn" id="msExportJsonBtn" style="display:none;">⬇ 导出剧本 (.json)</button>',
            '      <button type="button" class="ms-btn ms-btn-gold" id="msExportHtmlBtn">⬇ 导出作品 (.html)</button>',
            '    </div>',
            '  </div>',
            '</div>'
        ].join('\n');

        document.documentElement.appendChild(overlayEl);

        els = {
            modal: overlayEl.querySelector('.ms-modal'),
            masterBadge: overlayEl.querySelector('#msMasterBadge'),
            contextLine: overlayEl.querySelector('#msContextLine'),
            closeBtn: overlayEl.querySelector('#msCloseBtn'),
            formatCards: overlayEl.querySelector('#msFormatCards'),
            styleSelect: overlayEl.querySelector('#msStyleSelect'),
            ttsSettingsBtn: overlayEl.querySelector('#msTtsSettingsBtn'),
            llmSelect: overlayEl.querySelector('#msLlmSelect'),
            customUrl: overlayEl.querySelector('#msCustomUrl'),
            copyPromptBtn: overlayEl.querySelector('#msCopyPromptBtn'),
            openLlmBtn: overlayEl.querySelector('#msOpenLlmBtn'),
            autoRunBtn: overlayEl.querySelector('#msAutoRunBtn'),
            togglePaneBtn: overlayEl.querySelector('#msTogglePaneBtn'),
            statusText: overlayEl.querySelector('#msStatusText'),
            draftLen: overlayEl.querySelector('#msDraftLen'),
            workspace: overlayEl.querySelector('#msWorkspace'),
            pasteHint: overlayEl.querySelector('#msPasteHint'),
            pasteBtn: overlayEl.querySelector('#msPasteBtn'),
            clearBtn: overlayEl.querySelector('#msClearBtn'),
            codeInput: overlayEl.querySelector('#msCodeInput'),
            stageEmpty: overlayEl.querySelector('#msStageEmpty'),
            emptyTitle: overlayEl.querySelector('#msEmptyTitle'),
            emptyDesc: overlayEl.querySelector('#msEmptyDesc'),
            stageFrame: overlayEl.querySelector('#msStageFrame'),
            renderBtn: overlayEl.querySelector('#msRenderBtn'),
            fullscreenBtn: overlayEl.querySelector('#msFullscreenBtn'),
            exportJsonBtn: overlayEl.querySelector('#msExportJsonBtn'),
            exportHtmlBtn: overlayEl.querySelector('#msExportHtmlBtn')
        };

        bindEvents();
    }

    let ttsModalEl = null;

    function closeTtsSettingsModal() {
        if (!ttsModalEl) return;
        ttsModalEl.querySelectorAll('input').forEach((inp) => { inp.value = ''; });
        ttsModalEl.remove();
        ttsModalEl = null;
    }

    function openTtsSettingsModal() {
        closeTtsSettingsModal();
        const cfg = loadTtsConfig();

        ttsModalEl = document.createElement('div');
        ttsModalEl.className = 'ms-sub-overlay is-open';
        ttsModalEl.innerHTML = [
            '<div class="ms-sub-modal" role="dialog" aria-modal="true">',
            '  <div class="ms-sub-head">',
            '    <span>🎙️ 分镜台词语音配置</span>',
            '    <button type="button" class="ms-close" id="msTtsClose" style="width:28px;height:28px;">×</button>',
            '  </div>',
            '  <div class="ms-sub-body">',
            '    <div class="ms-sub-field">',
            '      <label>语音引擎</label>',
            '      <select class="ms-select" id="msTtsEngine">',
            '        <option value="cloud">☁️ 云端神经语音 (/v1/audio/speech)</option>',
            '        <option value="browser">💻 浏览器原生语音 (speechSynthesis)</option>',
            '      </select>',
            '    </div>',
            '    <div class="ms-sub-field" id="msTtsCloudGrp1">',
            '      <label>接入点 URL <span>自动补全 /v1/audio/speech</span></label>',
            '      <input type="text" class="ms-input" id="msTtsEndpoint" autocomplete="off" placeholder="' + DEFAULT_TTS_ENDPOINT + '" />',
            '    </div>',
            '    <div class="ms-sub-field" id="msTtsCloudGrp2">',
            '      <label>API Key <span>仅保存在本地 localStorage，不写入导出文件</span></label>',
            '      <input type="text" class="ms-input ms-secret-input" id="msTtsKey" autocomplete="one-time-code" spellcheck="false" data-lpignore="true" data-1p-ignore="true" placeholder="输入你配置的 API_KEY..." />',
            '    </div>',
            '    <div class="ms-sub-field" id="msTtsCloudGrp3">',
            '      <label>默认云端音色</label>',
            '      <select class="ms-select" id="msTtsVoice"></select>',
            '    </div>',
            '  </div>',
            '  <div class="ms-sub-foot">',
            '    <button type="button" class="ms-btn" id="msTtsCancel">取消</button>',
            '    <button type="button" class="ms-btn ms-btn-primary" id="msTtsSave">保存并应用</button>',
            '  </div>',
            '</div>'
        ].join('\n');

        (overlayEl || document.documentElement).appendChild(ttsModalEl);

        const q = (sel) => ttsModalEl.querySelector(sel);
        const engEl = q('#msTtsEngine');
        const epEl = q('#msTtsEndpoint');
        const keyEl = q('#msTtsKey');
        const voiceEl = q('#msTtsVoice');

        CLOUD_TTS_VOICES.forEach((v) => {
            const opt = document.createElement('option');
            opt.value = v.id;
            opt.textContent = v.label;
            voiceEl.appendChild(opt);
        });

        engEl.value = cfg.engine || 'cloud';
        epEl.value = cfg.endpoint || DEFAULT_TTS_ENDPOINT;
        keyEl.value = cfg.apiKey || '';
        voiceEl.value = cfg.voice || 'zh-CN-YunxiNeural';

        const toggleCloud = () => {
            const show = engEl.value === 'cloud';
            q('#msTtsCloudGrp1').style.display = show ? 'flex' : 'none';
            q('#msTtsCloudGrp2').style.display = show ? 'flex' : 'none';
            q('#msTtsCloudGrp3').style.display = show ? 'flex' : 'none';
        };
        toggleCloud();
        engEl.addEventListener('change', toggleCloud);

        ttsModalEl.addEventListener('click', (e) => {
            if (e.target === ttsModalEl) closeTtsSettingsModal();
        });
        q('#msTtsClose').addEventListener('click', closeTtsSettingsModal);
        q('#msTtsCancel').addEventListener('click', closeTtsSettingsModal);
        q('#msTtsSave').addEventListener('click', () => {
            saveTtsConfig({
                engine: engEl.value,
                endpoint: epEl.value,
                apiKey: keyEl.value,
                voice: voiceEl.value
            });
            closeTtsSettingsModal();
            if ((isVideoNarrationStyle() || activeFormat === 'audio') && els.codeInput.value.trim()) {
                renderStagePreview();
            }
            setStatus('✅ 语音设置已保存（云端端点：' + normalizeTtsEndpoint(epEl.value) + '）', '#00ba7c');
        });
    }

    function setStatus(msg, color) {
        if (!els.statusText) return;
        els.statusText.textContent = msg || '';
        els.statusText.style.color = color || '#8b98a5';
    }

    function renderFormatCards() {
        const lang = getLang();
        els.formatCards.innerHTML = '';
        ['album', 'audio', 'video'].forEach((k) => {
            const meta = FORMAT_META[k];
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ms-fmt-card' + (activeFormat === k ? ' is-active' : '');
            btn.innerHTML = '<div class="ms-fmt-icon">' + meta.icon + '</div>'
                + '<div><div class="ms-fmt-name">' + escapeHtml(meta.label[lang] || meta.label['zh-CN']) + '</div>'
                + '<div class="ms-fmt-desc">' + escapeHtml(meta.desc[lang] || meta.desc['zh-CN']) + '</div></div>';
            btn.addEventListener('click', () => switchFormat(k));
            els.formatCards.appendChild(btn);
        });
    }

    function renderStyleOptions() {
        const lang = getLang();
        const meta = FORMAT_META[activeFormat];
        els.styleSelect.innerHTML = '';
        meta.styles.forEach((s) => {
            const opt = document.createElement('option');
            opt.value = s.id;
            opt.textContent = lang === 'en' ? s.en : s.zh;
            els.styleSelect.appendChild(opt);
        });
    }

function isOriginalAudioSelected() {
     return activeFormat === 'audio' && els.styleSelect && els.styleSelect.value === 'original';
 }

 function activateOriginalAudioStage(copyPlainText) {
     const scriptObj = buildOriginalAudioScript(currentCtx);
     if (!scriptObj.segments || scriptObj.segments.length === 0) {
         setStatus('⚠️ 当前没有可朗读的原文内容', '#f59e0b');
         return;
     }
     els.codeInput.dataset.autoOriginal = '1';
     els.codeInput.value = JSON.stringify(scriptObj, null, 2);
     renderStagePreview();

     if (copyPlainText) {
         const plain = scriptObj.segments.map(s => s.text).join('\n');
         copyTextReliable(plain).then((ok) => {
             setStatus(
                 ok
                     ? '🎙️ 原文朗读舞台已就绪（同时已复制纯文本），可在右侧选择声线并点击「▶ 播放」'
                     : '🎙️ 原文朗读舞台已就绪，可在右侧选择声线并点击「▶ 播放」',
                 '#00E5FF'
             );
         });
     } else {
         setStatus('🎙️ 原文朗读舞台已就绪：可在右侧选择声线并点击「▶ 播放」', '#00E5FF');
     }
 }

    function refreshPromptAndCopy(autoCopy) {
        currentPrompt = buildMiaoStarPrompt(activeFormat, els.styleSelect.value, currentCtx);
        if (isVideoNarrationStyle() && !currentPrompt) {
            setStatus('⚠️ 请先在 45秒 / 75秒 / 30秒 模式下生成并粘贴视频 HTML，再选择「生成分镜台词」', '#f59e0b');
            return;
        }
        if (!autoCopy) return;
        copyTextReliable(currentPrompt).then((ok) => {
            const label = isVideoNarrationStyle()
                ? '生成分镜台词'
                : (FORMAT_META[activeFormat].label[getLang()] || FORMAT_META[activeFormat].label['zh-CN']);
            if (ok) {
                setStatus('✅ 已复制「' + label + '」创作提示词（' + currentPrompt.length.toLocaleString('en-US') + ' 字），请发给大模型并将结果粘回左侧', '#00ba7c');
            } else {
                setStatus('⚠️ 请点击「① 复制创作提示词」手动复制后发给大模型', '#f59e0b');
            }
        });
    }

    function buildPlayableHtmlFromRaw(rawText) {
        const raw = String(rawText || '').trim();
        if (!raw) return { html: '', json: null };

        if (activeFormat === 'audio') {
            const parsedJson = extractJsonPayload(raw);
            if (parsedJson && Array.isArray(parsedJson.segments) && parsedJson.segments.length > 0) {
                return { html: buildAudioPlayerHtml(parsedJson, currentCtx), json: parsedJson };
            }
            const htmlDoc = extractHtmlDocument(raw);
            return { html: injectDarkScrollbarPatch(htmlDoc, 'audio'), json: null };
        }

        if (isVideoNarrationStyle()) {
            const parsedJson = extractJsonPayload(raw);
            const list = parsedJson && (Array.isArray(parsedJson.scenes) ? parsedJson.scenes : parsedJson.segments);
            if (parsedJson && Array.isArray(list) && list.length > 0) {
                const videoHtml = getStoredVideoHtml();
                const patchedVideoHtml = videoHtml ? injectDarkScrollbarPatch(videoHtml, 'video') : '';
                return {
                    html: buildNarrationReaderHtml(parsedJson, patchedVideoHtml, currentCtx),
                    json: parsedJson
                };
            }
            const htmlDoc = extractHtmlDocument(raw);
            return { html: injectDarkScrollbarPatch(htmlDoc, 'album'), json: null };
        }

        const htmlDoc = extractHtmlDocument(raw);
        return { html: injectDarkScrollbarPatch(htmlDoc, activeFormat), json: null };
    }

    function stopStageFrameSpeech() {
        try {
            if (!els.stageFrame) return;
            const win = els.stageFrame.contentWindow;
            if (win && win.speechSynthesis &&
                (win.speechSynthesis.speaking || win.speechSynthesis.pending || win.speechSynthesis.paused)) {
                win.speechSynthesis.cancel();
            }
        } catch (e) {}
        try {
            if (els.stageFrame && els.stageFrame.hasAttribute('srcdoc') && window.speechSynthesis &&
                (window.speechSynthesis.speaking || window.speechSynthesis.pending || window.speechSynthesis.paused)) {
                window.speechSynthesis.cancel();
            }
        } catch (e) {}
    }

    function renderStagePreview() {
        const raw = els.codeInput.value.trim();
        els.draftLen.textContent = raw.length.toLocaleString('en-US') + ' 字';
        nodeDraftCache.set(getCacheKey(getCurrentCacheSlot()), raw);

        const isNarration = isVideoNarrationStyle();
        if (els.ttsSettingsBtn) {
            els.ttsSettingsBtn.style.display = (isNarration || activeFormat === 'audio') ? 'inline-flex' : 'none';
        }
        els.exportJsonBtn.textContent = isNarration ? '⬇ 导出分镜台词 (.json)' : '⬇ 导出剧本 (.json)';
        els.exportHtmlBtn.textContent = isNarration ? '⬇ 导出台词网页 (.html)' : '⬇ 导出作品 (.html)';

        if (!raw) {
            els.stageFrame.classList.remove('is-visible');
            els.stageFrame.removeAttribute('srcdoc');
            els.stageEmpty.style.display = 'flex';
            els.exportJsonBtn.style.display = 'none';
            if (isNarration) {
                const hasVideo = !!getStoredVideoHtml();
                els.emptyTitle.textContent = hasVideo ? '已自动读取当前视频 HTML' : '尚未检测到视频 HTML';
                els.emptyDesc.textContent = hasVideo
                    ? '系统已自动生成并复制「分镜台词」提示词，请发给大模型后将返回的 JSON 粘贴到左侧即可阅读与导出。'
                    : '请先切回「45秒 / 75秒 / 30秒」粘贴生成好的视频 HTML，再切换回「生成分镜台词」。';
            } else {
                els.emptyTitle.textContent = '等待大模型生成多模态作品';
                els.emptyDesc.textContent = '点击上方「① 复制创作提示词」→「② 打开大模型」发送提问，然后将结果粘贴到左侧即可实时欣赏与导出。';
            }
            return;
        }

        const built = buildPlayableHtmlFromRaw(raw);
        els.exportJsonBtn.style.display = ((activeFormat === 'audio' || isNarration) && built.json) ? 'inline-flex' : 'none';

        if (!built.html) {
            els.stageFrame.classList.remove('is-visible');
            els.stageEmpty.style.display = 'flex';
            els.emptyTitle.textContent = (activeFormat === 'audio' || isNarration)
                ? '未识别到有效的 JSON 台词或 HTML'
                : '未识别到完整的 <!DOCTYPE html> 代码';
            els.emptyDesc.textContent = '请确保把大模型输出的完整代码块粘贴进来（无需去掉 ``` 标记，系统会自动剥离）。';
            return;
        }

        els.stageEmpty.style.display = 'none';
        els.stageFrame.classList.add('is-visible');
        els.stageFrame.srcdoc = built.html;

        if (isNarration) {
            setStatus('📝 分镜台词已就绪：可直接在右侧浏览器阅读/试听或对照原视频，支持导出台词 JSON 与网页 HTML', '#00E5FF');
        } else if (activeFormat === 'video') {
            setStatus('🎬 HTML 视频舞台已就绪：可直接播放，或点击视频播放器内的「导出视频」生成 .mp4/.webm', '#00E5FF');
        } else if (activeFormat === 'audio') {
            setStatus('🎙️ 有声漫谈舞台已就绪：点击播放器「▶ 播放」即可聆听配乐语音', '#00E5FF');
        } else {
            setStatus('🎨 星际画册舞台已就绪：支持翻页交互与导出离线 HTML', '#00E5FF');
        }
    }

    async function switchFormat(fmt) {
        if (!FORMAT_META[fmt]) return;

        // ⭐ 若当前是「原文朗读」自动生成的 JSON，不污染有声漫谈的大模型草稿缓存
        if (!(activeFormat === 'audio' && els.codeInput.dataset.autoOriginal === '1')) {
            nodeDraftCache.set(getCacheKey(getCurrentCacheSlot()), els.codeInput.value);
        }
        delete els.codeInput.dataset.autoOriginal;

        activeFormat = fmt;
        renderFormatCards();
        renderStyleOptions();
        if (activeFormat === 'video') {
            lastVideoStyle = els.styleSelect.value;
        }

        const cached = nodeDraftCache.get(getCacheKey(getCurrentCacheSlot())) || '';
        els.codeInput.value = cached;
        els.pasteHint.textContent = (activeFormat === 'audio' || isVideoNarrationStyle())
            ? '粘贴大模型返回的 JSON 台词'
            : '粘贴大模型返回的完整 HTML 代码';

        if (cached.trim()) {
            renderStagePreview();
        } else {
            renderStagePreview();
            refreshPromptAndCopy(true);
        }
    }

    async function runAutoPipeline() {
        if (typeof autoRunnerFn !== 'function' || isRunningAuto) return;
        isRunningAuto = true;
        els.autoRunBtn.disabled = true;
        els.autoRunBtn.textContent = '⏳ 自动生成中...';
        setStatus('⚡ MiaoStar Agent 正在自动生成中，请稍候...', '#00E5FF');

        try {
            const prompt = buildMiaoStarPrompt(activeFormat, els.styleSelect.value, currentCtx);
            const output = await autoRunnerFn({
                format: activeFormat,
                style: els.styleSelect.value,
                prompt: prompt,
                context: currentCtx
            });
            if (output) {
                els.codeInput.value = String(output).trim();
                renderStagePreview();
            }
        } catch (err) {
            setStatus('❌ 自动生成失败：' + (err && err.message ? err.message : err), '#f4212e');
        } finally {
            isRunningAuto = false;
            els.autoRunBtn.disabled = false;
            els.autoRunBtn.textContent = '⚡ 自动生成';
        }
    }

    function bindEvents() {
        overlayEl.addEventListener('click', (e) => {
            if (e.target === overlayEl) Studio.close();
        });
        els.closeBtn.addEventListener('click', () => Studio.close());

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            if (ttsModalEl) {
                closeTtsSettingsModal();
                return;
            }
            if (overlayEl && overlayEl.classList.contains('is-open')) {
                Studio.close();
            }
        });

        els.styleSelect.addEventListener('change', () => {
             if (isOriginalAudioSelected()) {
                 activateOriginalAudioStage(false);
                 return;
             }
             // 从「原文朗读」切回需要大模型的模式时，自动清理刚才自动填充的原文 JSON，恢复空白等待粘贴
             if (els.codeInput.dataset.autoOriginal === '1') {
                 delete els.codeInput.dataset.autoOriginal;
                 els.codeInput.value = '';
                 renderStagePreview();
             }

             // 视频分镜台词
            const newStyle = els.styleSelect.value;
            if (activeFormat === 'video') {
                // 先把切换前的输入内容存到对应槽位，互不覆盖
                const prevSlot = lastVideoStyle === 'narration' ? 'video_narration' : 'video';
                nodeDraftCache.set(getCacheKey(prevSlot), els.codeInput.value);
                lastVideoStyle = newStyle;

                const nextSlot = newStyle === 'narration' ? 'video_narration' : 'video';
                const cachedNext = nodeDraftCache.get(getCacheKey(nextSlot)) || '';
                els.codeInput.value = cachedNext;
                els.pasteHint.textContent = newStyle === 'narration'
                    ? '粘贴大模型返回的分镜台词 JSON'
                    : '粘贴大模型返回的完整 HTML 代码';

                renderStagePreview();
                // 切入“生成分镜台词”时，自动提取当前视频 HTML 生成台词提示词并复制；
                // 从“生成分镜台词”切回视频 HTML 时若已有视频代码则直接还原展示，无代码才重新复制提示词
                if (newStyle === 'narration' || !cachedNext.trim()) {
                    refreshPromptAndCopy(true);
                }
                return;
            }
            refreshPromptAndCopy(true);
         });

        els.ttsSettingsBtn.addEventListener('click', () => openTtsSettingsModal());

        els.llmSelect.addEventListener('change', () => {
            const val = els.llmSelect.value;
            localStorage.setItem('qgr_swm_northstar_llm_site', val);
            els.customUrl.style.display = val === 'custom' ? 'inline-block' : 'none';
        });

        els.customUrl.addEventListener('change', () => {
            localStorage.setItem('qgr_swm_northstar_llm_custom_url', els.customUrl.value.trim());
        });

        els.copyPromptBtn.addEventListener('click', () => {
             if (isOriginalAudioSelected()) {
                 activateOriginalAudioStage(true);
                 return;
             }
             refreshPromptAndCopy(true);
       });

        els.openLlmBtn.addEventListener('click', () => {
            let url = els.llmSelect.value;
            if (url === 'custom') {
                url = sanitizeHttpUrl(els.customUrl.value);
                if (!url) {
                    setStatus('❌ 请输入有效的 http/https 自定义网址', '#f4212e');
                    els.customUrl.focus();
                    return;
                }
                els.customUrl.value = url;
                localStorage.setItem('qgr_swm_northstar_llm_custom_url', url);
            }
            window.open(url, '_blank', 'noopener,noreferrer');
            setStatus('已打开大模型窗口，生成完毕后请全选复制代码粘贴回左侧', '#8b98a5');
        });

        els.autoRunBtn.addEventListener('click', () => runAutoPipeline());

        els.togglePaneBtn.addEventListener('click', () => {
            const isFull = els.workspace.classList.toggle('is-preview-full');
            els.togglePaneBtn.textContent = isFull ? '◨ 展开输入栏' : '◧ 收起输入栏';
        });

        //let inputDebounce = null;
        els.codeInput.addEventListener('input', () => {
            delete els.codeInput.dataset.autoOriginal; // ⭐ 用户手动编辑后，解除“自动原文”临时标记
            if (inputDebounce) clearTimeout(inputDebounce);
            inputDebounce = setTimeout(renderStagePreview, 260);
        });

        els.pasteBtn.addEventListener('click', async () => {
            try {
                const clip = await navigator.clipboard.readText();
                if (clip && clip.trim()) {
                    delete els.codeInput.dataset.autoOriginal; // ⭐ 用户粘贴大模型结果后，视为正式草稿
                    els.codeInput.value = clip.trim();
                    renderStagePreview();
                } else {
                    setStatus('⚠️ 剪贴板为空', '#f59e0b');
                }
            } catch (e) {
                setStatus('⚠️ 未获取剪贴板权限，请手动 Ctrl+V 粘贴', '#f59e0b');
            }
        });

        els.clearBtn.addEventListener('click', () => {
            delete els.codeInput.dataset.autoOriginal; // ⭐ 清空时一并清理临时标记
            els.codeInput.value = '';
            renderStagePreview();
            setStatus('已清空当前作品输入', '#8b98a5');
        });

        els.renderBtn.addEventListener('click', () => renderStagePreview());

        els.fullscreenBtn.addEventListener('click', () => {
            if (!els.stageFrame.classList.contains('is-visible')) {
                setStatus('⚠️ 请先生成并预览作品后再全屏', '#f59e0b');
                return;
            }
            if (els.stageFrame.requestFullscreen) {
                els.stageFrame.requestFullscreen().catch(() => {});
            }
        });

        els.exportHtmlBtn.addEventListener('click', () => {
            const built = buildPlayableHtmlFromRaw(els.codeInput.value);
            if (!built.html) {
                setStatus('⚠️ 当前没有可导出的作品 HTML', '#f59e0b');
                return;
            }
            const leaderName = sanitizeFilename(
                (currentCtx && currentCtx.leaderInfo && currentCtx.leaderInfo.name) ||
                (currentCtx && (currentCtx.subjectName || currentCtx.reportTitle)) ||
                'MiaoStar'
            );
            const suffix = isVideoNarrationStyle() ? 'narration_reader' : activeFormat;
            const filename = leaderName + '_MiaoStar_' + suffix + '.html';
            const blob = new Blob([built.html], { type: 'text/html;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setStatus('✅ 已导出 ' + filename, '#00ba7c');
        });

        els.exportJsonBtn.addEventListener('click', () => {
            const built = buildPlayableHtmlFromRaw(els.codeInput.value);
            if (!built.json) return;
            const leaderName = sanitizeFilename(
                (currentCtx && currentCtx.leaderInfo && currentCtx.leaderInfo.name) ||
                (currentCtx && (currentCtx.subjectName || currentCtx.reportTitle)) ||
                'MiaoStar'
            );
            const isNarr = isVideoNarrationStyle();
            const filename = leaderName + '_MiaoStar_' + (isNarr ? 'storyboard_narration.json' : 'audio_script.json');
            const blob = new Blob([JSON.stringify(built.json, null, 2)], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setStatus('✅ 已导出' + (isNarr ? '分镜台词 ' : '音频导演剧本 ') + filename, '#00ba7c');
        });
    }

    // --------------------------------------------------------
    // 公开 API（支持人工交互与未来自动化接入）
    // --------------------------------------------------------
    const Studio = {
        open: async function (ctx) {
            console.log('[MiaoStar] open v20261209 ctx =', ctx);
            ensureDom();

            // ⭐ 1. 每次打开先彻底清空上一个节点的定时器和舞台残留
            closeTtsSettingsModal();
            if (els.ttsSettingsBtn) els.ttsSettingsBtn.style.display = 'none';

            // ⭐ 1. 每次打开先彻底清空上一个节点的定时器和舞台残留
            if (inputDebounce) {
                clearTimeout(inputDebounce);
                inputDebounce = null;
            }
            //nodeDraftCache.clear();
            if (els.codeInput) {
                els.codeInput.value = '';
                delete els.codeInput.dataset.autoOriginal;
            }
            if (els.stageFrame) {
                stopStageFrameSpeech(); // ⬅️ 加在这里
                els.stageFrame.classList.remove('is-visible');
                els.stageFrame.srcdoc = '';
                els.stageFrame.removeAttribute('srcdoc');
            }
            if (els.stageEmpty) els.stageEmpty.style.display = 'flex';
            if (els.exportJsonBtn) els.exportJsonBtn.style.display = 'none';
            if (els.draftLen) els.draftLen.textContent = '0 字';

            setStatus('点击「① 复制创作提示词」后发给大模型', '#8b98a5');

            currentCtx = ctx || {};
            activeFormat = currentCtx.defaultFormat || 'album';

            const leader = currentCtx.leaderInfo || {};
            const htmlMode = typeof isHtmlReportMode === 'function'
                ? isHtmlReportMode(currentCtx)
                : !!(currentCtx.sourceType === 'html' || currentCtx.htmlContent || currentCtx.htmlUrl || currentCtx.reportTitle || (!currentCtx.question && !leader.name));

            els.masterBadge.textContent =
                leader.name || currentCtx.subjectName || currentCtx.categoryLabel || 'Miao Star';

            if (currentCtx.question) {
                els.contextLine.textContent = '问：' + String(currentCtx.question).replace(/\s+/g, ' ').slice(0, 90);
            } else if (currentCtx.reportTitle || currentCtx.fileName) {
                els.contextLine.textContent = '📄 ' + String(currentCtx.reportTitle || currentCtx.fileName).slice(0, 90);
            } else {
                els.contextLine.textContent = '✨ 多模态内容创意工坊';
            }

            // 复用用户此前在大模型工作台记忆的网页大模型选择
            const savedSite = localStorage.getItem('qgr_swm_northstar_llm_site') || DEFAULT_LLM_SITES[0].url;
            els.llmSelect.innerHTML = '';
            DEFAULT_LLM_SITES.forEach((s) => {
                const opt = document.createElement('option');
                opt.value = s.url;
                opt.textContent = s.label;
                if (s.url === savedSite) opt.selected = true;
                els.llmSelect.appendChild(opt);
            });
            els.customUrl.value = localStorage.getItem('qgr_swm_northstar_llm_custom_url') || '';
            els.customUrl.style.display = els.llmSelect.value === 'custom' ? 'inline-block' : 'none';

            els.pasteBtn.style.display = (navigator.clipboard && navigator.clipboard.readText) ? 'inline-flex' : 'none';
            els.autoRunBtn.style.display = typeof autoRunnerFn === 'function' ? 'inline-flex' : 'none';
            els.workspace.classList.remove('is-preview-full');
            els.togglePaneBtn.textContent = '◧ 收起输入栏';

            renderFormatCards();
            renderStyleOptions();
            
            lastVideoStyle = els.styleSelect.value || '45s';

            els.pasteHint.textContent = activeFormat === 'audio'
                ? '粘贴大模型返回的 JSON 剧本'
                : '粘贴大模型返回的完整 HTML 代码';

            if (!overlayEl.classList.contains('is-open')) {
                prevBodyOverflow = document.body.style.overflow;
            }
            document.body.style.overflow = 'hidden';
            overlayEl.classList.add('is-open');

            // ⭐ 2. 若未传 answer/htmlContent 但传了 htmlUrl，先拉取并提取正文
            if (htmlMode && !currentCtx.answer && !currentCtx.htmlContent && currentCtx.htmlUrl && typeof extractTextFromHtmlReport === 'function') {
                setStatus('⏳ 正在拉取并提取 HTML 报告内容，请稍候...', '#00E5FF');
                try {
                    const res = await fetch(currentCtx.htmlUrl, { cache: 'no-store' });
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    currentCtx.htmlContent = await res.text();
                    const parsed = extractTextFromHtmlReport(currentCtx.htmlContent);
                    currentCtx.answer = parsed.text;
                    if (!currentCtx.reportTitle && parsed.docTitle) {
                        currentCtx.reportTitle = parsed.docTitle;
                        els.contextLine.textContent = '📄 ' + parsed.docTitle.slice(0, 90);
                    }
                } catch (err) {
                    setStatus('❌ HTML 内容拉取失败：' + (err && err.message ? err.message : err), '#f4212e');
                    return;
                }
            }

            // ⭐ 3. 在完成 htmlUrl 拉取之后再读取 cached
            const cacheKey = getCacheKey(activeFormat);
            const cached = nodeDraftCache.get(cacheKey) || '';
            console.log('[MiaoStar] cacheKey =', cacheKey, 'cachedLen =', cached.length);
            els.codeInput.value = cached;

            if (cached.trim()) {
                renderStagePreview();
            } else {
                renderStagePreview();
                refreshPromptAndCopy(currentCtx.autoCopy !== false);
            }
        },

        close: function () {
          if (!overlayEl) return;
          closeTtsSettingsModal();
          if (inputDebounce) {
              clearTimeout(inputDebounce);
              inputDebounce = null;
              if (currentCtx && els.codeInput && !(activeFormat === 'audio' && els.codeInput.dataset.autoOriginal === '1')) {
                  nodeDraftCache.set(getCacheKey(getCurrentCacheSlot()), els.codeInput.value.trim());
              }
          }
          overlayEl.classList.remove('is-open');
          if (els.codeInput) {
              els.codeInput.value = '';
              delete els.codeInput.dataset.autoOriginal;
          }
          if (els.stageFrame) {
              stopStageFrameSpeech();
              els.stageFrame.classList.remove('is-visible');
              els.stageFrame.srcdoc = '';
              els.stageFrame.removeAttribute('srcdoc');
          }
          document.body.style.overflow = prevBodyOverflow || '';
      },

        // 预留：未来接入 API / Agent 后注册此钩子即可全自动运行
        setAutoRunner: function (runnerFn) {
            autoRunnerFn = typeof runnerFn === 'function' ? runnerFn : null;
            if (els && els.autoRunBtn) {
                els.autoRunBtn.style.display = autoRunnerFn ? 'inline-flex' : 'none';
            }
        },

        buildPrompt: buildMiaoStarPrompt
    };

    window.MiaoStarStudio = Studio;
})();
