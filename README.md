# Cycle Pilot

**AIとの作業を、別の会話からでも引き継げるようにする手順書です。** 成果物と「どこまで済んだか」をGitHubに保存します。次の担当は記録を読み、続きから作業できます。

たとえば、比較表を作った直後に会話が切れたとします。次のAIは表を読み直し、メモと合っているかを確かめてから評価に進めます。[2つのメモから比較表を作る例](examples/manual-cycle.md) では、中断した時点の記録も確認できます。

**手動版 v1.0.0** では、人が1周ずつ開始します。1周は分析、選定、指示、実行、評価、改善、観測、設計同期の8工程です。ここでいう実行は、調査や設計、草案などの成果を作ることです。実装や本番への反映は、引継ぎ文書を受け取る担当が別の依頼で行います。

Cycle Pilot は本来、AIを定期的に起動して自律的に作業を進め、人が定期報告を確認する運用を想定しています。公開版には定期実行や常駐プログラム、実際の業務記録を含めていません。

**Cycle Pilot v1.0.0** is a manual, eight-step workflow for AI-assisted work. Save drafts and progress on GitHub so a different AI can pick up where you left off. The wider design supports autonomous cycles with periodic human review. This edition covers planning, drafts and handoff. Scheduling, implementation and deployment are outside its scope. Documentation is in Japanese. MIT licensed.

## 初めての1周

### 1. 自分の保存先を用意する

GitHubに自分用の非公開リポジトリを用意します。1周の実行を依頼すると、AIは許可された範囲で、保存のたびに利用者の確認を待たずに書き込みます。AIにはその非公開リポジトリだけを対象に、必要最小限の読み書き権限を与えてください。書き込む担当は1つのセッションに絞ります。別のセッションで同時に作業するなら、保存先も分けます。

- Cycle Pilotのために新しく用意したrepositoryで使う場合は、`AGENTS.md` も含めて配布物ごとコピーします。ZIPを展開するか、cloneしたフォルダから `.git` を除いてコピーし、自分のリポジトリに最初のコミットを作ります。
- すでに使っている別のrepositoryへ取り込む場合は、`AGENTS.md` をそのままコピーしないでください。AIが自動で読み込むことがあります。既存のルールを保ち、必要な手順だけを取り入れます。

### 2. 例の作業フォルダを作る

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

### 3. 目的と許可範囲を書く

`ACTIVE_CONTEXT.md` と `CONTEXT.md` の作業先を照合します。上のコマンドなら最初から一致します。`MISSION.md` の「未設定」の部分は、例えば次のように書き換えます。入力は架空のメモです。

```text
## Purpose
作業AとBの所要時間と追加機器の要否を比較する表を作る。
メモA「10分、追加機器不要」。メモB「20分、追加機器の記載なし」。

## 成功条件
各行に参照したメモを示す。Bの追加機器は「未記載」とし、不要と断定しない。

## 許可範囲
この2つのメモだけを使い、このMission内に比較表と進捗を保存する。
外部調査、公開、購入、本番反映、定期実行は行わない。
```

### 4. GitHubに保存してAIに依頼する

作成したファイルと編集内容を自分の非公開リポジトリに保存し、GitHubから読み直します。AIが `skills/` を自動で読むとは限りません。最初の依頼で作業先と手順を指定してください。

```text
このリポジトリの AGENTS.md、ACTIVE_CONTEXT.md、skills/gpt-engine/SKILL.md と、
workspaces/Example/missions/FirstMission の CONTEXT.md、MISSION.md、SKILLS.md、
STATE.md、BACKLOG.md を読んでください。
目的、成果、成功条件と許可範囲が定まり、今回の担当、保存先、書き込み権限を確認でき、
他の担当との競合がなければ、STATE を更新して1周だけ進めてください。成果物を保存して読み直した後、
最後に STATE を保存して読み直し、比較表の場所と未確認事項を教えてください。
```

最初に説明だけを受けたいときは「まだ書き込まず、現在地だけ教えて」と指定します。初回の作業を開始するときに、AIは `STATE.md` を `mission_status: active`、`cycle_status: in_progress` に更新します。初期値の `ownerSessionId: null` や `ticket_binding: unresolved` を推測で埋める必要はありません。

20〜40分は作業を選ぶ目安です。最低作業時間や打ち切り時刻は設けていません。Step 8 の保存確認を終えたら次の依頼を待ちます。

## 中断した作業を再開する

GitHubの最新の記録を取得します。前の担当が停止していること、未保存の変更、今回の書き込み権限を確認してください。会話IDだけでは担当を判断できません。

```sh
node scripts/check-resume.mjs --target workspaces/Example/missions/FirstMission
```

