# -*- coding: utf-8 -*-
"""断事图：断事图/*.md → bazi_xiangyi_site/duanshi/*.html

markdown 是源，html 是产物，别手改 html。md 渲染借用命理精讲的 mdlite.py（同一套写法）。
用法：python3 断事图/build.py
"""
import glob, hashlib, html, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'bazi_xiangyi_site', 'duanshi')
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), 'bazi-course'))
import mdlite  # noqa: E402

subprocess.run([sys.executable, os.path.join(HERE, '_mk_wenzhen.py')], check=True)  # 问诊单由各篇汇总，先重做

NAMES = {
    '求人': 'qr', '天气': 'tq', '官职': 'gz', '疾病': 'jb', '公司经营': 'gs',
    '婚姻': 'hy', '官司': 'ss', '房产': 'fc', '学业': 'xy', '出行': 'cx',
    '子女': 'zn', '职业': 'zy', '父母': 'fm', '兄弟朋友': 'xd', '性格': 'xg',
    '失物': 'sw', '财运': 'cy', '感情': 'gq', '意外': 'yw', '寿元': 'sy',
    '小人是非': 'xr', '来意': 'ly', '问诊单': 'wz', '人生年龄': 'nl', '层次': 'cc',
    '合作': 'hz', '考公': 'kg', '示范': 'sf', '流年': 'ln', '进退': 'jt',
    '相貌': 'xm', '玄学': 'xs', '合婚': 'hh', '时辰': 'sc', '化解': 'hj',
}

ORDER = [
    '来意', '时辰', '问诊单', '示范',
    '流年', '性格', '相貌', '官职', '考公', '职业', '进退', '财运', '公司经营', '合作',
    '感情', '婚姻', '合婚', '子女', '疾病', '意外', '寿元', '官司', '房产', '学业',
    '出行', '父母', '兄弟朋友', '小人是非', '失物', '天气', '求人', '玄学', '化解',
    '人生年龄', '层次',
]

GROUPS = [
    ('start', '入门四步', '先走这四步，再翻具体的事', '#a8573f', ['来意', '时辰', '问诊单', '示范']),
    ('ren', '看人', '性格、相貌、层次与年龄尺', '#4d6f99', ['性格', '相貌', '层次', '人生年龄']),
    ('work', '事业财运', '官、职、财、学、合作', '#a8741a', ['官职', '考公', '职业', '进退', '财运', '公司经营', '合作', '学业']),
    ('love', '感情家庭', '感情、婚姻、子女、六亲', '#ad5270', ['感情', '婚姻', '合婚', '子女', '父母', '兄弟朋友']),
    ('fate', '运势健康', '流年、疾病、意外、寿元、化解', '#3d7d5e', ['流年', '疾病', '意外', '寿元', '化解']),
    ('misc', '事件杂项', '官司、房产、出行、失物等', '#6d5e99', ['官司', '房产', '出行', '失物', '小人是非', '天气', '求人', '玄学']),
]

