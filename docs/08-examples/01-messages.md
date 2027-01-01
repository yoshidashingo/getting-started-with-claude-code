# 任意演習　アプリからMessages APIを呼び出す

コードからAPIを利用する場合は別途APIの認証と従量課金が関係します。Claude Codeのログインとは別に扱いましょう。

Webで読んでいる場合は、Gitを用意して空の作業場所で `git clone https://github.com/yoshidashingo/getting-started-with-claude-code.git` を実行し、`cd getting-started-with-claude-code` で教材ルートへ移動します。

まず Node.js 22 以降で教材のルートから次を実行します。テストは模擬応答を使い、実キーも課金も必要ありません。

```sh
node --test docs/08-examples/messages/request.test.mjs
```

[リクエストの実装](messages/request.mjs)と[テスト](messages/request.test.mjs)を照合してください。`anthropic-version` の行を外すと1件目が失敗します。戻して2件とも通ることを確認します。2件目は2025年7月21日に終了した旧教材のモデルを検出します。ほかのモデルの提供状況は自動判定しません。

実際に送る場合は[提供中のモデル](https://platform.claude.com/docs/en/about-claude/models/overview)と[終了予定](https://platform.claude.com/docs/en/about-claude/model-deprecations)を確認し、自分の契約で使えるモデルIDを `ANTHROPIC_MODEL`、APIキーを `ANTHROPIC_API_KEY` としてシークレット管理機能から対象プロセスだけに渡します。キーを会話、ソース、コマンド履歴、画面出力に残さないでください。次のコマンドは固定した挨拶の依頼を1回送信します。

```sh
node --input-type=module -e "import { ask } from './docs/08-examples/messages/request.mjs'; console.log(await ask({model:process.env.ANTHROPIC_MODEL, apiKey:process.env.ANTHROPIC_API_KEY}))"
```

401なら認証設定、404ならモデルIDと利用権限、429なら利用上限を確認し、原因が分かるまで再送を止めます。[Messages APIの仕様](https://platform.claude.com/docs/en/api/messages/create)も参照してください。

応答が30秒以内に返らなければリクエストを中断します。送信済みの可能性があるため、自動再送はしません。

[CLIの導入に戻る](../03-getting-started.md)

**タグ** #中級者 #API #テスト
