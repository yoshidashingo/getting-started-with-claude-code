# ビルド自動化

変更をGitHubに送るたびに、テストとビルドを自動で行う仕組みを作ります。小さなWebアプリに必要な範囲から始めます。

> 確認日: 2027年1月1日。Actionsのバージョンは、それぞれの公式リポジトリの「Releases」で確かめてください。設定ファイルは見本で、GitHub上では実行していません。

## ビルド自動化とは

| 言葉 | 意味 |
|---|---|
| ビルド | 書いたコードから、公開できるファイルを作る |
| CI（継続的インテグレーション） | 変更のたびに、自動でテストやビルドをする |
| CD（継続的デリバリー） | 確認の終わった変更を、自動で公開できるようにする |

手元での確認を忘れても、CIが同じ確認を必ず行います。「自分のPCでは動く」という問題にも気付けます。

## 始める前に

手元で次のコマンドが成功することを確かめます。手元で失敗するものは、CIでも失敗します。

```bash
npm ci
npm run lint
npm test -- --run
npm run build
```

`npm ci` は、`package-lock.json` に書かれた版をそのまま入れます。このファイルはGitに入れておきます。

## CIを作る

**プロンプト:**
```
このプロジェクトの package.json を読み、GitHub Actions のCIを作ってください。

- プルリクエストと、main への push で実行する
- package.json に実在するコマンドだけを使う
- 権限は読み取りだけにする
- デプロイは含めない

作ったファイルを1行ずつ説明してください。pushはしないでください。
```

`.github/workflows/ci.yml` の例です。ファイルは必ず**リポジトリの一番上**の `.github/workflows/` に置きます。

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --run
      - run: npm run build
      - uses: actions/upload-artifact@v7
        with:
          name: dist
          path: dist/
          if-no-files-found: error
          retention-days: 7
```

| 設定 | 理由 |
|---|---|
| `permissions` | CIが書き込みの権限を持たないようにする |
| `concurrency` | 新しい変更が届いたら、古い実行を止める |
| `timeout-minutes` | 終わらない処理を止める |
| `if-no-files-found: error` | ビルドの結果がないのに成功扱いになるのを防ぐ |

### 動いたことを確かめる

1. 作業用のブランチで変更し、プルリクエストを作る
2. 「Checks」に `check` が表示され、成功することを確かめる
3. わざとテストを1つ失敗させて送り、**CIも失敗する**ことを確かめてから戻す
4. リポジトリの設定（Settings → Rules）で、`check` の成功をマージの条件にする

3を省くと、何も確かめていないCIに気付けません。

### 失敗したとき

```
gh run view --log-failed で、失敗したCIの原因を調べてください。
手元で再現できるか確かめ、原因を説明してから直してください。
テストを飛ばしたり、continue-on-error を付けたりしないでください。
```

## 依存関係の安全を保つ

`.github/dependabot.yml` を置くと、更新のプルリクエストが自動で作られます。

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
```

コードの問題を調べるCodeQLは、ファイルを書かなくても、リポジトリの設定（Settings → Code security）から有効にできます。使える範囲は、公開の設定と契約によって違います。

## Dockerで動かす

Dockerは、アプリと実行に必要なものをまとめる道具です。静的なWebアプリの公開だけなら、必須ではありません。

ビルドと配信を分けた実例が[サンプルのDockerfile](../08-examples/simple-webapp/Dockerfile)にあります。作るときの要点は次のとおりです。

- サポート中のNode.jsの版を使う（2027年1月の時点で24など）
- `.dockerignore` に `node_modules`、`.git`、`.env*` を書く
- 管理者（root）ではないユーザーで動かす
- パスワードやAPIキーを `COPY`、`ARG`、`ENV` で入れない。あとから取り出せる

### 開発用のデータベース

手元でだけ使うものは、ほかの端末からつながらないよう `127.0.0.1` を付けます。

```yaml
# compose.yaml
services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD:?.env に DB_PASSWORD を設定してください}
      POSTGRES_DB: app_dev
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - db-data:/var/lib/postgresql/data

volumes:
  db-data:
```

| 操作 | コマンド |
|---|---|
| 始める | `docker compose up -d` |
| 終わる。データは残る | `docker compose down` |

`docker compose down` に `-v` を付けると、**データベースの中身も消え、戻せません**。最初からやり直すと決めたときだけ使います。

## デプロイを自動化する

CIが安定してから進めます。静的なWebアプリなら、Vercel、Netlify、Cloudflareなどが、GitHubと連携してプルリクエストごとの確認用ページを作れます。GitHub Pagesは公開用のページを1つ持つ仕組みで、プルリクエストごとの確認用ページは標準では作れません。最初は、サービスが用意している連携を使うのが簡単です。

自動で公開する前に、次を決めます。

- [ ] 確認用の環境と本番の環境が分かれている
- [ ] 本番への公開を、だれがどうやって承認するか
- [ ] 前の版に戻す手順を、一度試した
- [ ] 秘密情報は、GitHubのEnvironmentsのSecretsかサービス側で管理している
- [ ] 公開後に確かめる画面と操作が決まっている

**CIで作った同じファイルを公開する**と、確認した内容と公開した内容がずれません。デプロイのときに、もう一度ビルドし直さないようにします。

データベースの変更を含むときは、アプリだけを前の版に戻しても動かないことがあります。古い版でも動く形で、段階を分けて変更します。

KubernetesやBlue-Greenデプロイは、複数のサーバーを止めずに更新する必要があるときの方法です。小さなアプリでは、管理の手間が上回ります。必要になったら[Kubernetesの公式チュートリアル](https://kubernetes.io/ja/docs/tutorials/)から始めてください。

## 次のステップ

ビルド自動化を理解したら：

1. **[チーム開発](../07-team-development/README.md)** - チームでの運用
2. **[GitHub連携](../07-team-development/04-github-integration.md)** - プルリクエストの流れ
3. **[サンプルのCI設定](../08-examples/simple-webapp/README.md)** - 動くアプリでの例

---

**関連ドキュメント:**
- [単体テスト](06-unit-testing.md) - CIで実行するテスト
- [E2Eテスト](08-e2e-testing.md) - ブラウザでのテスト
- [外部ツール連携](../02-features/integration-tools.md) - GitHubとの連携

**タグ** #中級者 #CI/CD
