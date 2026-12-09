# じじいにゅーす｜ニュースを“開けない”学生のための、最初の一歩をつくるアプリ

https://ai-hackathon-lemon.vercel.app/

> **AI Hackathon Origin 2026 PROJECT GROUP賞 受賞作品**
> 「ニュースを見なきゃと思っているのに、結局見ない」——そんな学生が**最初の行動**を起こせる体験を目指しています。

<p>
  <img src="docs/screenshots/home.webp" width="180" alt="ホーム画面">
  <img src="docs/screenshots/cards.webp" width="180" alt="3枚のカードで読む画面">
  <img src="docs/screenshots/done.webp" width="180" alt="読了画面と関連ニュース">
  <img src="docs/screenshots/chat.webp" width="180" alt="じじいに質問できるAIチャット">
  <img src="docs/screenshots/settings.webp" width="180" alt="通知の設定画面">
</p>

---

## アプリ概要（What）

ニュースを読む習慣がない学生でも、**通知 → 1タップ → ざっくり理解**までを短い導線でつなぐWebアプリです。
“読む”の前に“開く”を促すため、通知文面をあえて**おじさん構文**にして、気になって触りたくなるきっかけを作ります。

```
毎朝8時 📣「つなぎの予算8.6兆円⁉️💸 生活に必要なお金は止まらないから安心してネ✨」
   ↓ タップ
3枚のカード：何が起きた？ → なんで？ → 私生活への影響
   ↓ わからない言葉はタップ / じじいにチャットで質問
読了！（連続日数がたまる）→ 関連ニュースへ
```

## なぜ作ったのか（Why）

ハッカソンで、“ニュースを見なきゃと思っているのに行動できていない学生”を対象にしたアプリを開発しました。
課題は、そもそもニュースを見る習慣がないユーザーに**“最初の行動”**を起こしてもらうことでした。
機能を増やすより前に、**行動が変わる導線（体験設計）**を作る必要があると考えました。

## 工夫したポイント（UX / 体験設計）

1. **アカウント登録不要**：保存・既読・通知設定はすべて端末内に保存。「とりあえず触ってみる」ができる
2. **通知文面を“おじさん構文”に**：ニュースそのものではなく、まず“開いてみたくなる”フックを設計
3. **「何が起きた / なんで / 私生活への影響」の3カードUI**：記事を読み切らなくても、短時間で全体像がつかめる
4. **わからないことをすぐ聞けるAIチャット**：用語は黄色い文字をタップで解説、もっと知りたければ「じじい」に質問
5. **続けたくなる仕掛け**：読了画面、連続日数、既読マーク、関連ニュース

## 機能一覧

| 機能 | 内容 |
| --- | --- |
| ホーム | 「今日の3本」（読んだ数の進み具合つき）＋これまでのニュース（カテゴリで絞り込み） |
| 記事 | 3枚のカード（スワイプ / ボタン / キーボードの ←→）、用語解説、読了画面、関連ニュース |
| 出典 | 元記事・一次発表へのリンク、X 公式の埋め込みで元の投稿を表示 |
| AIチャット | Gemini による解説。質問候補、記事に書かれていないことは推測しない |
| 検索 | 半角カナ・全角の違いを吸収、スペース区切りで AND 検索 |
| 保存 | あとで読む記事を端末に保存 |
| 通知 | Web Push。毎朝8時に、選んだカテゴリから1本。テスト通知あり |
| PC表示 | スマホで開くための QR コードを表示 |
| 計測 | 流入元（通知・X・LINE・アプリ内）ごとの閲覧・読了・元記事クリックを日別に集計。`/admin/metrics` で確認 |

## 使用技術（Tech Stack）

- **Next.js 16 (App Router) / React 19 / TypeScript**
- **Tailwind CSS v4 / shadcn/ui**
- **Gemini API**（AIチャット）
- **Web Push**（VAPID）+ **Upstash Redis / Vercel KV**（購読の保存）
- **GitHub Actions**（毎朝の通知配信）
- **Vitest**（ユニットテスト）
- **Vercel**（デプロイ）

## ローカルで動かす

```bash
cd frontend
cp .env.example .env.local   # 必要な値を入れる（下の表を参照）
npm install
npm run dev                   # http://localhost:3000
```

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー |
| `npm run build` | 本番ビルド |
| `npm run lint` | ESLint |
| `npm run typecheck` | 型チェック |
| `npm test` | ユニットテスト |

