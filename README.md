<p align="center">
<img src="https://github.com/akashic-games/tkoolmv-namagame-runtime/blob/main/img/akashic.png"/>
</p>

# tkoolmv-namagame-runtime

RPG ツクール MZ のゲーム処理を Akashic Engine 上で動作させるためのスクリプトアセットです。
[RPGツクールMVニコ生ゲームコンバータ](https://github.com/akashic-games/tkoolmv-namagame-converter)が内部的に利用するライブラリで、ゲーム開発者が直接利用する必要はありません。

## MZ 対応

ツクールMZのプロジェクトからニコ生ゲームを作成する手順は[変換ガイド](CONVERT_MZ.md)、変換ツールとプロジェクト別の検証方法は[converter の案内](converter/README.md)にまとめています。

変換後の `game.json` では `"renderers": ["webgl", "canvas"]` を指定します。WebGL を優先し、利用できない環境では Canvas に切り替えます。Effekseer の描画には WebGL が必要です。

同梱の `mz_scripts` 1.9.0 を基準に、ゲームオブジェクトとイベント実行、ターン制・TPB 戦闘、シーン、ウィンドウ、スプライトを移植しています。描画・入力・アセット読み込みには既存の Akashic 実装を使用します。配布ディレクトリ名と公開モジュール名は維持しています。MV 用コンバーターの MZ データ対応は別途必要です。

Community_Basic、DTextPicture、PictureCallCommon は MZ のプラグイン管理画面と構造化コマンドに対応しています。Community_Basic の画面サイズが 0 の場合は MZ のシステム設定を使用します。DTextPicture は D_TEXT、D_TEXT_SETTING、D_TEXT_WINDOW_CURSOR、D_TEXT_WINDOW_CURSOR_ACTIVE を、PictureCallCommon は従来の P_ から始まる各コマンドを選択できます。従来形式のコマンドも移行用に残しています。

セーブ・ロードとオートセーブは実行中のセッション内で保持します。終了後の永続保存には対応していません。Effekseer アニメーションと動画再生は未対応のため、実行時に対象ファイル名を含むエラーを返します。MV 形式のセルアニメーションは Sprite_AnimationMV で処理します。WebGL のぼかしと色相フィルター、カスタムフォントの読み込みも再現していません。暗転・フラッシュと画面の色調変更は既存の Akashic 実装を使用します。

`npm run test:runtime` は描画を模した環境で、イベントコマンド、13 種類の画面生成、プラグインコマンドなどを検証します。実ゲームの画像や音声を用いた目視確認は別途必要です。

## ビルド方法

```sh
npm install
npm run build
```

### ビルド成果物の内容
`dist/tkoolmv-namagame-runtime` ディレクトリに以下のようなディレクトリやファイルが出力されます。

- game: ニコ生ゲーム変換用テンプレート
- plugins: RPGツクールMZで利用するプラグインが配置
- README.html: RPGツクールMVのゲームをニコ生ゲームに変換する方法が記載されたマニュアル

## 非サポート要件
- 30MB 以上の容量
  - ニコ生ゲームのサイズ上限のため ([詳細][size-limit])
- 音声のシーク再生
- 音声のピッチ・位相の変更
- セッション終了後のセーブデータ永続化
- 動画再生
- Window.png によるウィンドウデザインの一部カスタマイズ
- キーボード入力
- フォントの変更 (ブラウザ依存となります)

[size-limit]: https://akashic-games.github.io/shin-ichiba/tkool-mv/specification#size-limit-note

## ライセンス
本リポジトリは MIT License の元で公開されています。
詳しくは [LICENSE](https://github.com/akashic-games/tkoolmv-namagame-runtime/blob/main/LICENSE) をご覧ください。

ただし、画像ファイルおよび音声ファイルは
[CC BY 2.1 JP](https://creativecommons.org/licenses/by/2.1/jp/) の元で公開されています。