CSS = """
:root{
  --bg:#f5f2eb; --card:#fffdf9; --ink:#2b2723; --ink2:#59534b; --muted:#8c8478;
  --line:#e6dfd2; --acc:#a84e36; --acc-soft:#f7ece8; --soft:#efeae0; --th:#f3eee4;
  --ok:#367550; --ok-soft:#e7f3ec; --bazi:#9c4a32; --liuren:#49598f;
  --shadow:0 1px 2px rgba(45,35,20,.05), 0 6px 18px rgba(45,35,20,.045);
  --radius:14px;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    --bg:#181614; --card:#221f1c; --ink:#e4ded4; --ink2:#b6afa4; --muted:#8c857a;
    --line:#34302a; --acc:#d27d63; --acc-soft:#34231e; --soft:#2a2622; --th:#292521;
    --ok:#74b88e; --ok-soft:#203128; --bazi:#d98468; --liuren:#8da0d8;
    --shadow:0 2px 8px rgba(0,0,0,.35);
  }
}
:root[data-theme="dark"]{
  --bg:#181614; --card:#221f1c; --ink:#e4ded4; --ink2:#b6afa4; --muted:#8c857a;
  --line:#34302a; --acc:#d27d63; --acc-soft:#34231e; --soft:#2a2622; --th:#292521;
  --ok:#74b88e; --ok-soft:#203128; --bazi:#d98468; --liuren:#8da0d8;
  --shadow:0 2px 8px rgba(0,0,0,.35);
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{-webkit-text-size-adjust:100%;max-width:100%;overflow-x:clip}
body{
  margin:0;max-width:100%;overflow-x:clip;background:var(--bg);color:var(--ink);
  font:15.5px/1.8 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
}
main{width:100%;max-width:760px;margin:0 auto;padding:0 16px 88px}

/* 顶栏 */
.top{
  position:sticky;top:0;z-index:20;
  background:color-mix(in srgb,var(--bg) 90%,transparent);
  backdrop-filter:saturate(1.5) blur(12px);-webkit-backdrop-filter:saturate(1.5) blur(12px);
  border-bottom:1px solid var(--line);padding:10px 14px;
  display:flex;gap:8px;align-items:center;
}
.top a{color:var(--ink2);text-decoration:none;font-size:13.5px;white-space:nowrap}
.top b{flex:1;text-align:center;font-size:15px;font-weight:600;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.top-act{display:flex;align-items:center;gap:6px;flex:none}
.top-pill{
  padding:4px 10px;border-radius:999px;background:var(--acc-soft);color:var(--acc)!important;
  font-size:12px!important;font-weight:600;text-decoration:none;
}
.theme-btn{
  border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--muted);
  font-size:12px;padding:4px 10px;cursor:pointer;font-family:inherit;white-space:nowrap;
}

/* 文章抬头 */
.hero{margin:18px 0 12px;padding:0 0 14px;border-bottom:1px solid var(--line)}
.hero-meta{display:flex;align-items:center;gap:8px;margin-bottom:4px}
.hero small{letter-spacing:.18em;color:var(--acc);font-size:11.5px;font-weight:600}
.hero-badge{font-size:11.5px;padding:1px 8px;border-radius:999px;background:var(--soft);color:var(--ink2)}
.hero h1{margin:4px 0 4px;font-family:"Noto Serif SC",Songti SC,serif;font-size:24px;font-weight:600;letter-spacing:.05em;color:var(--ink);line-height:1.35}
.hero p{margin:0;color:var(--ink2);font-size:14px;line-height:1.6}

/* 导读折叠条（收起冗长前言） */
.preface-fold{margin:10px 0 12px;border:1px solid var(--line);border-radius:10px;background:var(--soft);overflow:hidden}
.preface-fold>summary{
  cursor:pointer;list-style:none;padding:9px 13px;font-size:13px;color:var(--ink2);
  display:flex;align-items:center;justify-content:space-between;font-weight:500;
}
.preface-fold>summary::-webkit-details-marker{display:none}
.preface-fold>summary::after{content:"展开 ▾";font-size:11.5px;color:var(--muted)}
.preface-fold[open]>summary::after{content:"收起 ▴"}
.preface-body{padding:2px 13px 12px;border-top:1px dashed var(--line);font-size:13.5px;line-height:1.75;color:var(--ink2)}
.preface-body blockquote{margin:6px 0 0;padding:0;background:none}
.preface-body p{margin:6px 0;font-size:13.5px;color:var(--ink2)}

/* 吸顶学习模式条：极简速读 / 完整深读 / 只看八字 / 只看六壬 */
.study-bar{
  position:sticky;top:46px;z-index:15;
  margin:0 -16px 14px;padding:8px 16px;
  background:color-mix(in srgb,var(--bg) 94%,transparent);
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  border-bottom:1px solid var(--line);
  display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:none;
}
.study-bar::-webkit-scrollbar{display:none}
.sbtn{
  flex:none;border:1px solid var(--line);background:var(--card);color:var(--ink2);
  border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:500;cursor:pointer;
  font-family:inherit;white-space:nowrap;transition:all .15s;
}
.sbtn.on{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}
.sbtn-sp{margin-left:auto}
.sbtn-ghost{background:transparent;border-style:dashed;color:var(--muted);font-size:12px}

/* 核心速记卡（置顶高亮） */
.brief-card{
  margin:0 0 14px;padding:15px 16px 13px;border-radius:var(--radius);
  background:var(--card);border:1px solid color-mix(in srgb,var(--acc) 32%,var(--line));
  border-top:3px solid var(--acc);box-shadow:var(--shadow);
}
.brief-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.brief-hd b{font-family:"Noto Serif SC",Songti SC,serif;font-size:16px;color:var(--acc);letter-spacing:.04em}
.brief-hd span{font-size:11.5px;color:var(--muted)}
.brief-list{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.brief-list li{
  display:flex;align-items:flex-start;gap:9px;font-size:14.5px;line-height:1.68;
  padding:7px 10px;border-radius:9px;background:var(--soft);color:var(--ink);
}
.brief-list li i{
  flex:none;width:20px;height:20px;margin-top:2px;border-radius:6px;
  display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:700;
  background:var(--acc);color:#fff;
}

/* 可折叠模块卡片 */
.sec-card{
  margin:10px 0;border:1px solid var(--line);border-radius:var(--radius);
  background:var(--card);box-shadow:var(--shadow);overflow:hidden;
}
.sec-card[data-hidden="1"]{display:none}
.sec-card>summary{
  cursor:pointer;list-style:none;padding:13px 15px;
  display:flex;align-items:center;gap:9px;user-select:none;
  transition:background .15s;
}
.sec-card>summary::-webkit-details-marker{display:none}
.sec-card>summary:hover{background:color-mix(in srgb,var(--soft) 60%,transparent)}
.sec-card[open]>summary{border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--soft) 50%,var(--card))}
.sec-tag{
  flex:none;padding:2px 8px;border-radius:6px;font-size:11.5px;font-weight:600;
  background:var(--soft);color:var(--ink2);
}
.sec-card.k-bazi .sec-tag{background:color-mix(in srgb,var(--bazi) 14%,transparent);color:var(--bazi)}
.sec-card.k-liuren .sec-tag{background:color-mix(in srgb,var(--liuren) 14%,transparent);color:var(--liuren)}
.sec-card.k-case .sec-tag{background:var(--ok-soft);color:var(--ok)}
.sec-ttl{flex:1;min-width:0;font-family:"Noto Serif SC",Songti SC,serif;font-size:16px;font-weight:600;color:var(--ink);line-height:1.4}
.sec-cnt{flex:none;font-size:11.5px;color:var(--muted);white-space:nowrap}
.sec-ar{flex:none;font-size:16px;color:var(--muted);transition:transform .18s}
.sec-card[open]>summary .sec-ar{transform:rotate(90deg);color:var(--acc)}
.sec-body{padding:12px 15px 16px}
.sec-body>:first-child{margin-top:0}
.sec-body>:last-child{margin-bottom:0}

/* 正文与表格（紧凑清晰、出处弱化） */
h2{font-family:"Noto Serif SC",Songti SC,serif;font-size:18px;font-weight:600;margin:26px 0 10px;padding-bottom:6px;border-bottom:1px solid var(--line);color:var(--ink)}
h3{font-size:15.5px;font-weight:600;margin:20px 0 8px;color:var(--ink);line-height:1.45}
h3::before{content:"";display:inline-block;width:3.5px;height:13px;border-radius:2px;background:var(--acc);margin-right:7px;vertical-align:-1px;opacity:.8}
p,li{font-size:15px;line-height:1.78;color:var(--ink);overflow-wrap:anywhere;word-break:break-word;margin:8px 0}
ul,ol{padding-left:1.3em;margin:8px 0}
li{margin:4px 0}
strong{color:var(--ink);font-weight:600}
blockquote{margin:10px 0;padding:10px 13px;background:var(--soft);border-left:3px solid var(--line);border-radius:0 8px 8px 0;color:var(--ink2)}
blockquote p,blockquote li{margin:4px 0;font-size:14px;color:var(--ink2);line-height:1.7}
pre{
  max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;
  margin:10px 0;padding:10px 12px;background:var(--soft);border:1px solid var(--line);
  border-radius:8px;font-family:inherit;font-size:13.5px;line-height:1.7;color:var(--ink);
  white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;
}
code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.88em;background:var(--soft);padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}
pre code{font-family:inherit;font-size:inherit;white-space:inherit;background:none;padding:0}
.src-tag{display:inline-block;font-size:11.5px;color:var(--muted);background:var(--soft);padding:0 6px;border-radius:4px;margin:0 2px;vertical-align:1px}
hr{border:0;border-top:1px solid var(--line);margin:20px 0}

.tw{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:10px 0;border:1px solid var(--line);border-radius:10px;background:var(--card)}
table{border-collapse:collapse;width:100%;font-size:14px;line-height:1.65}
th{background:var(--th);color:var(--ink2);text-align:left;font-weight:600;font-size:12.5px;white-space:normal}
th,td{padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top;color:var(--ink);min-width:4em;overflow-wrap:anywhere;word-break:break-word}
tr:last-child td{border-bottom:0}
th:first-child,td:first-child{min-width:4.5em;font-weight:500}
table.has-src th:last-child,table.has-src td:last-child{font-size:12px;color:var(--muted);min-width:5.5em;max-width:10em}

/* 手机端多列长表自动转为全宽规则卡：彻底告别 4 列挤成竖条面条 */
@media (max-width:679px){
  .tw.rtable{border:0;background:transparent;overflow:visible;margin:8px 0}
  .tw.rtable table,.tw.rtable tbody{display:block;width:100%}
  .tw.rtable thead{display:none}
  .tw.rtable tr{
    display:block;margin:0 0 8px;padding:10px 12px;
    background:var(--bg);border:1px solid var(--line);border-radius:11px;
  }
  .tw.rtable tr:last-child{margin-bottom:0}
  .tw.rtable td{
    display:block;padding:3px 0;border:0;min-width:0!important;max-width:none!important;
    font-size:14px;line-height:1.68;
  }
  .tw.rtable td:first-child{
    font-size:14.5px;font-weight:600;color:var(--acc);
    padding:0 0 5px;margin-bottom:4px;border-bottom:1px dashed var(--line);
  }
  .tw.rtable td:not(:first-child)::before{
    content:attr(data-lb);display:inline-block;margin-right:6px;
    padding:0 6px;border-radius:5px;background:var(--soft);color:var(--ink2);
    font-size:11px;font-weight:600;vertical-align:1px;
  }
  .tw.rtable table.has-src td:last-child{
    margin-top:4px;padding-top:4px;font-size:11.5px;color:var(--muted);
  }
  .tw.rtable table.has-src td:last-child::before{
    background:transparent;padding:0;color:var(--muted);font-weight:400;content:"出处：";
  }
}

/* 二级子节折叠卡（###）：长模块清爽分层，点哪节展哪节 */
.sub-card{
  margin:8px 0;border:1px solid var(--line);border-radius:11px;
  background:var(--card);overflow:hidden;
}
.sub-card>summary{
  cursor:pointer;list-style:none;padding:10px 12px;
  display:flex;align-items:center;gap:8px;user-select:none;
  font-size:14.5px;font-weight:600;color:var(--ink);line-height:1.4;
}
.sub-card>summary::-webkit-details-marker{display:none}
.sub-card>summary::before{content:"";width:3px;height:13px;border-radius:2px;background:var(--acc);opacity:.75;flex:none}
.sub-card>summary .sub-ttl{flex:1;min-width:0}
.sub-card>summary .sub-cnt{flex:none;font-size:11px;font-weight:400;color:var(--muted)}
.sub-card>summary .sub-ar{flex:none;font-size:14px;color:var(--muted);transition:transform .16s}
.sub-card[open]>summary{border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--soft) 45%,var(--card))}
.sub-card[open]>summary .sub-ar{transform:rotate(90deg);color:var(--acc)}
.sub-body{padding:10px 12px 12px}
.sub-body>:first-child{margin-top:0}
.sub-body>:last-child{margin-bottom:0}

/* 顶部重要提示条（如医学免责提示） */
.warn-banner{
  margin:0 0 12px;padding:9px 13px;border-radius:10px;
  background:var(--acc-soft);border-left:3.5px solid var(--acc);
  font-size:13px;line-height:1.6;color:var(--ink2);
}
.warn-banner p{margin:0;font-size:13px;color:var(--ink2)}

/* 问诊单搜索框 */
.wz-sch{margin:0 0 12px}
.wz-sch input{
  width:100%;height:42px;border:1px solid var(--line);border-radius:12px;
  background:var(--card);color:var(--ink);padding:0 14px;font-size:14.5px;outline:0;
  box-shadow:var(--shadow);
}
.wz-sch input:focus{border-color:var(--acc)}

/* 底部行动卡（已读 + 马上刷题 + 上下篇） */
.foot-card{
  margin:22px 0 0;padding:16px;border-radius:var(--radius);
  background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);
}
.foot-acts{display:flex;gap:10px;flex-wrap:wrap}
.foot-btn{
  flex:1;min-width:130px;padding:11px 14px;border-radius:11px;font-size:14.5px;font-weight:600;
  text-align:center;text-decoration:none;cursor:pointer;font-family:inherit;
  border:1px solid var(--line);background:var(--soft);color:var(--ink);transition:all .15s;
}
.foot-btn.pri{background:var(--acc);border-color:var(--acc);color:#fff}
.foot-btn.done{background:var(--ok-soft);border-color:var(--ok);color:var(--ok)}
.pager{display:flex;justify-content:space-between;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
.pager a{font-size:13px;color:var(--ink2);text-decoration:none;max-width:48%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pager a:hover{color:var(--acc)}
.ext-links{margin:16px 2px 0;font-size:12.5px;color:var(--muted);display:flex;gap:14px;flex-wrap:wrap}
.ext-links a{color:var(--acc);text-decoration:none}
"""

