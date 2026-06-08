# SOP · 选题生产全流程(从选题到引流品)

> 一条选题从 0 到可发布的标准动作。**以后做新选题,照这份执行。**
> 每步标注:用到的 **skill / 工具**、**命令**、**产出文件**。
> 铁律(贯穿全程):通用方法论 + 虚构脱敏案例,**不出现任何雇主内部信息、真实客户或数据**。

---

## 0. 流程总览

```mermaid
flowchart TD
  A[0 立项·复制模板] --> B[1 脚本]
  B --> C[2 分镜表]
  C --> D[3 配音 gen-*.sh]
  D --> E[4 Remotion 场景]
  E --> F[5 渲染 MP4]
  F --> G[6 封面 canvas-design]
  G --> H[7 引流品 .md + PDF]
  H --> I[8 归档+登记]
  I --> J[9 收尾日记]
```

| 步 | 动作 | skill / 工具 | 主要产出 |
|----|------|-------------|----------|
| 0 | 立项·复制模板 | 文件操作 | `选题/选题NN_关键词/` |
| 1 | 写脚本 | 默认能力 + 模板 | `脚本.md` |
| 2 | 写分镜表 | 默认能力 + 模板 | `分镜表.md` |
| 3 | 配音 | `say`+`afconvert`+`python wave`(系统自带) | `public/*.wav` + `*-durations.json` |
| 4 | Remotion 场景 | **remotion-best-practices** skill(找它用过 **find-skills**) | `src/topicNN/` + `Root.tsx` 注册 |
| 5 | 渲染 | Remotion CLI + 系统 Chrome | `out/topicNN.mp4` |
| 6 | 封面 | **canvas-design** skill + 系统 Chrome 截图 | `封面.png` + `封面源码.html` |
| 7 | 引流品 + PDF | 默认能力 + `tools/md2pdf.py`(系统 Chrome) | `引流产品/*.md` + `*.pdf` |
| 8 | 归档·登记 | 文件操作 | 选题文件夹 + README/矩阵更新 |
| 9 | 收尾 | **usage-diary** skill | 当天使用日记 |

---

## 1. 立项 · 复制模板
1. 从 `02_选题库.md` 选一条,记下编号 NN。
2. 复制骨架并改名:
   ```bash
   cd ~/Desktop/py/自媒体
   cp -r 选题/_模板_新选题 "选题/选题NN_关键词"
   ```
3. 打开新文件夹的 `README.md`,填顶部标题/类型/变现。

**产出**:自包含选题文件夹(含脚本/分镜表/封面/引流产品/README 模板)。

---

## 2. 写脚本(`脚本.md`)
套模板填:钩子(前 8–10s 抛反差/痛点)→ 正文 3–4 段 → 一句话口诀 → 引流(私信「落地」领本选题引流品)。再写标题候选 A/B、封面要点。
- **skill/工具**:默认能力 + 模板。
- **检查**:有没有可截图传播的金句?引流品名是否明确?是否合规(脱敏)?

---

## 3. 写分镜表(`分镜表.md`)
每个镜头对应一个 Remotion 场景组件,写清:画面动效 + 旁白(中)+ beat key + 时间轴。旁白就是配音稿。
- **关键**:时间轴**以配音为准**,这里先估,配音出来后自动对齐(见第 5 步)。

---

## 4. 配音(唯一真源 = 生成脚本)
旁白文本的**唯一真源**是 `remotion/scripts/gen-XX-voiceover.sh`,不要散落别处。
1. 复制参考脚本:
   ```bash
   cp remotion/scripts/gen-t1-voiceover.sh remotion/scripts/gen-NN-voiceover.sh
   ```
2. 改里面的 `keys`(beat 名)和 `texts`(旁白),顺序与 Remotion `SCENES` 一致。
3. 跑:
   ```bash
   cd remotion && bash scripts/gen-NN-voiceover.sh
   ```
- **工具(全系统自带,无需 ffmpeg)**:`say -v Tingting -r 180`(中文 TTS)→ `afconvert -d LEI16@22050 -f WAVE -c 1`(AIFF→WAV)→ `python3 wave`(算时长)。
- **产出**:`remotion/public/NN_*.wav` + `remotion/public/NN-durations.json`。
- **去坑**:旁白别用引号(TTS 读错 + shell 转义),已在脚本里规避。

---

## 5. Remotion 场景(`src/topicNN/`)
搭场景组件,**配音驱动时间轴**:每段时长 = `配音时长 + 0.4s 尾巴(TAIL)`,用 `cumStarts` 串行排布;讲到哪、亮到哪(`useActiveBeat`/`starts`)。在 `src/Root.tsx` 注册 `TopicNN`。
- **skill**:**remotion-best-practices**(当初用 **find-skills** 找到并安装的)。核心红线:
  - ❌ 禁用 CSS `transition`/`animation`(渲染不出)→ ✅ 用 `interpolate` + `Easing.bezier`
  - 打字机用**字符串 slice**,不用 CSS
  - 字体别在模块顶层 `loadFont`(会 delayRender 失败)→ 用系统字体
- **复用**:`src/useBeats.ts`(cumStarts/useReveal/useActiveBeat/useCamera)、`src/theme.ts`(品牌色,绿 `#46e08f`)、`src/topic01/anim.ts`(revealAt/typed/countUp/progress)。

