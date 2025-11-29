# トラブルシューティングガイド

## Firestore API エラー

### エラー: `PERMISSION_DENIED: Cloud Firestore API has not been used in project...`

このエラーは、Cloud Firestore APIが有効になっていない場合に発生します。

### 解決方法

#### 方法1: Firebase ConsoleからFirestoreデータベースを作成（推奨）

1. [Firebase Console](https://console.firebase.google.com/)にアクセス
2. プロジェクト `member-management-bbaf6` を選択
3. 左側メニューから「Firestore Database」をクリック
4. 「データベースを作成」をクリック
5. セキュリティルールを選択（開発中は「テストモードで開始」）
6. ロケーションを選択（例: `asia-northeast1` 東京）
7. 「有効にする」をクリック

これにより、自動的にCloud Firestore APIが有効になります。

#### 方法2: Google Cloud Consoleから直接有効化

1. 以下のリンクにアクセス：
   https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=member-management-bbaf6

2. 「有効にする」ボタンをクリック

3. 数分待ってから、アプリを再起動してください

### 確認方法

APIが有効になったか確認するには：

1. [Google Cloud Console - APIとサービス](https://console.cloud.google.com/apis/dashboard?project=member-management-bbaf6)にアクセス
2. 「有効なAPI」リストに「Cloud Firestore API」が表示されているか確認

### その他のトラブルシューティング

#### 環境変数が正しく設定されていない

`.env.local` ファイルが正しく設定されているか確認：

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=member-management-bbaf6.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=member-management-bbaf6
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=member-management-bbaf6.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

#### サーバーの再起動

環境変数を変更した後は、必ず開発サーバーを再起動してください：

```bash
# サーバーを停止（Ctrl+C）
# 再度起動
npm run dev
```

#### Firestoreセキュリティルール

開発中は、以下のセキュリティルールを使用できます（本番環境では変更が必要）：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // 開発用：全員が読み書き可能
    }
  }
}
```

**注意**: このルールは開発用のみです。本番環境では適切な認証チェックを追加してください。