IDX_CSS = """
main.ix{max-width:860px}
.ix-hero{
  margin:14px 0 14px;padding:18px 18px 16px;border-radius:16px;
  background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);
}
.ix-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ix-hero small{display:block;letter-spacing:.2em;color:var(--acc);font-size:11.5px;font-weight:600}
.ix-hero h1{margin:3px 0 4px;font-family:"Noto Serif SC",Songti SC,serif;font-size:24px;font-weight:600;letter-spacing:.05em;color:var(--ink)}
.ix-hero p{margin:0;color:var(--ink2);font-size:13.5px;line-height:1.6}
.ix-prog-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:14px 0 6px;font-size:12.5px;color:var(--ink2)}
.ix-prog-row b{color:var(--acc)}
.prog{height:6px;border-radius:3px;background:var(--soft);overflow:hidden}
.prog i{display:block;height:100%;background:var(--acc);width:0;border-radius:3px;transition:width .3s}
.ix-actions{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
.ix-btn{
  flex:1;min-width:120px;display:inline-flex;align-items:center;justify-content:center;gap:6px;
  padding:9px 14px;border-radius:11px;font-size:13.5px;font-weight:600;text-decoration:none;
  border:1px solid var(--line);background:var(--soft);color:var(--ink);
}
.ix-btn.pri{background:var(--acc);border-color:var(--acc);color:#fff}
.resume{display:none}
.resume.on{display:inline-flex}

.sch{margin:0 0 10px}
.sch input{
  width:100%;height:42px;border:1px solid var(--line);border-radius:12px;
  background:var(--card);color:var(--ink);padding:0 15px;font-size:14.5px;outline:0;
  box-shadow:var(--shadow);
}
.sch input:focus{border-color:var(--acc)}

.cat-pills{display:flex;gap:6px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}
.cat-pills::-webkit-scrollbar{display:none}
.cpill{
  flex:none;border:1px solid var(--line);background:var(--card);color:var(--ink2);
  border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:500;cursor:pointer;font-family:inherit;
}
.cpill.on{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}

.gp{margin:16px 0 0}
.gp h2{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:0;border:0;font-size:16px}
.gp h2::before{content:"";width:4px;height:15px;border-radius:2px;background:var(--c,var(--acc))}
.gp h2 em{font-style:normal;font-size:11.5px;color:var(--muted);font-family:-apple-system,sans-serif;font-weight:400}
.gp h2 small{margin-left:auto;font-size:12px;font-weight:400;color:var(--muted);font-family:-apple-system,sans-serif}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.tl{
  display:flex;gap:10px;align-items:flex-start;padding:12px 12px;border-radius:13px;
  background:var(--card);border:1px solid var(--line);text-decoration:none;color:var(--ink);
  box-shadow:var(--shadow);transition:transform .12s,border-color .15s,box-shadow .15s;
}
.tl:active{transform:scale(.985)}
.tl .ng{
  flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;
  font-style:normal;font-size:15px;font-weight:700;font-family:"Noto Serif SC",Songti SC,serif;
  color:var(--c);background:color-mix(in srgb,var(--c) 13%,transparent);
}
.tl div{min-width:0;flex:1}
.tl b{display:block;font-size:15px;line-height:1.35;font-family:"Noto Serif SC",Songti SC,serif;font-weight:600}
.tl span{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px;font-size:12px;line-height:1.45;color:var(--muted)}
.flow .tl .ng{background:var(--c);color:#fff;border-radius:50%;width:28px;height:28px;font-size:13.5px}
.pg{display:block;font-style:normal;font-size:11px;color:var(--muted);margin-top:5px}
.pg b{display:inline;font:inherit;color:var(--ok);font-weight:600}
.none{display:none;text-align:center;color:var(--muted);padding:32px 0;font-size:14px}
@media (min-width:640px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.flow .grid{grid-template-columns:repeat(4,minmax(0,1fr))}.tl:hover{border-color:color-mix(in srgb,var(--c) 45%,var(--line));transform:translateY(-1px)}}
"""

