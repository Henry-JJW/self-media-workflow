# remotion-engine

从内容生产项目里抽出的**可复用 Remotion 组件引擎**——用代码生成视频的通用建造块。

> ⚠️ 这里只有**内容无关的可复用件**。绑定具体作品的 `Root.tsx` / `compositions/` / 各 `topicNN/` 以及渲染产物(`out/`、配音 `public/*.wav`)**不在此仓库**——你需要自己写 `Root.tsx` 注册自己的 composition。

## 组成

| 路径 | 作用 |
|------|------|
| `src/theme.ts` | 视频规格、配色、间距等设计 token |
| `src/fonts.ts` | 字体加载 |
| `src/useBeats.ts` | 节奏 / 时间轴 hook |
| `src/components/` | 通用场景组件:`Background` / `ComparisonTable` / `Sections` / `DecisionTree` |
| `src/b/` | 上述组件的 B 版变体 + `anim.ts` + `SceneFade` 转场 |

## 用法

```bash
npm install
# 自己新建 src/Root.tsx，import 这些组件拼成你的 composition，再 npx remotion studio
```

`package.json` 原本的 entry 指向被排除的 `Root.tsx`,直接 `remotion studio` 会报缺文件——这是预期的,本包是组件库而非可直接渲染的工程。
