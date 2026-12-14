# 用語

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
| 担当repo | 自分の作業を保存する、独立した非公開リポジトリ。 |
| Global Skill | 8工程そのものの手順書。この配布物の `skills/gpt-engine/`（フォルダ名の `gpt` は由来を示すだけで、特定のAIに限りません）。 |
| 共通元 | この配布物の元になった手順書の置き場。この版では「Global Skill」と読み替えてください。「共通配布元」「共有元」「共通原本」「共通正本」「共有正本」「本体」も、同じ意味です。 |
| 正本 | 判断のよりどころにする、保存済みの版。文脈によって、STATE、Prompt、設計文書などを指します。 |
| 通常writer | STATEなどを書き換えてよいAIセッション。1つに固定します。 |
| SKILLS.md | MissionでAIが使うSkillの一覧。初期化時に作成します。 |
| ADR | 設計判断の記録。必要になったら、自分のリポジトリの `docs/architecture/decisions/` に作ります。 |

この版に含まれないもの（調査用の別Skill、業務専用の検査スクリプト、実行主体ごとのSkill、`FORK_SOURCE.json`など）への言及が本文に残る場合は、「無ければ作らず、なしと書く」と読んでください。ひな形や規則にある「票のclose」「完了」「本構築」への言及は、票を使う運用の例です。この版の到達点は、引継ぎ文書の準備完了までと読んでください。工程ごとの記録ファイルの名前は、各 `steps/` に書かれた名前を使い、`templates/` は書式の例です。

[配布版の構成](architecture/README.md)　·　[Cycle Pilot に戻る](../README.md)