THEME_JS = '(function(){var b=document.getElementById("themeBtn");if(!b)return;var r=document.documentElement;function e(){var t=r.getAttribute("data-theme");if(t)return t;return(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"}function p(){b.textContent=e()==="dark"?"☀ 白":"☾ 黑"}b.addEventListener("click",function(){var n=e()==="dark"?"light":"dark";r.setAttribute("data-theme",n);try{localStorage.setItem("xy_theme",n)}catch(x){}p()});p()})();'

ARTICLE_JS = """
(function(){
  var KEY_MODE='ds_study_mode';
  var cards=[].slice.call(document.querySelectorAll('.sec-card'));
  var btns=[].slice.call(document.querySelectorAll('.sbtn[data-mode]'));
  function setSubs(card, openAll){
    var subs=[].slice.call(card.querySelectorAll('.sub-card'));
    subs.forEach(function(s, idx){ s.open = openAll ? true : (idx === 0); });
  }
  function applyMode(m){
    btns.forEach(function(b){b.classList.toggle('on',b.dataset.mode===m)});
    cards.forEach(function(c){
      var k=c.dataset.kind||'other';
      var show=true;
      if(m==='bazi') show=(k==='bazi'||k==='summary');
      else if(m==='liuren') show=(k==='liuren'||k==='summary');
      c.dataset.hidden=show?'0':'1';
      if(show){
        if(m==='full'){ c.open=true; setSubs(c,true); }
        else if(m==='bazi'){ c.open=(k==='bazi'); setSubs(c,false); }
        else if(m==='liuren'){ c.open=(k==='liuren'); setSubs(c,false); }
        else { c.open=(k==='bazi'||k==='liuren'||k==='core'); setSubs(c,false); }
      }
    });
    var tog=document.getElementById('togAll');
    if(tog) tog.textContent=(m==='full')?'全部收起':'全部展开';
    try{localStorage.setItem(KEY_MODE,m)}catch(e){}
  }
  btns.forEach(function(b){b.addEventListener('click',function(){applyMode(b.dataset.mode)})});
  var tog=document.getElementById('togAll');
  if(tog){
    tog.addEventListener('click',function(){
      var vis=cards.filter(function(c){return c.dataset.hidden!=='1'});
      var allSubs=[].concat.apply([],vis.map(function(c){return [].slice.call(c.querySelectorAll('.sub-card'))}));
      var anyClosed=vis.some(function(c){return !c.open})||allSubs.some(function(s){return !s.open});
      vis.forEach(function(c){c.open=anyClosed});
      allSubs.forEach(function(s){s.open=anyClosed});
      tog.textContent=anyClosed?'全部收起':'全部展开';
    });
  }
  var wzq=document.getElementById('wzq');
  if(wzq){
    wzq.addEventListener('input',function(){
      var kw=wzq.value.trim();
      cards.forEach(function(c){
        var hit=!kw||c.textContent.indexOf(kw)>=0;
        c.dataset.hidden=hit?'0':'1';
        if(kw&&hit) c.open=true;
      });
    });
  }
  if(btns.length){
    var init='quick';
    try{var sv=localStorage.getItem(KEY_MODE);if(sv&&['quick','full','bazi','liuren'].indexOf(sv)>=0)init=sv}catch(e){}
    if((init==='bazi'&&!cards.some(function(c){return c.dataset.kind==='bazi'}))||
       (init==='liuren'&&!cards.some(function(c){return c.dataset.kind==='liuren'}))){
      init='quick';
    }
    applyMode(init);
  }
  var rb=document.getElementById('rdBtn');
  if(rb){
    var k=rb.dataset.k;
    function g(){try{return JSON.parse(localStorage.getItem('ds-read')||'{}')}catch(e){return{}}}
    function paint(){
      var on=!!g()[k];
      rb.textContent=on?'✓ 已掌握（再点取消）':'☐ 标记为已读';
      rb.classList.toggle('done',on);
    }
    rb.onclick=function(){
      var r=g(); if(r[k]) delete r[k]; else r[k]=Date.now();
      try{localStorage.setItem('ds-read',JSON.stringify(r))}catch(e){}
      paint();
    };
    paint();
  }
})();
"""

