# 选题 NN · 〈一句话标题〉

> 〈类型:反差/痛点/实战/工具…〉 | 变现:〈联盟/咨询/服务…〉 | 状态:⬜ 待制作

> 📖 完整步骤(每步用的 skill/工具/命令)见 `../../00_SOP_选题生产全流程.md`。本文件是单个选题的索引。

## 如何用这个模板开新选题
1. 复制整个 `_模板_新选题/` 文件夹,改名为 `选题NN_关键词/`(NN 取自 `02_选题库.md` 编号)。
2. 按顺序填:`脚本.md` → `分镜表.md` → 配音 → 渲染 → `封面` → `引流产品/`。
3. 每个选题**必配一份引流产品**(见 `引流产品/`),这是把流量沉到私域的钩子。
4. 完成后把本 README 顶部状态改 ✅,并在 `../../04_引流产品…md` 的「选题引流品矩阵」登记一行。

## 本文件夹(交付物清单)
| 文件 | 说明 | 状态 |
|------|------|------|
| `脚本.md` | 完整口播脚本 | ⬜ |
| `分镜表.md` | 镜头 ↔ Remotion 组件 + 时间轴 + 旁白 | ⬜ |
| `封面.png` / `封面源码.html` | canvas-design · Blueprint Gravity 系列 | ⬜ |
| `成片_*.mp4` | 最终成片(`remotion/out/` 的副本) | ⬜ |
| `引流产品/*.md` | 本选题专属免费引流品(源文件)+ 升级路径 | ⬜ |
| `引流产品/*.pdf` | 引流品**可下载交付版**:`python3 tools/md2pdf.py 〈md〉` | ⬜ |

## 对应 Remotion 工程(共享引擎,勿移动)
| 用途 | 路径(相对 `remotion/`) |
|------|------------------------|
| 合成 ID | `TopicNN`(注册在 `src/Root.tsx`) |
| 场景代码 | `src/topicNN/` 或 `src/compositions/TopicNN.tsx` |
| 配音 | `public/*.wav` + `public/*-durations.json` |
| 配音生成脚本 | `scripts/gen-*.sh`(旁白唯一真源,建议每选题都写) |
| 渲染输出 | `out/topicNN.mp4` |

## 重制命令(在 `remotion/` 下执行)
```bash
bash scripts/gen-XX-voiceover.sh   # 改旁白后重生成配音 + durations
npx remotion render TopicNN out/topicNN.mp4 --concurrency=1 --timeout=120000
```
> 改完成片后,把 `out/topicNN.mp4` 复制回本文件夹。