このコマンドは手元の記録を読み、JSONを出力します。通信やファイルの変更は行いません。`--target` にはリポジトリ内の相対パスを指定します。

| 終了コード | 読み方と次の確認 |
|---|---|
| 0 | 検査項目に不一致はありません。`not_started` は未開始、`in_progress` は進行中、`completed` はその周の終了です。新しい周を自動で始めません。 |
| 1 | 記録の照合が必要です。`saved_step` は指定工程以降、`later_cycle` は次の周以降に記録があります。`circuit_open` や `review_state` では停止理由や工程の順序を確かめます。 |
| 2 | 判定できません。実行場所、引数、リンクの有無、`STATE.md` の見出しと値を確認します。 |

`STATE.md` の先頭50行で、同じ節に `current_cycle`（4桁）、`cycle_status`、`last_completed_step`、`next_step` を1つずつ書きます。1行に1項目、例は `- next_step: 4` です。検査は1 MiB以下のUTF-8文書を対象にします。`cycles/0001/01-analysis.md` のような工程番号付きの文書と `04-output/` 直下のファイルの有無とサイズを見ます。下書きだけが残っていることもあります。再実行の前に、サブフォルダも含めて成果物と保存先を確認してください。

**終了コードは作業の完了や再開の許可を示しません。** 内容を照合し、目的や停止条件、許可範囲に問題がなければ「次をすすめて」と依頼します。通常は `next_step` から現在の1周を終えるまで進めます。

## 旧版から更新する

1. 作業を止めて、現在の記録と独自の変更を保存します。新しい配布物は別のフォルダに取得し、そこで `npm test` を実行します。
2. 旧版と新版の `RELEASE-INVENTORY.json` を比べ、変わった手順とスクリプトの差分を確認して取り込みます。配布物の試験も更新する場合は、旧 `tests/public-preview.test.mjs` が `tests/public.test.mjs` に改名されたことに注意してください。自分で編集した `AGENTS.md` と `ACTIVE_CONTEXT.md`、`workspaces/` の内容は保持します。
3. 既存のMissionに初期化コマンドを再実行する必要はありません。`SKILLS.md` や引継ぎ欄がない旧形式でも、上の再開チェックを使えます。

初期化時の手順一覧と引継ぎ欄、読み取り専用の再開チェックは、手動版 1.x で利用できます。配布用の `edition` は `manual-skills`、公開状態は `public-stable` です。旧版の表示値を使う独自の検査があれば更新してください。

## 版番号の決め方

Cycle Pilot では、**セマンティックバージョニングを配布するプログラムの変更にだけ適用します。** 版番号は左から `メジャー.マイナー.パッチ` の順です。

| プログラムの変更内容 | 上げる番号 | 例（変更前が `1.2.3` の場合） |
|---|---|---|
| 不具合修正 | パッチ（右） | `1.2.4` |
| 機能改善・機能追加 | マイナー（中央） | `1.3.0` |
| 設計思想の変更をプログラムに反映 | メジャー（左） | `2.0.0` |

複数の変更を含む場合は、該当するうち最も左の番号を1つ上げ、その右側をすべて0に戻します。既存のコマンドや記録形式などの互換性を失う変更もメジャーに含めます。

1.x では、8工程の順序、上記のコマンドと終了コード、再開に使う4項目の意味を維持します。任意の項目を追加することがあります。

コメント、文書、表示上の文言、テストだけを直した場合は、版番号も既存のタグも変えません。同じ版の文書の違いは、GitHub のコミット履歴で確認できます。

## 配布物を確認する

手元の版番号は [PUBLICATION.json](PUBLICATION.json) の `version` で確認できます。GitHub のファイル一覧に並ぶ説明は、各ファイルを最後に変更したときの記録です。

[8工程の手順](skills/gpt-engine/SKILL.md) と [担当ごとの保存先の分け方](skills/session-repository/SKILL.md) を同梱しています。

`npm test` は未変更の配布物を検査します。`.git` のない写しでは `node scripts/verify-release.mjs --strict` でファイルの追加や変更も検査できます。初期化後の `workspaces/` や自分用に編集したファイルがあると検査は失敗します。運用中の確認には再開チェックを使います。目録のハッシュ値は破損や混入を見つけるためのものです。配布元の真正性やAIの動作、調査内容の正しさは別途確かめてください。

## 安全のための注意