def classify_h2(title_text):
    t = re.sub(r'<[^>]+>', '', title_text).strip()
    if '常识' in t:
        return ('common', '常识', False)
    if '八字' in t or '盲派' in t or '排盘的规矩' in t or '时辰不准' in t or '剖腹产' in t:
        return ('bazi', '八字', True)
    if '六壬' in t:
        return ('liuren', '六壬', True)
    if '案例' in t:
        return ('case', '案例', False)
    if '问诊' in t or '开盘' in t or '先断后验' in t or '开口' in t or '核对' in t or '说法与分寸' in t:
        return ('check', '问诊', False)
    if '读完这一篇' in t:
        return ('summary', '小结', False)
    if '速查' in t or '合起来用' in t:
        return ('core', '速查', True)
    return ('other', '要点', True)

def clean_h2_title(t):
    t = re.sub(r'<[^>]+>', '', t).strip()
    t = re.sub(r'^[一二三四五六七八九十]+、', '', t)
    t = re.sub(r'（[^）]*(?:出自|盲派|通解|逐条)[^）]*）', '', t)
    return t.strip()

def enhance_tables(h):
    def repl_tw(m):
        inner = m.group(1)
        ths = [re.sub(r'<[^>]+>', '', t).strip() for t in re.findall(r'<th[^>]*>(.*?)</th>', inner, flags=re.S)]
        if not ths:
            return m.group(0)
        has_src = (ths[-1] == '出处')
        # 3列及以上，或包含较长单元格的表格在手机端自动卡片化
        tds_plain = [re.sub(r'<[^>]+>', '', t).strip() for t in re.findall(r'<td[^>]*>(.*?)</td>', inner, flags=re.S)]
        max_td = max((len(x) for x in tds_plain), default=0)
        is_rtable = (len(ths) >= 3) or (len(ths) == 2 and max_td >= 22)
        if has_src:
            inner = inner.replace('<table>', '<table class="has-src">', 1)
        if is_rtable:
            def tag_tr(rm):
                row_html = rm.group(0)
                idx = [0]
                def tag_td(dm):
                    i = idx[0]
                    idx[0] += 1
                    lb = html.escape(ths[i]) if i < len(ths) else ''
                    return '<td data-lb="%s">' % lb
                return re.sub(r'<td>', tag_td, row_html)
            inner = re.sub(r'<tbody>[\s\S]*?</tbody>', lambda bm: re.sub(r'<tr>[\s\S]*?</tr>', tag_tr, bm.group(0)), inner)
            return '<div class="tw rtable">%s</div>' % inner
        return '<div class="tw">%s</div>' % inner
    return re.sub(r'<div class="tw">([\s\S]*?)</div>', repl_tw, h)

def wrap_subsections(sec_html):
    h3s = re.findall(r'<h3[^>]*>.*?</h3>', sec_html, flags=re.S)
    if len(h3s) < 2:
        return sec_html
    parts = re.split(r'(<h3[^>]*>.*?</h3>)', sec_html, flags=re.S)
    out = [parts[0]] if parts[0].strip() else []
    sub_idx = 0
    for i in range(1, len(parts), 2):
        h3_tag = parts[i]
        sub_body = parts[i + 1] if i + 1 < len(parts) else ''
        htxt = re.sub(r'<[^>]+>', '', h3_tag).strip()
        rows = len(re.findall(r'<tr\b', sub_body)) - len(re.findall(r'<thead>', sub_body))
        lis = len(re.findall(r'<li\b', sub_body))
        cnt = rows if rows > 0 else lis
        cnt_html = ('<span class="sub-cnt">%d 条</span>' % cnt) if cnt > 0 else ''
        open_attr = ' open' if sub_idx == 0 else ''
        out.append(
            '<details class="sub-card"%s><summary><span class="sub-ttl">%s</span>%s<span class="sub-ar">›</span></summary>'
            '<div class="sub-body">%s</div></details>' % (open_attr, html.escape(htxt), cnt_html, sub_body.strip())
        )
        sub_idx += 1
    return ''.join(out)

def decorate_html(h):
    h = re.sub(r'〔([^〕]{1,40})〕', r'<span class="src-tag">\1</span>', h)
    h = enhance_tables(h)
    return h