### 環境変数

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `GEMINI_API_KEY` | チャットを使うなら | Gemini API キー |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | 通知を使うなら | `npx web-push generate-vapid-keys` で作成 |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | 本番で通知を使うなら | 購読情報の保存先（未設定だとメモリ保存で消える） |
| `PUSH_ADMIN_SECRET` | 配信するなら | `/api/push/send`・`/api/push/daily` の認証用 |

## Vercel にデプロイする

1. Vercel で **Add New → Project** からこのリポジトリを選ぶ
2. **Root Directory** を `frontend` にする（Framework は `frontend/vercel.json` で Next.js に固定済み）
3. 上の環境変数を入れて Deploy
4. **Storage**（Marketplace）から Upstash Redis を作ってプロジェクトに接続すると、`KV_REST_API_URL` / `KV_REST_API_TOKEN` が自動で入る

> リポジトリ直下の `vercel.json` は、Root Directory をリポジトリ直下のままにしている既存プロジェクト用の設定です。Root Directory を `frontend` にしたプロジェクトでは使われません。

## Push通知

### 動作確認

1. スマホでデプロイURLを開く（iPhone は Safari で開いて **共有 → ホーム画面に追加** し、ホーム画面のアイコンから開く）
2. 「設定」タブ → **このスマホで通知を受け取る**
3. **テスト通知を送る** → アプリを閉じて10秒待つ → 届いた通知をタップすると記事が開く

### 毎朝の自動配信

`.github/workflows/daily-push.yml` が毎朝 8:00（JST）に `/api/push/daily` を呼び、各端末の通知カテゴリに合う「今日の1本」を送ります。
GitHub の **Settings → Secrets and variables → Actions** に次の2つを登録すると動きます（未登録ならスキップ）。

- `APP_URL`：例 `https://ai-hackathon-lemon.vercel.app`
- `PUSH_ADMIN_SECRET`：Vercel の環境変数と同じ値

手動で特定の記事を送ることもできます。

```bash
curl -X POST "$APP_URL/api/push/send" \
  -H "Authorization: Bearer $PUSH_ADMIN_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"articleId":"20"}'
```

## ニュースの出典

カードは元のニュースをもとに独自にまとめた解説で、記事の本文は使いません。各記事に元記事・一次発表へのリンクを付け、読み終えたあとに「元のニュース」として表示します。
記事データの書き方と、デモ記事の出典の調査結果は [docs/news-sources.md](docs/news-sources.md) にまとめています。

## 数字の見方（計測）

このアプリの目的は「ニュースを知るきっかけ」をつくることなので、次の3つを数えています。個人を特定する情報（ID・Cookie など）は記録せず、**日付 × 記事 × 流入元ごとの回数だけ**を保存します（保存先は通知と同じ KV、90日で自動削除）。

| 数字 | 意味 |
| --- | --- |
| 記事を開いた | きっかけが届いたか |
| 読了率（読了 ÷ 開いた） | 3枚が読みやすいか |
| **元記事へ進んだ率**（元記事クリック ÷ 読了） | きっかけが本当の関心につながったか。一番大事な数字 |

- 確認：`/admin/metrics` を開いて `PUSH_ADMIN_SECRET` を入力（API なら `GET /api/metrics/summary?days=7`）
- 流入元は記事 URL の `?via=` で判定します。**X や LINE に載せるリンクには必ず付けてください**
  - X：`https://ai-hackathon-lemon.vercel.app/news/20?via=x`
  - LINE：`…/news/20?via=line`
  - 通知は自動で `?via=push` が付きます。付いていないリンクは「直接・その他」、アプリ内の移動は「アプリ内」になります

## ディレクトリ構成

```
frontend/src
├── app/                 # ルーティング・API（/api/chat, /api/push/*）
├── page-components/     # ページごとの UI（home, news-detail）
├── features/            # AIチャット、プッシュ通知
├── entities/            # ニュース・用語のデータと処理（関連記事、検索、用語の切り出し）
├── widgets/             # 下部ナビゲーション
├── shared/              # localStorage のストア、共通 UI、shadcn/ui
└── lib/push.ts          # 通知の送信・購読の保存
```

## 今後改善したい点（Roadmap）

- **ニュースの自動更新**：RSS などから記事を取得 → Gemini で3カードとおじさん構文の通知文を生成するパイプライン（現在は2026年3月時点のデモデータ）
- **媒体との提携**：SNSでの誘導実績をもとに、記事を公開している媒体と交渉し、アプリ内での利用を正式に許諾してもらう
- 画像などを取り入れて、文字情報をさらに減らす
