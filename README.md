# Workbook 隨身讀

學測英文 Workbook 的靜態 PWA(仿「北模隨身讀」):點英文單字看中文、我的單字、解析模式、答案揭曉、深色模式、字級、離線。
翻譯單元(翻譯一、二)學生在紙上作答;App 只提供「看參考答案」按鈕,老師可用開關關閉,設定會記住。

## 檔案
- `index.html`、`app.js`、`style.css`、`sw.js`、`manifest.webmanifest`:App 本體(純 vanilla JS,無 build step)。
- `material/*.txt`:題目與單字的文字 DSL(語法見 `tools/build_data.py` 開頭說明)。
- `tools/build_data.py`:讀 `material/*.txt` 產生 `data.js`(window.EXAM)與 `dictionary.js`(window.DICTIONARY)。
- `STATUS.md`:待老師確認事項。

## Level 3–5、Level 6(來自 Vocaboo)
```bash
python3 tools/import_vocaboo.py /path/to/vocab-app/data/questions.json    # Level 3–5 → material/l35-*.txt
python3 tools/import_vocaboo.py /path/to/vocab-app/data/questions6.json   # Level 6   → material/l6-*.txt
```
Vocaboo 加了新單元後，重跑對應的 importer 與 build 即可(側欄每 10 個單元一組，會自動長出新的組)。

## 重新產生資料
```bash
python3 tools/build_data.py /path/to/ecdict.csv   # 需要 pip install opencc-python-reimplemented
```
字典優先序:書中單字釋義 > ECDICT(MIT,以 opencc s2tw 轉繁體)> 變化形回到原形。
改內容請改 `material/`,不要直接改 `data.js`。

## 本機測試
```bash
python3 -m http.server 8801   # 開 http://localhost:8801
```

## 部署(Cloudflare Pages)
只發佈 app 需要的檔案:`tools/build_dist.py` 會把它們複製到 `dist/`(已列入 `.gitignore`)。
- Build command:`python3 tools/build_dist.py`
- Build output directory:`dist`
- `material/`、`tools/`、`STATUS.md`、`README.md` 與原書頁面掃描都不會上線。
- 網站存取用 Cloudflare Access 限定 email。

## 改版
同步更新 `sw.js` 與 `app.js` 的 `CACHE` 版本字串(目前 `workbook-reader-v26`)。
localStorage key 為 `workbook-reader-v1`(不要改,以免學生紀錄消失)。

## 注意
- 側欄有單元切換列:每本書的 unit 依 `kind` 分成 `Units` / `Translation` / `Writing` 分頁(在 `tools/build_data.py` 的 `UNITS` 設定),下方是單元按鈕,側欄只列出目前單元的各節;每個單元會記住上次看的那一節。
- 單字表支援音標:在 `= word` 下一行寫 `[ˈfɔnɪk]`。
- 首頁有六本書,書名只顯示英文:Grand Slam、Cloze Power-Up、Beat the GSAT、Level 3–5、Level 6、Book 3(龍騰課本,課文 + 右欄單字 + 搭配詞);書本設定在 `tools/build_data.py` 的 `BOOKS` / `UNITS`。
- 沒有 ECDICT csv 時,`build_data.py` 只重建 `data.js`,不會覆蓋 `dictionary.js`。
- 原書頁面掃描(`assets/page-*.jpg`)已列入 `.gitignore`,不要上傳;公開部署前請確認授權。
- 書上沒有印答案的題目,答案與解析由 Claude 推導並標「推導」,請老師審閱後再給學生使用。