def split_sections(body_html, is_wenzhen=False, is_shifan=False):
    parts = re.split(r'(<h2 id="[^"]+">.*?</h2>)', body_html, flags=re.S)
    preface = parts[0].strip()
    preface = re.sub(r'<hr\s*/?>\s*$', '', preface).strip()
    sec_cards = []
    kinds_present = set()
    for i in range(1, len(parts), 2):
        h2_tag = parts[i]
        sec_html = parts[i + 1] if i + 1 < len(parts) else ''
        sec_html = re.sub(r'<hr\s*/?>\s*$', '', sec_html).strip()
        m = re.match(r'<h2 id="([^"]+)">(.*?)</h2>', h2_tag, flags=re.S)
        hid, htxt = (m.group(1), m.group(2)) if m else ('sec-' + str(i), '')
        if is_wenzhen:
            kind, tag, default_open = ('check', '问诊', i == 1)
            short_t = re.sub(r'<[^>]+>', '', htxt).strip()
        elif is_shifan:
            kind, tag, default_open = ('core', '步骤', True)
            short_t = re.sub(r'<[^>]+>', '', htxt).strip()
        else:
            kind, tag, default_open = classify_h2(htxt)
            short_t = clean_h2_title(htxt)
        kinds_present.add(kind)
        sub_cnt = len(re.findall(r'<h3\b', sec_html))
        if not sub_cnt:
            sub_cnt = len(re.findall(r'<tr\b', sec_html)) - len(re.findall(r'<thead>', sec_html))
        cnt_lbl = ('%d 节' % sub_cnt) if re.search(r'<h3\b', sec_html) else (('%d 条' % sub_cnt) if sub_cnt > 0 else '')
        sec_html = decorate_html(sec_html)
        if not is_wenzhen and not is_shifan:
            sec_html = wrap_subsections(sec_html)
        open_attr = ' open' if default_open else ''
        card = (
            '<details class="sec-card k-%s" id="%s" data-kind="%s"%s>'
            '<summary><span class="sec-tag">%s</span><span class="sec-ttl">%s</span>'
            '%s<span class="sec-ar">›</span></summary>'
            '<div class="sec-body">%s</div></details>'
        ) % (
            kind, html.escape(hid), kind, open_attr,
            html.escape(tag), html.escape(short_t),
            ('<span class="sec-cnt">%s</span>' % cnt_lbl) if cnt_lbl else '',
            sec_html,
        )
        sec_cards.append(card)
    preface_html = ''
    if preface:
        plain_pre = re.sub(r'<[^>]+>', '', preface).strip()
        if len(plain_pre) <= 160:
            preface_html = '<div class="warn-banner">%s</div>' % decorate_html(preface)
        else:
            preface_html = (
                '<details class="preface-fold"><summary>📖 编排与读法说明（可选）</summary>'
                '<div class="preface-body">%s</div></details>'
            ) % decorate_html(preface)
    return preface_html, ''.join(sec_cards), kinds_present

def build(md_path, prev_info=None, next_info=None):
    base = os.path.splitext(os.path.basename(md_path))[0]
    name = NAMES.get(base, 'page')
    md = open(md_path, encoding='utf-8').read()

    # 读取核心速记 brief 与题数
    brief_items, q_count = [], 0
    _bf = os.path.join(HERE, '题库', base + '.json')
    if os.path.exists(_bf):
        _qd = json.load(open(_bf, encoding='utf-8'))
        brief_items = _qd.get('brief') or []
        q_count = len(_qd.get('qs', [])) - len(_qd.get('off', []))

    title = re.search(r'^# (.+)$', md, re.M).group(1).strip()
    sub = title.split('：', 1)
    short_title = sub[0].replace('断事图 · ', '')
    subtitle = sub[1] if len(sub) > 1 else ''

    body = mdlite.md2html(md, heading_offset=0) if 'heading_offset' in mdlite.md2html.__code__.co_varnames else mdlite.md2html(md)
    body = re.sub(r'<h1[^>]*>.*?</h1>', '', body, count=1, flags=re.S)

    is_wz = (name == 'wz')
    is_sf = (name == 'sf')
    preface_html, secs_html, kinds = split_sections(body, is_wenzhen=is_wz, is_shifan=is_sf)

    # 核心速记卡
    brief_html = ''
    if brief_items:
        lis = ''.join(
            '<li><i>%d</i><span>%s</span></li>' % (idx + 1, decorate_html(html.escape(t)))
            for idx, t in enumerate(brief_items)
        )
        brief_html = (
            '<section class="brief-card">'
            '<div class="brief-hd"><b>⚡ 核心速记（先抓这 %d 条）</b><span>30 秒掌握</span></div>'
            '<ol class="brief-list">%s</ol></section>'
        ) % (len(brief_items), lis)

    # 顶部吸顶模式条
    bar_html = ''
    if is_wz:
        bar_html = '<div class="wz-sch"><input id="wzq" type="search" placeholder="快搜问诊项，如：婚姻 财运 疾病 官司" autocomplete="off"></div>'
    elif not is_sf:
        has_bz = 'bazi' in kinds
        has_lr = 'liuren' in kinds
        bar_btns = [
            '<button type="button" class="sbtn on" data-mode="quick">⚡ 极简速读</button>',
            '<button type="button" class="sbtn" data-mode="full">完整深读</button>',
        ]
        if has_bz:
            bar_btns.append('<button type="button" class="sbtn" data-mode="bazi">只看八字</button>')
        if has_lr:
            bar_btns.append('<button type="button" class="sbtn" data-mode="liuren">只看六壬</button>')
        bar_btns.append('<button type="button" class="sbtn sbtn-ghost sbtn-sp" id="togAll">全部展开</button>')
        bar_html = '<div class="study-bar" role="toolbar" aria-label="阅读模式">%s</div>' % ''.join(bar_btns)

    top_quiz = ('<a class="top-pill" href="lian.html?ch=%s">练 %d 题</a>' % (name, q_count)) if q_count else ''
    quiz_btn = ('<a class="foot-btn pri" href="lian.html?ch=%s">马上练这一篇（%d 题）›</a>' % (name, q_count)) if q_count else ''

    pager_html = ''
    if prev_info or next_info:
        pl = ('<a href="%s.html">‹ 上一篇：%s</a>' % prev_info) if prev_info else '<span></span>'
        nl = ('<a href="%s.html">下一篇：%s ›</a>' % next_info) if next_info else '<span></span>'
        pager_html = '<div class="pager">%s%s</div>' % (pl, nl)

    foot_html = (
        '<section class="foot-card">'
        '<div class="foot-acts">'
        '<button id="rdBtn" type="button" class="foot-btn" data-k="%s">☐ 标记为已读</button>'
        '%s</div>%s</section>'
        '<div class="ext-links"><span>延伸：</span>'
        '<a href="https://nevergiveup0618.github.io/mangpai-course/">盲派八字（课程·题库）</a>'
        '<a href="https://nevergiveup0618.github.io/liuren-course/">六壬神课（课程·案例）</a></div>'
    ) % (html.escape(base), quiz_btn, pager_html)

    page = (
        '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<title>%s · 象义随身</title>'
        '<script>(function(){try{var t=localStorage.getItem("xy_theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();</script>'
        '<style>%s</style></head><body>'
        '<div class="top"><a href="index.html">‹ 断事图</a><b>%s</b>'
        '<div class="top-act">%s<button type="button" class="theme-btn" id="themeBtn">☾ 黑</button></div></div>'
        '<main>'
        '<div class="hero"><div class="hero-meta"><small>断事图</small>%s</div><h1>%s</h1><p>%s</p></div>'
        '%s%s%s%s%s'
        '</main>'
        '<script>%s</script><script>%s</script></body></html>'
    ) % (
        html.escape(title), CSS, html.escape(short_title), top_quiz,
        ('<span class="hero-badge">%d 道自测题</span>' % q_count) if q_count else '',
        html.escape(short_title), html.escape(subtitle),
        bar_html, preface_html, brief_html, secs_html, foot_html,
        THEME_JS, ARTICLE_JS,
    )

    os.makedirs(OUT, exist_ok=True)
    h = hashlib.md5(page.encode()).hexdigest()[:8]
    for old in glob.glob(os.path.join(OUT, name + '.*.html')):
        os.remove(old)
    open(os.path.join(OUT, '%s.%s.html' % (name, h)), 'w', encoding='utf-8').write(page)
    lp = os.path.join(OUT, 'latest.json')
    latest = json.load(open(lp)) if os.path.exists(lp) else {}
    latest[name] = '%s.%s.html' % (name, h)
    json.dump(latest, open(lp, 'w'), ensure_ascii=False, indent=1)
    loader = (
        '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta http-equiv="Cache-Control" content="no-cache"><title>%s</title></head>'
        '<body style="background:#f5f2eb;color:#8c8478;font:15px sans-serif;text-align:center;padding-top:40vh">载入中…'
        '<script>fetch("latest.json",{cache:"no-store"}).then(function(r){return r.json()})'
        '.then(function(m){location.replace(m["%s"]+location.hash)})'
        '.catch(function(){location.replace("%s"+location.hash)});</script></body></html>'
    ) % (html.escape(title), name, latest[name])
    open(os.path.join(OUT, name + '.html'), 'w', encoding='utf-8').write(loader)
    if name == 'gz':
        open(os.path.join(OUT, 'guanzhi.html'), 'w', encoding='utf-8').write(loader)
    print('✓ duanshi/%s.html → %s（%.1f KB）' % (name, latest[name], len(page.encode()) / 1024))


