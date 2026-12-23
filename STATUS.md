# 待老師確認事項

1. **推導答案/解析共 64 則**(App 內標「推導」):試題演練全部、各 類題、Unit 2 綜合測驗類題。書上無印答案,是我自行推導,請抽查。
2. **掃描被截斷的段落**:p14–18、32、34 右緣文字被相機角度切掉,我依上下文還原(含 planarian 段落),請對照原書。
3. **年份疑似印刷錯誤**:書中某解析印 (2000→2005),我寫成 2025。
4. **Unit 2 閱讀 類題 Q6 (Doc McStuffins)**:選項 D 有歧義,已在題目中註記。
5. **clarify** 不在書中單字表,字典中以 ECDICT 補上。
6. **音標**:原書單字表未轉錄音標。
7. 有 20 個 `'s` 形式無獨立釋義,App 以去掉 `'s` 查詢。

## 翻譯(新增,來自另一本「翻譯／寫作」書,p.2–7)
8. **新題型 `trans`**:學生在紙上作答,App 不放輸入框、不自動批改。每題只有一顆「看參考答案」按鈕,按下顯示參考答案(答案可能不只一種)與書上的「替換詞」;老師可用一個總開關決定是否顯示翻譯答案(關閉時答案按鈕全部隱藏,上課時不讓學生偷看);開關狀態要記住上次的設定(存 localStorage)。已做在新版 app.js / index.html / style.css / sw.js(Project 內 claude/ 底下,以北模隨身讀的程式為基礎改寫);開關在每個翻譯單元頂端與「設定」裡,狀態存在 localStorage。新版 CACHE 為 workbook-reader-v2,部署前需用 `build_data.py` 重新產生 data.js / dictionary.js,並確認原書頁面圖檔命名(assets/page-6.jpg 或 page-06.jpg,兩種都會嘗試)。
9. **試題演練各 8 題(翻譯一、二共 16 題)**書上沒有印答案,參考答案為 Claude 推導(標「推導」),請老師審閱。其中 翻譯二 試題演練 8「Not sure whether he had passed…」時態、試題演練 3 的分詞構句寫法可有多種,參考答案僅供一種。
10. 歷屆範例 5(翻譯二 Q5)中文「許多學生而言」原書掃描左緣被切,我補為「對許多學生而言」。
11. 翻譯一 Q5 的「help + (人) + (to) VR」是掃描上的紅字補充,已收為「補充」。學生在書上的手寫作答與紅筆批改沒有收錄。
12. 翻譯 section 沒有 `@pages`(新書沒有 assets/page-*.jpg),原書頁面核對功能對這兩個 section 不適用。
13. 尚未收:翻譯(三)–(八)、翻譯複習(一)(二),以及寫作(一)–(八)。

## 書本架構(2026-11-11)
14. 首頁為四本書入口:**Grand Slam**(大滿貫,目前 Unit 1–3 與翻譯一、二)、**Cloze Power-Up**(克漏字開外掛)、**Beat the GSAT**(戰勝學測)、**Level 3–5**(2026-12-02 起另有第五本 **Level 6**)。書名已改為只顯示英文(2026-11-11)。Cloze Power-Up、Beat the GSAT 尚無內容,App 顯示「內容準備中」。書本設定在 `tools/build_data.py` 的 `BOOKS` / `UNITS`(每個 unit 有 `book` 欄位)。
15. 翻譯(一)(二)原本來自另一本「翻譯／寫作」書,目前暫放在「Grand Slam」底下,請確認要不要移到別本。
16. 書名英文副標(Grand Slam、Cloze Power-Up、Beat the GSAT、Vocabulary Level 3–5)為暫訂,可在 `BOOKS` 修改。

## Level 3–5(2026-11-11,來自 Vocaboo)
17. 題目與答案由 `tools/import_vocaboo.py` 從 Vocaboo repo(shuanmaker-web/vocab-app 的 `data/questions.json`)匯入,產生 `material/l35-01.txt`–`l35-75.txt`:Unit 1–75,每單元 20 題(文意字彙 1–5、選擇題 6–10、配合題 11–20),共 1,500 題。Vocaboo 更新後重跑 importer 與 build 即可;不要手改 l35-*.txt。
18. 答案與中文詞義在 Vocaboo 已與教材官方解答逐題核對,所以沒有「推導」標記。解析只有「詞義」(原形、詞性、中文)與「原文」(填入答案的完整句子),書上若有更詳細的解析尚未收錄。
19. 題目文字是照片轉錄。Vocaboo 的 CHECKLIST 標記 U19、29、33、35、44、45、55–58 可能有轉錄誤差,這些單元的導讀已註明請抽查。
20. dictionary.js 已用 ECDICT 重新產生(原有字義完全不變),新增 Level 3–5 題目用到的字;臺東、the Wangs 等專有名詞放在 CONTEXT。

## Cloze Power-Up Unit 41–44「Energy」(2026-11-12,來自老師上傳的 PDF 掃描)
21. 題目文字由老師上傳的 PDF(`UNIT 41/42/43/44 — Energy`)逐題轉錄為 `material/cloze-41.txt`–`cloze-44.txt`,每單元固定結構:一、綜合測驗(1–10,選擇題,兩篇各 5 格);二、文意選填(11–20,A–J 選項);三、篇章結構(21–24,A–E 選項),共 96 題。
22. **答案已與老師提供的解答逐字核對、全部相符**(老師給的格式:`41: CABDA DBCAC FDBIAJGCHE BAEC` 這類 24 字母一串,對應 Q1–24),不是 Claude 推導的答案。
23. 但每題的「解析」說明文字是 Claude 另外撰寫的(PDF 本身沒有印解析),已統一標示「推導」,請老師抽查解析內容是否恰當;答案本身不需要再核對。
24. 暫時歸在 **Cloze Power-Up**(克漏字開外掛)這本書底下,因為三個子題型(綜合測驗、文意選填、篇章結構)都是克漏字類型的題目;如果老師覺得應該放在別本,可以再移動(只需調整 `tools/build_data.py` 的 `UNITS`)。
25. Pavegen、Fosen Vind、GoSun、Bloom Energy、electrocytes、elephantnose 等新專有名詞已加進 `CONTEXT` 字典;dictionary.js 已用 ECDICT 重新產生。CACHE 版本已更新為 `workbook-reader-v6`。

