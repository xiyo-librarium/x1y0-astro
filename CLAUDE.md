# x1y0-astro

個人サイト https://x1y0.net の本体。つくったもの（Lab）と日記（Diary）を載せる。
Astro + React。`main` に入ると公開される想定で扱う。

## 更新のしかた

- **作品を足す**: `src/content/lab/<slug>.mdx` を1つ作る。項目は既存の `seimei.mdx` に合わせる（`status` は live / beta / coming）
- **日記を足す**: `src/content/diary/YYYY-MM-DD.md` を1つ作る。日付は `'2026.04.26'` の形。作品の話なら `tags` に作品の slug を入れる
- **更新のお知らせを足す**: Diary と同じ形で `src/content/diary/YYYY-MM-DD-<内容>.md` を作り、`tags` に `更新のお知らせ` と作品の slug を入れる。意見フォームからここへリンクしている
- 自己紹介は `src/data/profile.ts`
- **意見フォーム**: `/feedback`。`?s=<slug>` を付けると、そのサービスを選んだ状態で開く。Lab の作品は選択肢に自動で入る。Lab に載せていないサービスは `src/lib/services.ts` に足す。受け口は `api/feedback.js`（Vercel Functions）で、届いた意見をメールで送る。宛先と鍵は Vercel の環境変数 `FEEDBACK_TO` と `RESEND_KEY`

## 守ること

- **既存の日記・作品・自己紹介の文章を、頼まれずに書き換えない。** 本人が書いたもの。過去に上書きで消したことがある
- 新しい文章は下書きとして出し、本人の確認を取ってから公開する。日記は過去の文章の調子に合わせる
- 勤務先のこと、資産の中身、検討中の土地の場所、他の人の個人情報は書かない（このリポジトリは公開されている）
- 直接 `main` に入れず、別の枝で作って見せる
- 変更したら `npm run build` を通す
- `README.md` は Astro の雛形のままで、参考にならない

## Mac とスマホの両方で触るとき

GitHub の `main` が正。Mac で始める前に `git pull` する。