---

## 6. 渲染 MP4
```bash
cd remotion
pkill -f "remotion studio"   # studio 和 render 抢 Chrome 会超时,先杀
npx remotion render TopicNN out/topicNN.mp4 --concurrency=1 --timeout=120000
cp out/topicNN.mp4 "../选题/选题NN_关键词/成片_topicNN.mp4"
```
- **工具**:Remotion CLI + **系统 Chrome**(`remotion.config.ts` 里 `Config.setBrowserExecutable(...)` 指向系统 Chrome,避开下载坏渲染器的坑)。
- **产出**:`out/topicNN.mp4` + 选题文件夹里的副本。

---

## 7. 封面(`封面.png`)
- **skill**:**canvas-design**。系列设计哲学已沉淀在 `素材/封面设计哲学_BlueprintGravity.md`(**Blueprint Gravity**:深墨蓝底 + 唯一电光绿强调 + 蓝图栅格 + 临床等宽标签)。新封面**沿用此系列**保持账号视觉统一。
1. 复制一份现成封面源码改文案:
   ```bash
   cp "选题/选题01_80%需求不用AI/封面源码.html" "选题/选题NN_关键词/封面源码.html"
   ```
2. 渲染(1080×1440,3:4):
   ```bash
   CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
   "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
     --window-size=1080,1440 --screenshot="素材/封面_选题NN.png" \
     "file://$PWD/选题/选题NN_关键词/封面源码.html"
   cp "素材/封面_选题NN.png" "选题/选题NN_关键词/封面.png"
   ```
- **要点**:视觉锚点选一个(大数字/关键词/决策图);绿只点关键;两版打磨(去掉悬空噪点元素)。
- **区分**:视频封面 ≠ 产品封面。视频封面讲"这条视频解决啥"。

---

## 8. 引流产品(`引流产品/`)+ PDF
每个选题**必配一份**单点引流品(视频结尾"私信领"的那个)。
- **四原则**:单点极致 / 拿来即用 / 留升级钩子(接工具包+咨询)/ 合规脱敏。
- **别和工具包重复**:它是某个细分钩子(如选题01 是"门口筛选卡",区别于工具1"全套体检")。
1. 写 `引流产品/〈名〉.md`(套 `_模板_新选题/引流产品/引流产品.md`)。
2. **出 PDF(私信发给用户的是 PDF,不是 .md)**:
   ```bash
   python3 tools/md2pdf.py "选题/选题NN_关键词/引流产品/〈名〉.md"
   ```
- **工具**:`tools/md2pdf.py`(只依赖系统 Chrome:品牌封面/页脚 + 表格/清单/打钩样式 + **```mermaid``` 渲染**)。源改了重跑即可。
- **产出**:`引流产品/〈名〉.md` + `〈名〉.pdf`。

---

## 9. 归档与登记
- 选题文件夹保持自包含:`脚本.md / 分镜表.md / 封面.png / 封面源码.html / 成片_*.mp4 / 引流产品/(md+pdf) / README.md`。
- 更新 `选题/选题NN/README.md`:对应 Remotion 合成 ID、源码路径、重渲命令;顶部状态改 ✅。
- 在 `04_引流产品…md` 的「选题引流品矩阵」登记一行。
- 发布后,在 `发布追踪.md` 记一行(播放/互动/涨粉/引流),攒数据找好方向。

---

## 10. 收尾 · 日记
当天工作用 **usage-diary** skill 记一篇(会自动生成 `.md` + `.html`,含 Skill 调用链表)。
> 日期铁律:写**当天**文件,续做旧项目也写今天并挂主线链,**不回改历史日记**。

---

## 附:本项目沉淀的可复用资产
| 资产 | 路径 | 作用 |
|------|------|------|
| 新选题骨架 | `选题/_模板_新选题/` | 复制即用的五件套模板 |
| 配音生成脚本 | `remotion/scripts/gen-t1-voiceover.sh` | 复制改词即生成配音+durations |
| 时间轴框架 | `remotion/src/useBeats.ts`、`topic01/anim.ts` | 配音驱动、reveal/typed/countUp |
| 品牌主题 | `remotion/src/theme.ts`、`素材/封面设计哲学_BlueprintGravity.md` | 颜色/字体/封面美学统一 |
| md→PDF 工具 | `tools/md2pdf.py` | 引流品出品牌风 PDF(含 mermaid) |
| 引流品矩阵 | `04_引流产品…md` | 哪条选题配哪份钩子 + 状态 |

## 附:一条选题的完成度自检
- [ ] 脚本有金句、有明确引流品名、合规脱敏
- [ ] 分镜表镜头 ↔ Remotion 组件一一对应
- [ ] 配音由 `gen-NN-voiceover.sh` 生成(旁白唯一真源)
- [ ] 视频用 interpolate+bezier(无 CSS transition),渲染成功
- [ ] 封面 Blueprint Gravity 系列,1080×1440
- [ ] 引流品 `.md` + `.pdf` 双份,留了升级钩子
- [ ] 选题文件夹自包含 + README/矩阵已登记
- [ ] usage-diary 记录当天
