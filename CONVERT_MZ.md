# ツクールMZコンテンツの変換

このリポジトリのMZランタイムを使って、プロジェクト／配布用コンテンツから実行用フォルダー・ZIP・変換レポートを作ります。Node.jsと、音声用のFFmpeg／ffprobeが必要です。

```powershell
pnpm run convert:mz --input Project_Sample_Battle --audit-only
pnpm run convert:mz --input Project_Sample_Battle --output dist/Project_Sample_Battle_nicolive_new
```

Node.jsでも直接実行できます。

```powershell
node build/convert-mz.cjs --input Project_Sample_Battle --output dist/Project_Sample_Battle_nicolive_new
```

出力先は新規名にしてください。ランタイムは既定でこのリポジトリです。別のMZ移植版を指定する場合は `--runtime <path>` を使います。TypeScriptをコンパイルしてからバンドルします。

Effekseerライブラリとeffectsフォルダーがあれば、WASM・テクスチャ・モデルを自動収録しWebGLで再生します。`--omit-effekseer` を明示した場合だけ描画を省略し、効果音とフラッシュを保持します。MV用キットや `--kit` は不要です。

JSONとイベント条件・コマンドはそのまま保持します。Project_Sample_Battleの元データには敵イベントの「セルフスイッチAがON」という出現条件があるため、一般の変換ではこの条件も維持します。これまでの変換済みゲームに施した個別の出現条件修正は自動では適用しません。

AkashicRankingModeは元で有効な場合だけ利用し、未登録なら追加しません。有効なプラグインはランタイムの移植版を優先します。移植版がない場合、元の `js/plugins/<名前>.js` にMZランタイムへの接続処理を付け、出力の `script/tkool/plugins/<名前>.js` に自動生成します。元の有効・無効設定、パラメーター、読み込み順は保持します。元ファイルの欠落・構文エラーは変換前のエラーになります。

生成版はMZクラスと `$gameVariables` などを参照でき、ゲーム開始・ロード後も現在のインスタンスを参照します。MZの `document.currentScript` によるプラグイン名取得、プラグインコマンド、トップレベルで宣言された変数のプラグイン間共有、同期乱数にも対応します。変換時に元JavaScriptを実行することはありません。

プラグイン内のローカル変数・引数を構文解析で識別し、ランタイムへの参照だけを書き換えます。`with`や実行時の動的コード生成は使わず、sandboxと同じstrict modeで生成結果を構文検査します。

`globalThis`によるプラグイン間の名前空間もゲーム専用の共有スコープへ接続します。サーバーのScriptAssetが別々のVMコンテキストで動いても同じオブジェクトを参照し、ホストのグローバル変数には書き込みません。ブラウザーDOMの提供を意味するものではありません。

これは任意のプラグインを完全移植する機能ではありません。DOM描画・外部通信・PIXI固有処理・動的eval・コアクラス自体の置き換えは個別対応が必要です。ブラウザーAPI等の利用は `.conversion.json` のwarningsに記録します。生成版がある場合もsandboxで対象機能を確認してください。無効なプラグインは生成しません。依存プラグインは元コンテンツ側で有効にしておいてください。

描画設定（Effekseer使用時はWebGL、それ以外はCanvas）、PNG寸法、OGG/AAC生成、非圧縮容量30MBとgame.json 100KB、ZIP直下のgame.jsonを検査します。素材が多い場合は、使用範囲を確認して `--assets-file <JSON配列>` を指定できます。

```powershell
pnpm run test:convert:mz
akashic serve -B -s nicolive dist/Project_Sample_Battle_nicolive_new
```

生成プラグインを含むZIP作成までの結合テストは、ランタイムをビルド後に `node build/convert-plugins-package.test.cjs` で実行できます。

実ゲームのタイトル入力、マップ、イベント、戦闘、音声はsandboxでも確認してください。

## 容量と圧縮

元コンバーター相当の設定を使う場合は`--compression converter`を指定します。PNGは同じSharpの`compressionLevel: 9, quality: 50`を使います。これはパレットへの減色を含む非可逆処理です。寸法は変えず、透明／不透明の境界が崩れる候補や大きくなる候補は採用しません。アニメーションPNGも可逆処理を維持します。

