# Firebase セットアップガイド

このアプリケーションはFirebase Firestoreを使用してメンバー/契約者データを管理します。

## セットアップ手順

### 1. Firebaseプロジェクトの作成

1. [Firebase Console](https://console.firebase.google.com/)にアクセス
2. 「プロジェクトを追加」をクリック
3. プロジェクト名を入力して作成

### 2. Firestoreデータベースの作成

1. Firebase Consoleで「Firestore Database」を選択
2. 「データベースを作成」をクリック
3. セキュリティルールを選択（開発中は「テストモードで開始」を選択）
4. ロケーションを選択

**重要**: Firestoreデータベースを作成すると、自動的にCloud Firestore APIが有効になります。
もしエラーが発生する場合は、以下の手順でAPIを有効にしてください：

#### Firestore APIを手動で有効にする方法

1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. プロジェクト `member-management-bbaf6` を選択
3. 左側メニューから「APIとサービス」→「ライブラリ」を選択
4. 検索バーで「Cloud Firestore API」を検索
5. 「Cloud Firestore API」をクリック
6. 「有効にする」ボタンをクリック
7. 数分待ってから再度アプリを試してください

または、直接リンクから有効化：
https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=member-management-bbaf6

### 3. 環境変数の設定

プロジェクトルートに `.env.local` ファイルを作成し、以下の環境変数を設定してください：

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# NextAuth
NEXTAUTH_SECRET=your_secret_here

# App URL (本番環境では実際のURLに変更)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Firebase設定情報の取得

1. Firebase Consoleで「プロジェクトの設定」（歯車アイコン）をクリック
2. 「全般」タブで「マイアプリ」セクションまでスクロール
3. Webアプリを追加（まだ追加していない場合）
4. 表示される設定情報を `.env.local` にコピー

### 5. Firestoreセキュリティルール（本番環境用）

本番環境では、以下のようなセキュリティルールを設定してください：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /contractors/{contractorId} {
      // 認証済みユーザーのみ読み書き可能
      allow read, write: if request.auth != null;
    }
  }
}
```

## データ構造

### contractors コレクション

各ドキュメントには以下のフィールドが含まれます：

- `name` (string): 名前
- `role` (string): 役割
- `jobTitle` (string): 役職
- `avatar` (string): アバター（頭文字）
- `status` (string): ステータス（稼働中、承認待ち、稼働予定、休止中）
- `location` (string): ロケーション
- `hourlyRate` (string): 時給単価
- `workload` (string): 稼働時間
- `capacity` (string): キャパシティ
- `contractForm` (string): 契約形態（正規、業務委託契約）
- `contractType` (string): 契約タイプ（詳細）
- `term` (string): 契約期間
- `paymentCycle` (string): 支払サイト
- `supervisor` (string): 担当者（上司）
- `email` (string): メールアドレス（ログイン用）
- `phone` (string): 電話番号
- `address` (string): 住所
- `postalCode` (string): 郵便番号
- `photoUrl` (string): 写真URL
- `pm` (string): 担当PM
- `createdAt` (string): 作成日時
- `updatedAt` (string): 更新日時

## APIエンドポイント

### GET /api/contractors
メンバー一覧を取得

### POST /api/contractors
新しいメンバーを追加

### GET /api/contractors/[id]
特定のメンバーを取得

### PUT /api/contractors/[id]
メンバー情報を更新

## トラブルシューティング

### 環境変数が読み込まれない
- `.env.local` ファイルがプロジェクトルートにあることを確認
- サーバーを再起動してください（`npm run dev`）

### Firestoreへの接続エラー
- Firebase設定情報が正しいか確認
- Firestoreデータベースが作成されているか確認
- セキュリティルールで読み書きが許可されているか確認

