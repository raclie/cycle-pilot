# 最初の1周で比較表を作る

この例で作るのは、2つのメモを根拠にした比較表と、別の会話からも読み返せる記録です。[完成例](../examples/manual-cycle.md) を先に見られます。

**必要なもの**　GitHub の非公開リポジトリ、Node.js 22 以上と npm、指定したファイルを読み書きしてGitHubに保存できるAIエージェント。コマンドだけで行えるのは手順2の準備と点検までです。[注意事項](../README.md#安全のための注意) を確認し、架空の入力で試してください。

## 1. 自分の保存先を用意する

GitHubに自分用の非公開リポジトリを用意します。1周の実行を依頼すると、AIは許可された範囲で、保存のたびに利用者の確認を待たずに書き込みます。AIにはその非公開リポジトリだけを対象に、必要最小限の読み書き権限を与えてください。書き込む担当は1つのセッションに絞ります。別のセッションで同時に作業するなら、保存先も分けます。

- Cycle Pilotのために新しく用意したリポジトリで使う場合は、`AGENTS.md` も含めて配布物ごとコピーします。[最新版のZIP](https://github.com/raclie/cycle-pilot/archive/refs/heads/main.zip) を展開し、中身を自分のリポジトリに保存します。cloneしたものをコピーする場合は `.git` を除きます。隠しファイルも含め、`README.md` と `scripts/` がリポジトリの直下に並ぶ形にします。
- すでに使っている別のリポジトリへ取り込む場合は、`AGENTS.md` をそのままコピーしないでください。AIが自動で読み込むことがあります。既存のルールを保ち、必要な手順だけを取り入れます。

## 2. 例の作業フォルダを作る

新しいリポジトリのルートで、Node.js 22 以上を使って順に実行します。`npm install` は不要です。`npm test` は配布物が届いたままの状態で、初期化の前に実行します。

```sh
npm test
node scripts/init-example.mjs --target workspaces/Example/missions/FirstMission
node scripts/check-resume.mjs --target workspaces/Example/missions/FirstMission
```

初期化で1つの仕事（Mission）に使う6ファイルができます。既存のフォルダは上書きしません。最後のコマンドで `mode` が `not_started`、`awaiting_definition` が `true`、`next_step` が `1` なら、目的を記入する段階です。AIはまだ起動していません。

| ファイル | 用途 |
|---|---|
| `CONTEXT.md` | 仕事と保存先を指定する |
| `MISSION.md` | 目的、成果、成功条件、許可する作業を決める |
| `STATE.md` | 現在の工程、直近の成果、未確認事項と再開条件を残す |
| `BACKLOG.md` | 次に取り組む作業を並べる |
| `SKILLS.md` | この仕事で使う手順書の場所を示す |
| `SESSION_OWNER.json` | 担当の履歴を残す。初期値は未割当 |

## 3. 目的と許可範囲を書く

`ACTIVE_CONTEXT.md` と `CONTEXT.md` の作業先を照合します。上のコマンドなら最初から一致します。`MISSION.md` の `## Purpose` から末尾までは、例えば次のように書き換えます。入力は架空のメモです。

```text
## Purpose
作業AとBの所要時間と追加機器の要否を比較する表を作る。
メモA「10分、追加機器不要」。メモB「20分」。

## 成功条件
各行に参照したメモを示す。Bの追加機器は「未記載」とし、不要と断定しない。

## 許可範囲
この2つのメモだけを使い、このMission内に比較表、説明文書、各工程の記録と進捗を保存する。
外部調査、公開、購入、本番反映、定期実行は行わない。
```

## 4. GitHubに保存してAIに依頼する

作成したファイルと編集内容を自分の非公開リポジトリに保存し、GitHubから読み直します。AIが `skills/` を自動で読むとは限りません。最初の依頼で作業先と手順を指定してください。下の例では、対象リポジトリに接続したこの会話のAIだけに書き込みを任せます。

```text
このリポジトリの AGENTS.md、ACTIVE_CONTEXT.md、skills/gpt-engine/SKILL.md と、
workspaces/Example/missions/FirstMission の CONTEXT.md、MISSION.md、SKILLS.md、
STATE.md、BACKLOG.md、SESSION_OWNER.json を読んでください。
この会話を今回の書き込み担当とします。目的、成果、成功条件と許可範囲を確認してください。
保存先と書き込み権限が確認でき、他の担当との競合がなければ、1周だけ進めてください。
各工程で成果物をGitHubに保存して読み直し、最後に STATE を保存して読み直してください。
比較表の場所と未確認事項を教えてください。
```

確認だけを依頼したいときは、上の実行依頼を送る前に「まだ書き込まず、現在地だけ教えて」と伝えます。

手順2と3だけでは進捗の初期値は変わりません。初回の作業を開始するときに、AIは `STATE.md` を `mission_status: active`、`cycle_status: in_progress` に更新します。初期値の `ownerSessionId: null` や `ticket_binding: unresolved` を推測で埋める必要はありません。

20〜40分は作業を選ぶ目安です。最低作業時間や打ち切り時刻は設けていません。Step 8 の保存確認を終えたら次の依頼を待ちます。

## 5. 別の会話で引継ぎを確かめる

GitHubで `workspaces/Example/missions/FirstMission/` を開きます。最初の1周を終えた場合は次を確認します。

- `cycles/0001/04-output/` に比較表と説明文書がある。Aは10分・追加機器不要、Bは20分・未記載で、各行に根拠がある。
- `cycles/0001/05-evaluation.md` に、どの条件を満たし、何が不明か書かれている。
- `STATE.md` の `last_completed_step` は `8`、`next_step` は `1`、`cycle_status` は `completed`。Bの機器の要否は未確認のまま。次の周は始まっていない。

前の担当が止まったら、別の会話で次のように頼めます。

```text
書き込みも新しい周の開始もしないでください。
workspaces/Example/missions/FirstMission の目的、進捗と最新の成果物を
GitHubから読み、比較表の場所、Bについて分かること、未確認のこと、
作業を再開するなら何が必要かを、根拠のファイル名とともに答えてください。
```

表を開かずに「完了」と報告した場合や、Bも追加機器不要と答えた場合は、引継ぎを確認できていません。[再開時の照合](resume.md) に戻ります。

## 配布物を確認する

手元の版番号は [PUBLICATION.json](../PUBLICATION.json) の `version` で確認できます。GitHub のファイル一覧に並ぶ説明は、各ファイルを最後に変更したときの記録です。

`npm test` は未変更の配布物を検査します。`.git` のない写しでは `node scripts/verify-release.mjs --strict` でファイルの追加や変更も検査できます。初期化後の `workspaces/` や自分用に編集したファイルがあると検査は失敗します。運用中の確認には再開チェックを使います。目録のハッシュ値は破損や混入を見つけるためのものです。配布元の真正性やAIの動作、調査内容の正しさは別途確かめてください。

[再開・更新の手順](resume.md)　·　[別の仕事で試す](../examples/requests.md)　·　[Cycle Pilot に戻る](../README.md)
