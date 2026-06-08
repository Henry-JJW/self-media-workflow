#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2pdf.py — 把 markdown 转成品牌风、可打印的 PDF(引流品/工具通用)。
依赖:仅标准库 + 系统 Google Chrome(headless print-to-pdf)。支持 ```mermaid```。

用法:
  python3 tools/md2pdf.py 输入.md [输出.pdf] [--title "封面主标题"]
"""
import re, sys, html as H, subprocess, tempfile, os
from pathlib import Path

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# ---------- 行内 ----------
def inline(s: str) -> str:
    s = H.escape(s)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', s)
    return s

def is_hr(l): return re.fullmatch(r'\s*-{3,}\s*', l) is not None
def is_table_sep(l): return re.fullmatch(r'\s*\|?[\s:|-]+\|[\s:|-]*', l) is not None and '-' in l

def split_row(l):
    l = l.strip()
    if l.startswith('|'): l = l[1:]
    if l.endswith('|'): l = l[:-1]
    return [c.strip() for c in l.split('|')]

# ---------- 块 ----------
def convert(md: str) -> str:
    lines = md.split('\n')
    out, i, n = [], 0, len(lines)
    while i < n:
        l = lines[i]
        # code fence
        m = re.match(r'\s*```(\w*)', l)
        if m:
            lang = m.group(1); i += 1; buf = []
            while i < n and not re.match(r'\s*```', lines[i]):
                buf.append(lines[i]); i += 1
            i += 1
            body = '\n'.join(buf)
            if lang == 'mermaid':
                out.append(f'<pre class="mermaid">{H.escape(body)}</pre>')
            else:
                out.append(f'<pre class="code"><code>{H.escape(body)}</code></pre>')
            continue
        # blank
        if l.strip() == '':
            i += 1; continue
        # hr
        if is_hr(l):
            out.append('<hr>'); i += 1; continue
        # heading
        hm = re.match(r'(#{1,6})\s+(.*)', l)
        if hm:
            lvl = len(hm.group(1)); out.append(f'<h{lvl}>{inline(hm.group(2).strip())}</h{lvl}>'); i += 1; continue
        # table
        if '|' in l and i + 1 < n and is_table_sep(lines[i+1]):
            head = split_row(l); i += 2; rows = []
            while i < n and '|' in lines[i] and lines[i].strip():
                rows.append(split_row(lines[i])); i += 1
            th = ''.join(f'<th>{inline(c)}</th>' for c in head)
            trs = ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows)
            out.append(f'<table><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table>')
            continue
        # blockquote
        if re.match(r'\s*>\s?', l):
            buf = []
            while i < n and re.match(r'\s*>\s?', lines[i]):
                buf.append(inline(re.sub(r'\s*>\s?', '', lines[i], count=1))); i += 1
            out.append('<blockquote>' + '<br>'.join(buf) + '</blockquote>'); continue
        # unordered list (incl checkbox)
        if re.match(r'\s*[-*]\s+', l):
            items = []
            while i < n and re.match(r'\s*[-*]\s+', lines[i]):
                txt = re.sub(r'\s*[-*]\s+', '', lines[i], count=1)
                cb = re.match(r'\[([ xX])\]\s+(.*)', txt)
                if cb:
                    box = '☑' if cb.group(1).lower() == 'x' else '☐'
                    items.append(f'<li class="task">{box} {inline(cb.group(2))}</li>')
                else:
                    items.append(f'<li>{inline(txt)}</li>')
                i += 1
            out.append('<ul>' + ''.join(items) + '</ul>'); continue
        # ordered list
        if re.match(r'\s*\d+\.\s+', l):
            items = []
            while i < n and re.match(r'\s*\d+\.\s+', lines[i]):
                txt = re.sub(r'\s*\d+\.\s+', '', lines[i], count=1)
                items.append(f'<li>{inline(txt)}</li>'); i += 1
            out.append('<ol>' + ''.join(items) + '</ol>'); continue
        # paragraph
        buf = []
        while i < n and lines[i].strip() and not re.match(r'(#{1,6}\s|\s*[-*]\s|\s*\d+\.\s|\s*>|\s*```)', lines[i]) and not is_hr(lines[i]) and not ('|' in lines[i] and i+1 < n and is_table_sep(lines[i+1])):
            buf.append(inline(lines[i].strip())); i += 1
        if buf: out.append('<p>' + '<br>'.join(buf) + '</p>')
    return '\n'.join(out)

CSS = """
@page { size: A4; margin: 16mm 15mm 18mm; }
* { box-sizing: border-box; }
body { font-family: "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif; color:#11202f; font-size:13px; line-height:1.7; }
.cover { border-bottom:3px solid #1f7d52; padding-bottom:14px; margin-bottom:22px; }
.cover .brand { font-size:11px; letter-spacing:3px; color:#1f7d52; text-transform:uppercase; }
.cover h1.t { font-size:30px; font-weight:800; margin:8px 0 2px; color:#0c1320; line-height:1.2; }
h1 { font-size:23px; font-weight:800; color:#0c1320; margin:26px 0 10px; padding-bottom:6px; border-bottom:2px solid #e3ebf2; }
h2 { font-size:18px; font-weight:700; color:#0c1320; margin:22px 0 8px; padding-left:11px; border-left:5px solid #1f7d52; }
h3 { font-size:15px; font-weight:700; color:#1f7d52; margin:16px 0 6px; }
h4 { font-size:13.5px; font-weight:700; color:#33485e; margin:12px 0 4px; }
p { margin:7px 0; }
strong { color:#0c1320; }
a { color:#1f7d52; text-decoration:none; }
code { font-family:"SF Mono",Menlo,monospace; background:#eef3f1; color:#1f7d52; padding:1px 5px; border-radius:4px; font-size:12px; }
pre.code { background:#0c1320; color:#dfe8f2; padding:12px 14px; border-radius:8px; overflow:auto; font-size:12px; line-height:1.55; }
pre.code code { background:none; color:inherit; padding:0; }
blockquote { margin:10px 0; padding:9px 14px; background:#f1f8f4; border-left:4px solid #46e08f; color:#33485e; border-radius:0 6px 6px 0; }
ul,ol { margin:7px 0 7px 4px; padding-left:22px; }
li { margin:3px 0; }
li.task { list-style:none; margin-left:-18px; }
hr { border:none; border-top:1px solid #e3ebf2; margin:18px 0; }
table { border-collapse:collapse; width:100%; margin:12px 0; font-size:12px; }
th { background:#0c1320; color:#fff; text-align:left; padding:9px 11px; font-weight:600; }
td { padding:8px 11px; border-bottom:1px solid #e6edf3; vertical-align:top; }
tbody tr:nth-child(even) { background:#f6f9fb; }
.mermaid { text-align:center; margin:14px 0; }
h1,h2,h3,h4 { break-after:avoid; }
table,pre,blockquote { break-inside:avoid; }
.foot { margin-top:26px; padding-top:10px; border-top:1px solid #e3ebf2; font-size:10.5px; color:#8aa0b5; text-align:center; }
"""

MERMAID = """
<script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
<script>mermaid.initialize({startOnLoad:true, theme:'neutral', themeVariables:{primaryColor:'#eaf6ee',primaryBorderColor:'#1f7d52',lineColor:'#46a06f',fontFamily:'PingFang SC'}});</script>
"""

def main():
    args = [a for a in sys.argv[1:]]
    title = None
    if '--title' in args:
        ti = args.index('--title'); title = args[ti+1]; del args[ti:ti+2]
    if not args:
        print("用法: python3 tools/md2pdf.py 输入.md [输出.pdf] [--title \"主标题\"]"); sys.exit(1)
    src = Path(args[0]).expanduser()
    dst = Path(args[1]).expanduser() if len(args) > 1 else src.with_suffix('.pdf')
    md = src.read_text(encoding='utf-8')
    # 用首个 # 标题做封面主标(若未显式给 --title)
    if title is None:
        m = re.search(r'^#\s+(.*)', md, re.M)
        title = m.group(1).strip() if m else src.stem
        if m:  # 移除正文里这第一个 H1,避免和封面重复
            md = md[:m.start()] + md[m.end():]
    body = convert(md)
    has_mermaid = 'class="mermaid"' in body
    doc = f"""<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
<style>{CSS}</style></head><body>
<div class="cover"><div class="brand">大模型落地笔记 · A BIG-TECH AI PM</div><h1 class="t">{H.escape(title)}</h1></div>
{body}
<div class="foot">出品:大模型落地笔记 · 一个大厂 AI PM ｜ 通用方法论 + 虚构示例,不含任何企业内部信息</div>
{MERMAID if has_mermaid else ''}
</body></html>"""
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False, encoding='utf-8') as f:
        f.write(doc); html_path = f.name
    budget = '12000' if has_mermaid else '2500'
    cmd = [CHROME, '--headless', '--disable-gpu', '--no-pdf-header-footer',
           f'--print-to-pdf={dst}', f'--virtual-time-budget={budget}',
           f'file://{html_path}']
    r = subprocess.run(cmd, capture_output=True, text=True)
    os.unlink(html_path)
    if dst.exists():
        print(f"✅ {dst}  ({dst.stat().st_size//1024} KB)")
    else:
        print("❌ 生成失败"); print(r.stderr[-500:]); sys.exit(1)

if __name__ == '__main__':
    main()