md_files = sorted(
    glob.glob(os.path.join(HERE, '*.md')),
    key=lambda x: ORDER.index(os.path.splitext(os.path.basename(x))[0]) if os.path.splitext(os.path.basename(x))[0] in ORDER else 99,
)
meta_list = []
for p in md_files:
    base = os.path.splitext(os.path.basename(p))[0]
    md = open(p, encoding='utf-8').read()
    t = re.search(r'^# (.+)$', md, re.M).group(1).replace('断事图 · ', '')
    meta_list.append((p, base, NAMES.get(base, 'page'), t))

pages = []
for idx, (p, base, name, t) in enumerate(meta_list):
    prev_i = (meta_list[idx - 1][2], meta_list[idx - 1][3].split('：', 1)[0]) if idx > 0 else None
    next_i = (meta_list[idx + 1][2], meta_list[idx + 1][3].split('：', 1)[0]) if idx + 1 < len(meta_list) else None
    build(p, prev_i, next_i)
    pages.append((base, t))

# 题库：题库/*.json → duanshi/kq_ds.js + lian.html
_cats, _data = [], []
for _p in ORDER:
    _f = os.path.join(HERE, '题库', _p + '.json')
    if not os.path.exists(_f):
        continue
    _d = json.load(open(_f, encoding='utf-8'))
    _cats.append([_d['cat'], _d['title'], _d['cat']])
    _off = set(_d.get('off', []))
    for _n, _q in enumerate(_d['qs'], 1):
        if _n in _off:
            continue
        assert len(_q) == 5 and len(_q[2]) == 3 and len(set([_q[1]] + _q[2])) == 4, (_p, _n, _q[0])
        _data.append(['%s-%02d' % (_d['cat'], _n), _d['cat'], _q[0], _q[1], _q[2], _q[3], _q[4]])
_js = 'const DS_CATS=%s;\nconst DS_DATA=%s;\n' % (json.dumps(_cats, ensure_ascii=False), json.dumps(_data, ensure_ascii=False))
open(os.path.join(OUT, 'kq_ds.js'), 'w', encoding='utf-8').write(_js)
_v = hashlib.md5(_js.encode()).hexdigest()[:8]
open(os.path.join(OUT, 'lian.html'), 'w', encoding='utf-8').write(open(os.path.join(HERE, 'lian.tpl.html'), encoding='utf-8').read().replace('__V__', _v))
print('✓ 题库 %d 篇 %d 题 → duanshi/lian.html' % (len(_cats), len(_data)))

# 目录页
tmap = dict(pages)
used = set()
_nq = {}
for _f in glob.glob(os.path.join(HERE, '题库', '*.json')):
    _dd = json.load(open(_f, encoding='utf-8'))
    _nq[os.path.splitext(os.path.basename(_f))[0]] = (_dd['cat'], len(_dd['qs']) - len(_dd.get('off', [])))