## Cloze Power-Up Unit 45–48「Technology」(2026-11-12,來自老師上傳的 PDF 掃描)
26. 題目文字由老師上傳的 PDF(`UNIT 45/46/47/48 — Technology`)逐題轉錄為 `material/cloze-45.txt`–`cloze-48.txt`,結構與 Unit 41–44 相同:一、綜合測驗(1–10,選擇題,兩篇各 5 格);二、文意選填(11–20,A–J 選項);三、篇章結構(21–24,A–E 選項),共 96 題。主題包括 SlothBot、人臉辨識、自動駕駛列車(Unit 45)、垂直農場、觸控螢幕、冷氣機發明、iFetch 自動丟球機(Unit 46)、5G、AI 魔術表演、蝴蝶鍵盤、防水科技(Unit 47)、嬰兒智慧襪、《駭客任務》劇情、腦震盪感測牙套、智慧義大利麵機(Unit 48)。
27. **答案已與老師提供的解答逐字核對、全部相符**(老師給的格式:`45: BDABD CCBCD EAFGB CIHDJ DCAB` 這類 24 字母一串,對應 Q1–24),不是 Claude 推導的答案。
28. 但每題的「解析」說明文字是 Claude 另外撰寫的(PDF 本身沒有印解析),已統一標示「推導」,請老師抽查解析內容是否恰當;答案本身不需要再核對。
29. 暫時歸在 **Cloze Power-Up**(克漏字開外掛)這本書底下,和 Unit 41–44 並列;如果老師覺得應該放在別本,可以再移動(只需調整 `tools/build_data.py` 的 `UNITS`)。
30. Dong Nguyen(Flappy Bird 開發者)、河內、Faby、JR(Japan Railways)、Siemens、漢堡、復興號、北京、Willis Carrier、iFetch、Neo、The Matrix 等新專有名詞已加進 `CONTEXT` 字典;dictionary.js 已用 ECDICT 重新產生。CACHE 版本已更新為 `workbook-reader-v7`。

## Grand Slam Unit 3–4 + 大滿貫特訓(一)(2026-11-17,來自老師上傳的 PDF「Cloze and Reading Units 3 and 4」,原書頁碼 35–63)
31. 這份 PDF 是打字版(非掃描),文字直接取自 PDF,不需要還原截斷的段落。Unit 3 原本只有開頭一頁單字表,現已補齊:單字、片語(附音標)、試題演練、綜合測驗(代名詞)、篇章結構(重複/類似的字詞或文意)、閱讀測驗(作者態度題)。Unit 4:單字、片語(附音標)、試題演練、文意選填(醫療與健康)、篇章結構(段落文意連貫性與一致性)、閱讀測驗(字詞推論一)。另新增「大滿貫特訓(一)」詞彙題 10 題(單元按鈕顯示為「特訓(一)」)。
32. **推導答案/解析新增 74 則**(App 內標「推導」):Unit 3、4 試題演練各 14 題;綜合測驗類題 10 題;Unit 4 文意選填類題 10 題;兩個單元的篇章結構類題各 4 題、閱讀類題各 4 題;特訓(一)10 題。PDF 沒有印這些題目的解答,請抽查。歷屆試題範例(共 29 題)照抄 PDF 上的解析。
33. 需要老師特別確認的推導:Unit 3 閱讀類題 Q3(sorbet 多選)我給 AC,其中 (C)「加入異國水果始於歐洲」需要推論;Unit 4 文意選填類題第 7、9 格 furthermore / though 兩個副詞的位置,我依「句尾只能放 though」判斷第 9 格為 though、第 7 格為 furthermore;Unit 3 綜合測驗類題第 10 格選 few(「很少有提醒比……更重要」)。
34. 原書頁面核對:這批沒有掃描圖檔,所以 Unit 3、4 與特訓(一)沒有 `@pages`,不顯示「原書頁面核對」按鈕。
35. 單字表首次加入**音標**(material 語法:`= word` 下一行寫 `[ˈfɔnɪk]`),只有 Unit 3、4 有;Unit 1、2 仍無音標(第 6 項)。
36. 介面調整:(a)移除左側欄「一台 iPad,四本書。選一本書開始上課;單字、題目、解析都在這裡。」三行,以及綠色區塊(首頁、題目、解析、我的單字)裡的中文介紹文字,方便分享螢幕給學生;(b)側欄新增**單元切換列**:`Units` / `Translation` 兩個分頁 + 單元按鈕(1、2、3、4、特訓(一);翻譯(一)、翻譯(二)),側欄只列出目前單元的各節,不用再上下捲動;每個單元、每個分頁都會記住上次看的位置。手機版(側欄隱藏時)同一排按鈕會出現在綠色區塊下方。其他書也適用(Cloze Power-Up 顯示 41–48,Level 3–5 顯示 1–10…71–75)。
37. 翻譯(一)(二)原本是同一個 unit「翻譯」,現在拆成兩個 unit(`tr1`、`tr2`,kind = `trans`),之後加翻譯(三)起只要在 `UNITS` 加一行 kind 為 `trans` 的 unit。section id(`tr-1`、`tr-2`)沒變,學生作答紀錄不受影響。
38. Camino de Santiago、Ka Mate / Kapa o Pango、Louis XIV、Maniq、Jahai、GABA、Popole Misenga、TSMC、Hon Hai 等專有名詞已加進 `CONTEXT`;dictionary.js 已用 ECDICT 重新產生。CACHE 版本已更新為 `workbook-reader-v9`。
39. **合併注意**:Project 裡的 `claude/app.js` / `index.html` / `style.css` 曾有一版(CACHE v8)沒有 push 到 repo,內含「題型分頁(全部／各 group)」、「選項庫固定在畫面下方(bank dock)」、首頁綠色區塊改英文、側欄底部改英文。這次已把那些功能合併進來,再加上 Unit 3–4 與單元切換列;首頁綠色區塊的英文介紹文字也一併拿掉(只留 TUTOR'S BAG 與統計)。合併後的版本 CACHE 為 `workbook-reader-v9`,repo 與 Project 現在一致(repo 尚未 commit)。

## 翻譯（三）（四）、翻譯複習（一）、寫作（一）（二）(2026-11-17,來自老師拍的「翻譯／寫作」書 p.8–15、30–33)
40. 新增翻譯（三）現在完成式、翻譯（四）名詞子句(各:歷屆範例 5 題照抄書上答案與替換詞、試題演練 8 題)、翻譯複習（一）(8 題,每題前後兩句)。翻譯（二）p.5–7 先前已收,這次的照片沒有新內容。
41. **推導答案新增 24 則**:翻譯（三）（四）試題演練各 8 題、翻譯複習（一）8 題,書上沒有印答案,參考答案為 Claude 推導(標「推導」),請審閱。翻譯複習（一）第 8 題中文「為了…，自己出國旅行是很多青少年的夢想」,為避免懸垂的目的片語,參考答案改寫成 many teenagers dream of traveling abroad on their own。
42. **寫作**成為側欄第三個分頁(`Units` / `Translation` / `Writing`),目前有寫作（一）（二):實用句型、歷屆寫作範例(題目 + 書上範文,照抄)、試題演練(書上沒有範文;2026-11-17 由 Claude 各寫一篇範文,標「推導」,請審閱)。新題型 `write`:範文可有可無,`" ¶ "` 表示分段;範文與翻譯參考答案共用同一個顯示開關。
43. CACHE 版本更新為 `workbook-reader-v11`。