この設定の音声は通常24kbps・22,050Hz・モノラル、10,000 bytes未満の元OGGやもう一方の再生形式の補完は64kbps・44,100Hz・モノラルです。元コンバーターの通常圧縮・短いOGG・不足形式の補完設定に合わせています。本スクリプトが選んだ元音声からOGG/AACを生成し、小さい結果だけ採用します。サンプリング周波数を変える場合はOGGループタグのサンプル位置も換算します。元コンバーターのm4a出力に対して、本ランタイム用のAAC/ADTS形式を維持するため、出力バイトの完全一致を意図した設定ではありません。

```powershell
pnpm run convert:mz --input samples/cheat-skill-dungeon --output dist/output_dungeon3 --compression converter
```

Sharp 0.34.5を開発依存に追加しています。未インストールの環境では`pnpm install`で取得してください。元コンバーターはSharp 0.32系なので、同じ品質パラメーターでもライブラリ差によって結果は多少異なります。既定の`auto`と`lossless`の動作は以下のとおり維持しています。

既定の`--compression auto`では、30,000,000 bytesの展開後容量を判定する前に、PNGを可逆圧縮します。PNGの画素・寸法・色・透明度・メタデータは保持し、通常画像に加えてEffekseerのPNGテクスチャ、動画から生成したPNGシートも対象にします。既に小さいPNGはそのまま採用します。画像の縮小・減色や素材の自動削除はしません。

音声はOGGとAACの両方を収録します。容量に関係なく、全音声（動画の音声を含む）をVorbis q2／AAC 80kbpsで圧縮します。すでに小さいファイルは元の小さい方を維持します。それでも上限を超える場合は、大きな音声からq0／64kbps、q-1／48kbpsの順に追加圧縮し、収まった時点で止めます。音声圧縮は非可逆で、音質が下がる場合があります。各段階で元音声・元動画から作り直し、前段階の圧縮音声をさらに圧縮することは避けます。再生・長さ・OGGのループ情報を検証して、小さくなった候補だけ採用します。ファイル名・形式・必要なOGG/AACの両方は保持します。

追加の音質低下を避けたい場合は`--compression lossless`を指定できます。これは通常の音声形式変換を止めるものではなく、q2／80kbpsを含む音声再圧縮を止める設定です。

音声の長さは、AAC/ADTSのビットレート由来の推定値ではなく、元音声と候補を最後までデコードしたPCMサンプル数で比較します。検証・圧縮時のタイムスタンプをサンプル数から再生成するため、Vorbisのパケット時刻によるnull出力のDTS警告を避けつつ、実際のデコードエラーや音声欠落は拒否します。

```powershell
pnpm run convert:mz --input samples/MZ_All --output dist/MZ_All_compressed
pnpm run convert:mz --input samples/MZ_All --output dist/MZ_All_lossless --compression lossless
pnpm run test:compression
```

`.conversion.json`の`compression`に圧縮前後の容量、PNGごとの削減量、音声の採用設定、容量の大きいファイルを記録します。ZIPを小さくするだけでは展開後30MB制限を回避できません。上記の処理でも超過する場合は、必要素材を削除・破損させて続行せず、残った容量と大きいファイルを示して失敗します。元素材の軽量化や`--assets-file`で使用素材の明示的な選別を行ってください。入力元のファイルは変更しません。

参考: https://github.com/akashic-games/tkoolmv-namagame-converter/blob/main/src/main/convert/convertTkoolmv.ts
公式MVコンバーターの素材配置とマニフェスト生成を参考に、MZ用の既存変換ヘルパーを使用しています。

プラグイン生成は [convertPlugins.ts](https://github.com/akashic-games/tkoolmv-namagame-converter/blob/main/src/main/convert/convertPlugins.ts) の、既存移植版を優先して接続用ヘッダーを付ける方式を参考にしています。

モジュールを追加する場合はpnpmを使います。`pnpm-workspace.yaml` の `minimumReleaseAge: 10080`（1週間）は維持しています。

Effekseerの待機は描画のないサーバーとの同期のためフレーム数で管理します。標準は最後の効果音／フラッシュから60フレームです。長い演出にはAnimations.jsonの該当エントリーに `durationFrames`（60fps単位）を設定してください。指定時間で描画も終了するため、長いエフェクトの末尾が切れないか確認してください。

TextPictureとButtonPictureのMZプラグインコマンドに対応しています。動画の再生（コマンド261）はMP4/WebMをPNGフレームシート＋OGG/AAC音声へ変換し、元のイベントの待機を保持して再生します。最大30fps、1クリップ3000フレーム、シート最大2048pxで、出力サイズ上限にも含まれます。動画ファイルがない場合や変換後の容量超過はエラーになります。動的なスクリプト指定の動画は別途素材収録が必要です。