- **無保証です。** MIT Licenseのとおり、利用は自己責任です。AIの利用料金は、各サービスの契約に従って発生します。
- **repositoryの内容は、使うAIサービスへ送られます。** 各サービスのデータの扱い（学習への利用の設定など）を、利用前に確認してください。
- **公開・削除・購入・送金・外部システムへの反映は、人が確認します。** 手順の許可範囲に書かない限り、AIに任せないでください。
- **安全上の拒否が出たときは、止めて報告します。** AIサービスが操作を拒否した場合、分割や言い換えで通す手順は含みません。各サービスの規約と安全の仕組みに従ってください。
- **秘密情報を書かないでください。** 認証情報、個人情報、実際の業務データを、Missionの文書やIssueに書かないでください。
- cloneしたフォルダをAIツールで開くと、`AGENTS.md` が自動で読まれることがあります。
- `skills/gpt-engine/rules/` の規則は、作者の運用から作った例です。自分の方針に合わせて置き換えてかまいません。
- 文書とコードの一部は、AIの支援で作成し、作者が確認・編集しています（Parts of the documents and code were drafted with AI assistance and reviewed by the author）。

## 用語

| 用語 | 意味 |
|---|---|
| Mission | 1つの目的と成功条件を持つ仕事の単位。 |
| Workspace | 関連するMissionをまとめる単位（フォルダ）。 |
| Cycle / Action | Cycleは8工程で進める1周。Actionは、その周で選ぶ1まとまりの作業。 |
| STATE | Missionの現在位置（どの工程まで済んだか）を書く文書。再開の起点。 |
| BACKLOG | 次にやる作業の一覧。 |
| Context | 今回の作業先（workspace、mission、保存先）を固定する文書。根の `ACTIVE_CONTEXT.md` はリポジトリ全体の既定の作業先、各Missionの `CONTEXT.md` はそのMission用です。Missionが1つなら、同じ値を書きます。 |
| SESSION_OWNER.json | STATEなどを書き換えるAIセッションの記録。生成直後は未割当（`ownerSessionId: null`）で、触らなくてかまいません。 |
| DoD | Definition of Done。完了とみなす条件。 |
| 票（チケット） | 1つの依頼を追う記録。使わない運用でもかまいません。 |
| OBS（観測） | Cycleの中で気づいた、手順そのものの問題の記録。 |
| handoff | 事前構築から本構築へ、作業を渡すこと。 |
| 担当repo | 自分の作業を保存する、独立した非公開repository。 |
| Global Skill | 8工程そのものの手順書。この配布物の `skills/gpt-engine/`（フォルダ名の `gpt` は由来を示すだけで、特定のAIに限りません）。 |
| 共通元 | この配布物の元になった手順書の置き場。この版では「Global Skill」と読み替えてください。「共通配布元」「共有元」「共通原本」「共通正本」「共有正本」「本体」も、同じ意味です。 |
| 正本 | 判断のよりどころにする、保存済みの版。文脈によって、STATE、Prompt、設計文書などを指します。 |
| 通常writer | STATEなどを書き換えてよいAIセッション。1つに固定します。 |
| SKILLS.md | MissionでAIが使うSkillの一覧。初期化時に作成します。 |
| ADR | 設計判断の記録。必要になったら、自分のrepositoryの `docs/architecture/decisions/` に作ります。 |

この版に含まない物（調査用の別Skill、業務専用の検査用script、実行主体ごとのSkill、`FORK_SOURCE.json`など）への言及が本文に残る場合は、「無ければ作らず、なしと書く」と読んでください。ひな形や規則にある「票のclose」「完了」「本構築」への言及は、票を使う運用の例です。この版の到達点は、引継ぎ文書の準備完了までと読んでください。工程ごとの記録ファイルの名前は、各 `steps/` に書かれた名前を使い、`templates/` は書式の例です。

## 貢献と問い合わせ

このrepositoryは、開発元から生成した配布物です。**Pull Requestは取り込めません。** 修正や改善の提案は、Issueで受け付けます。採用する場合は、開発元で取り込み、次の版として再生成します。詳しくは [CONTRIBUTING.md](CONTRIBUTING.md) を参照してください。脆弱性や、認証情報の混入を見つけた場合は、公開のIssueではなく、[SECURITY.md](SECURITY.md) の方法で報告してください。

## ライセンス

本体は MIT License（[LICENSE](LICENSE)）、著作権者は RACLIE です。同梱する第三者資産はありません（[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）。公開の状態は [PUBLICATION.json](PUBLICATION.json) にあります。

ChatGPT、Codex、Claude、GitHub、Node.js、Mermaid などの名称は、各社・各団体の商標または登録商標である場合があります。本プロジェクトは、これらの提供者と提携しておらず、承認も後援も受けていません。

This project is not affiliated with, endorsed by, or sponsored by any of these providers. Product names belong to their respective owners.