def tile(k, color, step=None):
    t = tmap.get(k, k)
    a, b = (t.split('：', 1) + [''])[:2]
    used.add(k)
    badge = ('<i class="ng" style="--c:%s">%d</i>' % (color, step)) if step else ('<i class="ng" style="--c:%s">%s</i>' % (color, html.escape(k[0])))
    return (
        '<a class="tl" href="%s.html" data-k="%s" data-q="%s" data-p="%s" data-n="%d" style="--c:%s">'
        '%s<div><b>%s</b><span>%s</span><em class="pg"></em></div></a>'
    ) % (
        NAMES.get(k, 'page'), html.escape(k), html.escape(k + a + b),
        _nq.get(k, ('', 0))[0] or NAMES.get(k, ''), _nq.get(k, ('', 0))[1],
        color, badge, html.escape(a), html.escape(b),
    )

pills = ['<button type="button" class="cpill on" data-cat="all">全部（%d）</button>' % len(pages)]
secs = ''
for gid, gname, gdesc, color, keys in GROUPS:
    keys = [k for k in keys if k in tmap]
    pills.append('<button type="button" class="cpill" data-cat="%s">%s</button>' % (gid, gname))
    if gid == 'start':
        body = ''.join(tile(k, color, n + 1) for n, k in enumerate(keys))
        secs += '<section class="gp flow" data-g="%s"><h2>%s<small>%s</small></h2><div class="grid">%s</div></section>' % (gid, gname, gdesc, body)
    else:
        secs += '<section class="gp" data-g="%s" style="--c:%s"><h2>%s<em>%d</em><small>%s</small></h2><div class="grid">%s</div></section>' % (
            gid, color, gname, len(keys), gdesc, ''.join(tile(k, color) for k in keys)
        )
left = [k for k, _ in pages if k not in used]
if left:
    secs += '<section class="gp" data-g="more" style="--c:#8d867b"><h2>更多<em>%d</em></h2><div class="grid">%s</div></section>' % (len(left), ''.join(tile(k, '#8d867b') for k in left))

IDX_JS = """
(function(){
  var KEY='ds-last', curCat='all';
  var tiles=[].slice.call(document.querySelectorAll('.tl'));
  var gps=[].slice.call(document.querySelectorAll('.gp'));
  tiles.forEach(function(t){t.addEventListener('click',function(){try{localStorage.setItem(KEY,t.dataset.k)}catch(e){}})});
  try{
    var k=localStorage.getItem(KEY),t=tiles.filter(function(x){return x.dataset.k===k})[0],r=document.getElementById('resume');
    if(t&&r){r.href=t.getAttribute('href');r.querySelector('b').textContent=t.querySelector('b').textContent;r.classList.add('on')}
  }catch(e){}
  try{
    var rd=JSON.parse(localStorage.getItem('ds-read')||'{}'),qs=JSON.parse(localStorage.getItem('xy_ds_kq_v1')||'{}').q||{};
    var nr=0,td=0,tot=0;
    tiles.forEach(function(t){
      var p=t.dataset.p,n=+t.dataset.n,e=t.querySelector('.pg'),r=!!rd[t.dataset.k],d=0;
      if(n){Object.keys(qs).forEach(function(i){if(i.indexOf(p+'-')===0)d++})}
      tot+=n;td+=d;if(r)nr++;
      var s=[];if(r)s.push('<b>✓ 已读</b>');if(n)s.push(d+'/'+n+' 题');e.innerHTML=s.join(' · ')
    });
    document.getElementById('ovr').innerHTML='已读 <b>'+nr+'</b>/'+tiles.length+' 篇 · 已练 <b>'+td+'</b>/'+tot+' 题';
    var pct=Math.round((nr/tiles.length*0.5+(tot?td/tot*0.5:0))*100);
    document.getElementById('ovpct').textContent=pct+'%';
    document.getElementById('ovb').style.width=pct+'%';
  }catch(e){}
  var q=document.getElementById('q');
  var cpills=[].slice.call(document.querySelectorAll('.cpill'));
  function filter(){
    var w=q.value.trim().split(/\\s+/).filter(Boolean),any=false;
    gps.forEach(function(g){
      var gOk=(curCat==='all'||g.dataset.g===curCat);
      var gAny=false;
      [].forEach.call(g.querySelectorAll('.tl'),function(t){
        var ok=gOk&&w.every(function(x){return t.dataset.q.indexOf(x)>=0});
        t.style.display=ok?'':'none';
        if(ok){gAny=true;any=true;}
      });
      g.style.display=gAny?'':'none';
    });
    document.getElementById('none').style.display=any?'none':'block';
  }
  q.addEventListener('input',filter);
  cpills.forEach(function(p){
    p.addEventListener('click',function(){
      curCat=p.dataset.cat;
      cpills.forEach(function(x){x.classList.toggle('on',x===p)});
      filter();
    });
  });
})();
"""

idx = (
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
    '<title>断事图 · 象义随身</title>'
    '<script>(function(){try{var t=localStorage.getItem("xy_theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();</script>'
    '<style>%s%s</style></head><body>'
    '<div class="top"><a href="../mobile/">‹ 象义随身</a><b>断事图</b><button type="button" class="theme-btn" id="themeBtn">☾ 黑</button></div>'
    '<main class="ix">'
    '<section class="ix-hero">'
    '<div class="ix-top"><div><small>断事图 · %d 篇</small><h1>从一件事读盘</h1>'
    '<p>每篇默认「极简速读」：先抓核心速记，再看八字/六壬干货，案例与常识按需展开。</p></div></div>'
    '<div class="ix-prog-row"><span id="ovr">载入进度…</span><b id="ovpct">0%%</b></div>'
    '<div class="prog"><i id="ovb"></i></div>'
    '<div class="ix-actions">'
    '<a class="ix-btn pri" href="lian.html">⚡ 做题练习（%d 题）</a>'
    '<a class="ix-btn resume" id="resume" href="#">继续：<b></b> ›</a>'
    '</div></section>'
    '<div class="sch"><input id="q" type="search" placeholder="搜一件事，如：婚姻 跳槽 失物 财运" autocomplete="off"></div>'
    '<div class="cat-pills">%s</div>'
    '%s<p class="none" id="none">没有找到，换个词试试。</p></main>'
    '<script>%s</script><script>%s</script></body></html>'
) % (CSS, IDX_CSS, len(pages), len(_data), ''.join(pills), secs, THEME_JS, IDX_JS)

open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(idx)
print('✓ duanshi/index.html（%d 篇）' % len(pages))