## Beat the GSAT Unit 8–10(2026-11-17,來自老師拍的課本 p.66–89)
44. 新增 Beat the GSAT 第一批內容:Unit 8、9、10,每單元一個 section(`material/gsat-08.txt`–`gsat-10.txt`),結構:一、綜合測驗(1–5)、二、文意選填(6–15)、三、篇章結構(16–19)、四、閱讀測驗(20–23)、五、混合題(24–27)。共 90 題(混合題第 27 題拆成 27a、27b… 小題,App 顯示「第 27a 題」)。
45. **書中沒有附解答,90 題的答案與解析全部是 Claude 推導**(標「推導」)。照片上學生的鉛筆作答與紅筆訂正沒有收錄,也沒有拿來當答案依據。需要特別確認的題目:Unit 8 第 27a 題(as ___ as a toad,我填 toxic,要靠常識推論);Unit 9 第 26 題多選(我給 ABCF,其中 B、C、F 是由文中的「威脅」反推出的保護方法)。
46. 書中的圖片題改用文字描述:Unit 8 第 23 題(羅馬競技場素描)、第 26 題(五感圖示)、Unit 10 第 22 題(四家餐廳週四人潮長條圖,依長條形狀描述各時段)。若需要原圖,可再把照片裁切成圖片放進 App(要注意原書圖片版權)。
47. 新專有名詞(curcumin、Schengen、Acropolis、Colosseum、Narayana Peesapaty、Bakey's、Hayao Miyazaki、Yubaba、Jiufen、Dogo Onsen、Theta、cyberbully 等)已加進 `CONTEXT`;dictionary.js 已重新產生。CACHE 版本更新為 `workbook-reader-v12`。

## Cloze Power-Up Unit 49–54「Plants / Society」(2026-11-19，來自老師上傳的 Fillable PDF「Units 49–54」)
48. 題目文字由老師上傳的 PDF（`Units_49-54_Fillable.pdf`）逐題轉錄為 `material/cloze-49.txt`–`cloze-54.txt`，結構與 Unit 41–48 相同：一、綜合測驗（1–10，選擇題，兩篇各 5 格）；二、文意選填（11–20，A–J 選項）；三、篇章結構（21–24，A–E 選項），共 144 題。主題包括海神草、虎尾蘭、瀕危植物（德州乳草、紫斑雞屎藤）、O. Henry 短篇小說裡的仙人掌（Unit 49）；絲瓜（loofah）、萬壽菊、地下開花的婆羅洲棕櫚 Pinanga subterranea（Unit 50）；金雞納樹與奎寧的傳說、四點鐘花 Mirabilis jalapa、植物間的化學／電訊溝通、指甲花 henna（Unit 51）；菟絲子（witches' hair）、亞馬遜王蓮、苔蘚、Yamaki 盆栽（Unit 52）；黃國才的街頭變形傢俱雕塑、一夫多妻制 polygyny、智慧社會（Unit 53）；種族／性別／年齡歧視、Luisa Neubauer 以社群媒體推動氣候倡議、Thomas More 的《烏托邦》、StrongMinds 憂鬱症慈善組織（Unit 54）。
49. **這批來源是打字版的可填寫 PDF（非掃描原書頁面），沒有印頁碼，也沒有原書掃描圖檔**，所以 Unit 49–54 和 Grand Slam Unit 3–4 一樣沒有 `@pages`，不顯示「原書頁面核對」按鈕。
50. **答案已與老師提供的解答照片（Unit 49–54 共 6 張「解答篇」）逐字核對、全部相符**（每張照片給出該單元 Q1–24 的字母答案），不是 Claude 推導的答案。
51. 但每題的「解析」說明文字是 Claude 另外撰寫的（PDF 與答案照片都沒有印詳解，照片下方的「詳解篇」欄位被截斷看不到內容），已統一標示「推導」，請老師抽查解析內容是否恰當；答案本身不需要再核對。
52. 暫時歸在 **Cloze Power-Up**（克漏字開外掛）這本書底下，和 Unit 41–48 並列；如果老師覺得應該放在別本，可以再移動（只需調整 `tools/build_data.py` 的 `UNITS`）。
53. Sansevieria trifasciata、Trysdale、Ventomarme、Pinanga subterranea、Countess of Chinchón、cinchona、quinine、Mirabilis jalapa、Cuscuta（dodder）、Victoria amazonica、Yamaki pine、Kacey Wong、polygyny、Luisa Neubauer、StrongMinds、Utopia（Thomas More）、xenophobia、ageism 等新專有名詞已加進 `tools/build_data.py` 的 `CONTEXT` 字典。**這個 session 沒有 `ecdict.csv`，所以只重新產生了 `data.js`，`dictionary.js` 還沒更新**——這些新詞目前點字典可能查不到，請老師之後在有 `ecdict.csv` 的環境執行 `python3 tools/build_data.py /path/to/ecdict.csv` 補跑一次，把這批 CONTEXT 收進 `dictionary.js`。CACHE 版本已更新為 `workbook-reader-v13`。
54. **尚未 push**：這次的變更（`material/cloze-49.txt`–`cloze-54.txt`、`tools/build_data.py`、`data.js`、`app.js`／`sw.js` 的 CACHE 版本）目前只在本機 clone，等老師確認後再 push 到 GitHub（repo 為公開部署，push 後會直接反映在正式網站上）。


## Beat the GSAT Unit 14–15(2026-12-01,來自老師拍的課本 p.114–129)
55. 新增 Beat the GSAT Unit 14、15(`material/gsat-14.txt`、`gsat-15.txt`),結構同 Unit 8–10。Unit 14:Shoeless Joe Jackson 黑襪醜聞、Richard Prince 的 Instagram 作品爭議、加工食品(HFCS、抗生素與超級細菌)、成年禮／通過儀式、Hyperloop。Unit 15:各國猜胎兒性別的習俗、嘻哈音樂的另一面、孟加拉水上學校(Mohammed Rezwan)、Benedict Cumberbatch、老鼠學開車與情緒韌性。
56. **書中沒有附解答,全部答案與解析是 Claude 推導**(標「推導」)。需要特別確認:Unit 14 第 24 題(Hyperloop 的推動介質,我選 AIR,依據是 compressed air 與 low-pressure tube);Unit 15 第 26 題多選(我給 CDE:銅棒、含糖穀片、鋁板,取決於 trigger 指機械觸發還是誘因);Unit 15 第 18／19 題(D 與 C 都和第 3 段有關,我判 18=D、19=C)。
57. Unit 14 混合題第 26 題拆成 26a–26d(Q26–29),第 27 題抄寫句子為 Q30;`app.js` 的 `qLabel` 調整為 src 是純數字(如 "27")時也顯示「第 27 題」。圖片題(Unit 14 第 24、25 題、Unit 15 第 25 題)用文字描述。
58. 新專有名詞(Shoeless Joe、White Sox、Tracey Emin、Les Demoiselles d'Avignon、superbugs、Elon Musk、Brunel、Rezwan、Cumberbatch、Sherlock、Hamlet、Kelly Lambert、ROV、Froot Loops、BAFTA 等)已加進 `CONTEXT`;已用 ECDICT 重新產生 data.js 與 dictionary.js。CACHE 版本更新為 `workbook-reader-v20`。尚未 push。

## Grand Slam Unit 5–8 + 大滿貫特訓（二）(2026-12-01,來自老師 Google Drive 資料夾的照片 IMG_3930–3961,原書 p.67–128)
58. 新增 Unit 5(形容詞與副詞／類似句構／字詞推論（二）詞組推論)、Unit 6(文意選填：飲食與旅遊／段落開頭／寫作手法題)、Unit 7(時態與假設語氣／段落結尾／是非論述題)、Unit 8(文意選填：商業與經濟／選項排序及排除／圖文判讀),每單元 5 節:單字、片語(附音標)・試題演練・綜合測驗或文意選填・篇章結構・閱讀測驗、混合題。另新增「大滿貫特訓（二）」35 題(詞彙 10、綜合測驗 5、文意選填 10、篇章結構 4、閱讀混合題 4 組)。Unit 5 單字表 p.67(先前缺的那頁,IMG_3930)已補上。
59. **解答**:只有 Unit 5 試題演練 1–14、綜合測驗類題 1–5 有解答本(先前 session 已核對)。其餘所有試題演練、類題練習、特訓（二）的答案與解析都是 Claude 推導(標「推導」)。歷屆試題範例照抄書上解析。照片上學生的鉛筆／紅筆作答沒有收錄,也沒有拿來當答案依據。
60. 需要老師特別確認的推導:
    - Unit 6 試題演練 12(compromise vs negotiate,我選 compromise,依 meeting the demands halfway)。
    - Unit 6 文意選填類題選項庫:照片上選項被學生塗改,我讀為 essential / architectural / pedestrians / alert / Hence / appreciate / insight / boasts / immerse / Additionally,請對照原書。
    - Unit 7 綜合測驗類題第 2 格(had revolutionized,依「在 Shopee 出現之前」用過去完成式)。
    - Unit 7 閱讀類題(SBA)第 1 題 TRUE / FALSE / NOT GIVEN 拆成 6 小題(Q5–10);第 4 題組織順序答案 A → D → B → C。
    - Unit 8 閱讀類題第 2 題多選(折線圖題)我給 AC:Sweden 圖的高峰在 2019 而非 2015、Hungary 圖 2017 年仍約 2 萬件,與文中不符。
    - 特訓（二）第 2 題(significant vs artistic)、第 10 題(spell consequences)、第 32 題多選(Amy:AB;Jane:CE)。
61. 圖片題改用文字描述:Unit 8 歷屆第 1 題(四張扣具照片)、第 2 題(世界地圖 A–D 位置)、類題第 2 題(四國申請數折線圖,依線條形狀描述)。
62. 這批沒有加 `@pages`(repo 裡沒有原書掃描圖),和 Unit 3–4 一樣不顯示「原書頁面核對」按鈕;各節內仍以 `@page` 標示原書頁碼。
63. p.129 是 Unit 9 的開頭(單字表),這次沒有收,等 Unit 9 的照片到齊再一起做。
64. 新專有名詞(Le Procope、Lin Hwai-min、Chiayi、George de Mestral、Velcro、Zanzibar、James Hoban、Charles Feeney、Thylacoleo carnifex、gabelle、bara'a、SBA、Shopee、cryptocurrency、blockchain 等)已加進 `CONTEXT`;`build_data.py` 的「no gloss」清單不再列出 's 形式。dictionary.js 已用 ECDICT 重新產生。CACHE 更新為 `workbook-reader-v21`。

## Level 6(2026-12-02,來自 Vocaboo)
65. 首頁新增第五本書 **Level 6**(`l6`)。題目由 `tools/import_vocaboo.py` 從 Vocaboo 的 `data/questions6.json` 匯入，產生 `material/l6-01.txt`–`l6-05.txt`:目前 Unit 1–5,每單元 20 題(文意字彙 1–5、選擇題 6–10、配合題 11–20),共 100 題。格式與 Level 3–5 相同；不要手改 l6-*.txt。
66. Vocaboo 的 Level 6 是照片轉錄＋官方解答核對，所以沒有「推導」標記。Vocaboo 那邊目前做到 Unit 5,下一個是 Unit 6;之後 Vocaboo 加新單元，在這裡重跑 `python3 tools/import_vocaboo.py …/data/questions6.json` 再 build 即可。
67. importer 改成依檔名分冊(`questions6.json` = Level 6,其他 = Level 3–5);重跑 Level 3–5 結果與原本完全相同。CACHE 更新為 `workbook-reader-v22`。

## Grand Slam Unit 9(2026-12-06,來自老師資料夾 `承紘\9` 的照片 IMG_4104–4112,原書 p.129–144)
68. 新增 Unit 9(單字 + 片語 92 條附音標・試題演練 14 題・綜合測驗〈動詞變化、分詞〉歷屆 9 題 + 類題 10 題・篇章結構〈常考主題：商業經濟〉歷屆 4 題 + 類題 4 題・閱讀測驗、混合題〈資訊辨意〉歷屆 3 題 + 類題 7 題)。側欄順序:Unit 8 → 特訓（二）→ Unit 9(依原書頁序)。
69. 歷屆試題範例照抄書上解析;試題演練、類題練習的答案與解析都是 Claude 推導(標「推導」)。需要老師特別確認:篇章結構類題(Fair Trade)我排 B / A / D / C,(E) 為干擾選項;閱讀類題 2 多選給 ABC、類題 3 給 ABCF;綜合測驗類題第 10 格(researchers involved in)給 (C) involved。
70. 閱讀類題 1 的表格改成 4 題填空(anthropology / mummies / civilization / 380,000)。歷屆 107學測改(搖籃曲)兩格拆成兩題(soothing、healing)。
71. 照片上學生的鉛筆／原子筆筆記沒有收錄。p.145 起是 Unit 10,這次沒有收。新增專有名詞(Ximending、Goodall、Papua、Vanderbilt、Louvre、franchisee 等)到 `CONTEXT`。CACHE 更新為 `workbook-reader-v24`。尚未 commit / push。

## Beat the GSAT Unit 16–18(2026-12-07,來自老師拍的課本 p.130–153)
72. 新增 Beat the GSAT Unit 16、17、18(`material/gsat-16.txt`–`gsat-18.txt`),結構同 Unit 8–15,共 83 題。Unit 16:跨文化溝通、環保時尚、Douglas Tompkins、智慧刺青 DuoSkin、流行歌和弦研究。Unit 17:愛因斯坦冰箱、網路對大腦的影響、tDCS 經顱直流電刺激、臺灣黑熊、血型飲食法。Unit 18:藝術與娛樂、各國學校生活、聖母峰垃圾、BTS 的社群媒體策略、Etches 海龍化石。
73. **書中沒有附解答,全部答案與解析是 Claude 推導**(標「推導」)。需要特別確認:Unit 16 第 24 題多選(我給 AD;E「Therapies for sadness」文中只說聽音樂可能讓心情變好,沒有討論療法,所以沒選);Unit 17 第 27 題表格填空(a. exercise、b. meat、c. dairy;表格把 A 型寫成 moderate、B 型寫成 light,和原文 gentle / moderate 對不上,但不影響填空);Unit 18 第 27 題(地質年代表,我給「最早的鳥類與恐龍」,填 birds 或 dinosaurs 也算對)。
74. 原書誤印照抄並在解析註明:Unit 17 第 24 題 D'Amano(應為 D'Adamo);Unit 18 第 26 題 Thalassodraco etches(內文為 etchesi)。
75. 圖片題用文字描述:Unit 17 第 21 題(山豬／魚／堅果／螞蟻)、第 26 題(四種減重計畫照片)、第 27 題(血型飲食表格);Unit 18 第 25 題(四種海洋生物圖)、第 27 題(地質年代表)。照片上沒有學生筆跡。
76. 新專有名詞(Tompkins、Esprit、DuoSkin、Szilard、Will Broadway、tDCS、Foc.us、Yushan、D'Adamo、Zuckertüte、randoseru、Hillary、Tenzing Norgay、BTS 成員、AfreecaTV、Etches、Thalassodraco etchesi、Dorset 等)已加進 `CONTEXT`;已用 ECDICT 重新產生 data.js 與 dictionary.js。CACHE 更新為 `workbook-reader-v25`。

## Book 3（龍騰）Lesson 7（2026-12-09，來自老師拍的課本 p.284–290，IMG_4233–4237）
77. 首頁新增第六本書 **Book 3**（`b3`），目前有 Lesson 7「Bodies Speak Louder Than Words」兩節：`b3-07-text`「課文・單字」、`b3-07-coll`「搭配詞」（`material/b3-07-text.txt`、`b3-07-coll.txt`）。
78. **課文・單字**：新版面（`isVocabSplit`）——主畫面是課文（4 段，照抄課本），右欄是單字；課文裡用 `**word**` 標示的字會上色，點右欄單字會捲到課文位置，點課文裡的單字會在右欄標出。iPad／電腦（寬 ≥ 760px）右欄固定在旁邊、可獨立捲動；手機版單字列在課文下方。單字 = 課文粗體字與片語 30 個 + telltale（有底線、沒印中文，老師要求收錄；中文由 Claude 補寫，請審閱）。中文與音標照抄課本（音標改成與其他單元一致的 IPA 重音符號）；課本沒印詞性，詞性是 Claude 加的。
79. **搭配詞**：分「課本」「補充」兩個分頁。課本 = Part A 解析裡看得到的搭配詞與例句（照抄）；補充 = Claude 依每個單字整理的常用搭配詞，例句與中文都是 Claude 寫的，請審閱。
80. Book 3 的單字中文是「本課語境」的意思（例如 track = 追蹤、demonstrate = 表達），所以 `build_data.py` 不讓 Book 3 的釋義覆蓋全 App 的點字查詢字典（`no_gloss_books`）；dictionary.js 原有字義完全不變，只新增 23 個字。CACHE 更新為 `workbook-reader-v26`。尚未 push。

## Grand Slam Unit 10–11（2026-12-13，老師拍的照片 IMG_4212–4227，原書 p.145–173）
81. 新增 Unit 10（單字 + 片語附音標・試題演練 14 題・文意選填〈生態與保育〉歷屆 10 題 + 類題 10 題・篇章結構〈歷史文化〉歷屆 4 題 + 類題 4 題・閱讀測驗、混合題〈因果關係〉歷屆 3 題 + 類題 4 題）與 Unit 11（單字 + 片語附音標・試題演練 14 題・綜合測驗〈對等／從屬連接詞、名詞子句＆間接問句〉歷屆 7 題 + 類題 10 題・篇章結構〈人物事蹟〉歷屆 4 題 + 類題 4 題・閱讀測驗、混合題〈文句置入〉歷屆 3 題 + 類題 8 題）。p.163 為空白 Notes 頁，未收。
82. **推導答案共 68 題**（標「推導」）：兩個 Unit 的試題演練、文意選填／綜合測驗類題、篇章結構類題、閱讀類題。值得特別確認：Unit 10 閱讀類題 3（填 temperature）、Unit 11 綜合測驗類題 8（選 has been featured）。
83. **已更正的原書錯誤**（各檔開頭有註記）：hippi → hippie（U10 試題演練 2）、spirit 的 [pl.] 釋義「潮流，風氣」→「情緒；心情」（App 註明原書寫法）、pursing → pursuing（U11 篇章結構類題選項 D）、make full of → make full use of（U11 閱讀範例 Q2–3）。
84. U11 亂流類題原書空格標 (A)(B)(C)，App 改為第 4–6 題；選句與段落大意題改為填數字（1–4，也接受 ❶–❹）。CONTEXT 新增 14 個專有名詞（Maasai、hordearii、De Revolutionibus、Tadao、IceDream 等）。CACHE 更新為 `workbook-reader-v27`。

## Cloze Power-Up Unit 55–60（2026-12-13，老師拍的課本 p.180–197 與配合解答本 p.145–159，IMG_4292–4310）
85. 新增 `material/cloze-55.txt`–`cloze-60.txt`，結構與 Unit 41–54 相同（一、綜合測驗 1–10；二、文意選填 11–20；三、篇章結構 21–24），共 144 題。主題：Unit 55–56 Society（運動與社會、盧安達女權、「養育孩子需要全村的力量」、《斷背山》；音樂、兒童虐待、海德公園演說者之角、《銀翼殺手》原著 Do Androids Dream of Electric Sheep?），Unit 57–60 Law（魯汶大學法學院、聽古典音樂減罰款的饒舌樂迷、《威尼斯商人》、Charlotte E. Ray；法國法院罷工、逃漏稅、《卡拉馬佐夫兄弟》、ACLU；97 歲律師 Menon、正義女神、Casey Martin 高爾夫球車訴訟、法槌 gavel；陪審員鬧場、英國大律師假髮、盲人律師 Jack Chen、歐洲奇特法規）。
86. **答案與解析全部照抄配合解答本**（不是推導），144 題答案已逐題與「解答篇」核對，全部相符。中譯段落與「重要字詞補充」沒有收錄；篇章結構未使用的選項，附上解答本的中譯作為「補充」。
87. **已更正的原書印刷錯誤**：Unit 57「KC Leuven」→ KU Leuven；Unit 60「consisting a 3.9-km swim」→ consisting of；「you could face to a fine」→ face a fine。照原書保留未改：Unit 56 第 16 格所在句「This made themselves being deprived of...」（文法怪但不影響作答）、Unit 58 第 8 題選項 (C)「to involved」。
88. Unit 60 第 2 題是一題兩格（to ___ the judge's ___），App 中第二格以 ______ 顯示。CONTEXT 新增 7 個專有名詞。CACHE 更新為 `workbook-reader-v28`。

## 點字查詢支援片語（2026-12-13）
89. 新增 `material/phrases.txt`（一行一個「片語 | 中文」），目前收 264 個片語，範圍是 Grand Slam Unit 10–11 與 Cloze Power-Up Unit 55–60：B 學測重點片語用書中釋義；其餘是文章、題目、選項中逐字查會誤解的慣用語與片語動詞（如 fall on deaf ears、set aside、throw in the towel、red tape、make ends meet），中文依本文語境撰寫，請審閱。
90. `build_data.py` 把片語併入 dictionary.js（key 含空格或連字號，加 `phrase: 1`，不會跟單字衝突）；`app.js` 的 `wordify()` 先把文中出現的片語包成一個點擊單位（長的優先，如 in addition to 優先於 in addition；不分大小寫；跨換行也能比對），點片語中任何一個字都顯示整個片語的意思。沒有用 regex lookbehind，舊版 iPad Safari 也能執行。
91. 片語比對是全 App 通用的，所以其他單元出現同樣片語也會整組顯示（如 in order to 在其他單元出現 57 次）。已檢查其他單元的用法，一字多義的片語（live on、pay off、carried away、to the point、in the dark、turns out）釋義已涵蓋兩種意思；make it 只收 make it on time，避免 make it drinkable 被誤判。
92. 之後其他單元要加片語，直接在 phrases.txt 加一行再重新 build 即可。CACHE 更新為 `workbook-reader-v29`。

## 點字查詢檢修：Beat the GSAT Unit 18（2026-12-16）
93. **動詞變化形不再只顯示形容詞義**：`build_data.py` 新增通用規則——變化形（-ed／-ing／-s）若 ECDICT 只給另一種詞性（attempted =「a. 企圖的」、attending =「a. 主治的」、preserved =「a. 喝醉的」、taxis =「[醫]整腹法」、cars =「中美洲研究站」），改顯示「原形 的過去式／過去分詞　原形的動詞義 ｜ 原本的形容詞義」，名詞複數同理。全 App 約 1,370 個字的釋義因此改變（原本的義項都還在，只是前面加上原形）。
94. 新增 `material/words.txt`（一行一個「單字 | 中文」）：覆寫自動釋義，最優先。這次收 36 個，例如 given（書中只有「有鑑於」，補上 give 的過去分詞）、like／liking（補「喜歡」）、so（書中只有「也」）、label（補「唱片公司」）、deposit（補「押金」）、called、ranked、times（倍）、ones、V（句型的 V／BTS 成員）。
95. 修正 `CONTEXT` 把常用字整個蓋掉的問題：who 原本全 App 都顯示「WHO 世界衛生組織」、mark 只顯示「人名：Mark」，carrier、bloom、gem、jade、matrix 也只顯示專有名詞；現在一般字義在前、專有名詞在後。
96. `phrases.txt` 新增 Unit 18 片語 97 個（attempted the feat、took off、human waste、biogas plants、pull pranks on、mark it out from、named after、come in、fit in、comes down to 等）。片語 key 現在可以是帶點的縮寫（U.K.、p.m.、a.m.、A.R.M.Y）。中文依本文語境撰寫，請審閱。
97. 片語是全 App 共用的；已檢查 took off（起飛／脫下）、come(s) in、build up、fit in、led to、so far、in the end 等在其他單元的用法，釋義已涵蓋。CACHE 更新為 `workbook-reader-v30`。已 push（2026-12-16）。

## Book 3 單字跳轉修正（2026-12-23）
98. 右欄 circumstances 點了不會跳到課文（課文只標了整個片語 under the circumstances）。`app.js` 的 `kwJump()` 改為：找不到完全相同的標示時，改找含有該字的片語標示。31 個單字在 iPad 與手機尺寸都已測過可跳轉。CACHE 更新為 `workbook-reader-v31`。

## Book 3 Lesson 7 自我評量（2026-12-23，老師拍的課本 Part G，p.312–320，IMG_4382–4386）
99. 新增 5 節共 79 題：`b3-07-basic`（文意字彙與詞類變化 15・文法選擇 5・引導式翻譯 5）、`b3-07-basic-cloze`（綜合測驗 10）、`b3-07-adv-vocab`（文意字彙 10）、`b3-07-adv`（綜合測驗 10・文意選填 10・篇章結構 4・閱讀測驗 4・混合題 3）、`b3-07-trans`（整句式翻譯 3，紙上作答）。
100. **照片沒有附解答，79 題的答案與解析全部是 Claude 推導**（標「推導」），請審閱。答案不只一種、值得留意：引導式翻譯 1（Aside from／Apart from）、混合題 3 簡答、整句式翻譯 3 題。
101. 題號顯示與課本相同：src 寫「綜合測驗 3」這類「題型 + 題號」時，題目標籤與文章空格都顯示課本題號（`app.js` 的 `qLabel`、`build_data.py` 的 `show`）。
102. 課本註解（註＊）放在文章最後一段。混合題文章中 idiosyncratic 原書為粗體，App 不支援故未標示。`words.txt` 新增 12 個字義。CACHE 更新為 `workbook-reader-v32`。

## Book 3 Lesson 8（2026-12-23，老師拍的課本 p.321–343，IMG_4386–4397）
103. 新增 unit `b3l8`「Elephant Abuse: The Thai Tourism Industry's Dark Secret」三節：`b3-08-text`（課文 4 段 + 右欄單字 28 個）、`b3-08-coll`（搭配詞：課文・字彙・片語）、`b3-08-pattern`（句型）。內容照抄課本 Part A–D。
104. 由 Claude 決定、請審閱：calves、trappers 與片語的詞性（課本沒印）；abuse 課本標在標題，App 標在第 2 段 physical abuse 才能跳轉。
105. 沒有收錄：課文中譯、英文定義、Part E 課本單元參考答案（p.342–343，沒有對應的題目頁）、commit suicide 的例句（只留搭配詞）。
106. `phrases.txt` 新增 11 個片語、`words.txt` 新增 19 個字義（含人名 Benny、Pratt、Harry 等，ECDICT 原釋義不適合學生）。CACHE 更新為 `workbook-reader-v33`。自我評量題目待老師傳照片。

## Book 3 Lesson 8 自我評量（2026-12-23，老師拍的課本 Part G，p.346–355，IMG_4398–4402）
107. 新增 5 節，結構同 Lesson 7：`b3-08-basic`（25）、`b3-08-basic-cloze`（10）、`b3-08-adv-vocab`（10）、`b3-08-adv`（31 題，混合題第 3 題拆成 3(1)、3(2)，App 計 32）、`b3-08-trans`（3）。課本題數 79。
108. **答案與解析全部是 Claude 推導**（標「推導」）。老師之後會傳 Lesson 7、8 的解答，屆時逐題核對：答案相符的在檔頭註明，不符的改正。p.346 上半頁的答案屬於 Part F 習作，不是 Part G，沒有使用。
109. `b3-08-pattern` 新增「課本練習」：Part E（p.343）Practice A 第 2–6 題參考答案。`phrases.txt` 新增 10 個片語、`words.txt` 新增 23 個字義。CACHE 更新為 `workbook-reader-v34`。

## Book 3 Lesson 9（2026-12-23，老師拍的課本 p.356–381、384–393，IMG_4403–4420）
110. 新增 unit `b3l9`「Mazu Mania: A Great Pilgrimage That Unifies the People」八節：課文・單字（4 段 + 29 個單字與片語）、搭配詞、句型、自我評量五節（79 題，結構同 Lesson 7、8）。課文、搭配詞、句型照抄課本 Part A–D。
111. **自我評量的答案與解析全部是 Claude 推導**，待老師的解答核對。答案可能不只一種：引導式翻譯 2（set out／set off）、5（is looking to／will look to）。p.384 上方「VI. 閱讀測驗 1.B 2.D 3.D」是 Part F 習作的答案，沒有使用。
112. **沒有拍到 p.382–383**（Part E 其餘答案、Part F 習作答案），所以句型「課本練習」只有 Practice A 第 2–3 題。
113. 課文標題：material 的 passage 以 `# ` 開頭的一行會顯示為標題（不編段落號），標題裡也可用 `**word**`。Lesson 9 的 pilgrimage、unifies 與 Lesson 8 的 abuse 因此標在標題，與課本一致（取代第 104 項 abuse 的說明）。
114. `phrases.txt` 新增 22 個片語、`words.txt` 新增 52 個字義（ECDICT 把 Mazu 解釋成馬祖島，已改為媽祖）。CACHE 更新為 `workbook-reader-v35`。
115. **Book 3 每課都不收 Part E（課本單元參考答案）與 Part F（習作參考答案）**（老師 2026-12-23 決定）。Lesson 8、9「句型」的「課本練習」（Part E Practice A）已移除，第 109、112 項的相關說明作廢；p.382–383 不需要補拍。

## Book 3 Lesson 7–9 自我評量：核對課本解答（2026-12-23，解答 p.431–438，IMG_4421–4425）
116. 有固定答案的 225 題逐題用程式比對：**224 題相符，1 題不符並已改正**——Lesson 9 進階綜合測驗第 3 題，由 (B) watching 改為 (A) to watch（課本沒有附解析；(B) 文法上也說得通）。
117. 整句式翻譯 9 題與混合題簡答改以課本印的答案為主；原本推導的寫法留作替換說法或其他可接受答案。
118. 照抄課本「難題解析」137 則（沒有「推導」標記）；標「推導」的是 Claude 另寫的解析。**答案不再需要老師審閱**，取代第 100、108、111 項的待審說明。
119. Lesson 9 引導式翻譯第 1 題加收 see … off、第 5 題只收 is looking to（拿掉 will look to），依課本解答。課本沒有列、但 App 仍算對的同義答案：L7 Apart from、Under these／such circumstances；L8 Even worse、result in。
120. CACHE 更新為 `workbook-reader-v36`。解答頁同時拍到 Review 3 的答案，題目頁尚未收到。
