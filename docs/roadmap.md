# Roadmap

姣忎釜闃舵閮藉簲鏈夌嫭绔嬬殑楠屾敹鏍囧噯锛屾湭瀹屾垚闃舵涓嶉樆濉炴枃妗ｄ腑瀵规湭鏉ユ墿灞曠偣鐨勬弿杩般€?

## Phase 0 鈥?Architecture baseline

浜や粯锛氭湰缁勬灦鏋勬枃妗ｃ€丏efinition 绀轰緥銆佹ā鍧椾緷璧栧浘銆丄DR 瑙勫垯銆?
楠屾敹锛氬洟闃熻兘鐢ㄦ枃妗ｅ洖绛斾竴娆¤繍琛屽浣曚粠妗岄潰鍒?Provider锛屽苟鑳借瘑鍒墍鏈夐珮椋庨櫓杈圭晫銆?

## Phase 1 鈥?Minimal Runtime

浜や粯锛欴efinition/Schema 鏍￠獙銆佸崟 Workflow銆佷竴涓?Provider 濂戠害銆佺粨鏋勫寲 RunEvent銆佸唴缃腑鑻变簰璇?Agent銆?
楠屾敹锛氱绾?fake Provider 鑳借繍琛屾垚鍔熴€佸け璐ュ拰鍙栨秷鍦烘櫙锛涙闈㈠彲鎻愪氦杈撳叆骞跺睍绀虹粨鏋溿€?

## Phase 2 鈥?Agent management and Dynamic UI

浜や粯锛欴efinition 鑽夌銆佺増鏈€佸鍏ュ鍑恒€佸姩鎬佽緭鍏ヨ緭鍑虹晫闈㈠拰杩愯鍘嗗彶銆?
楠屾敹锛氭棤闇€鏂板涓氬姟浠ｇ爜鍗冲彲鏂板涓€涓枃鏈€荤粨 Agent銆?

## Phase 3 鈥?Tools and Memory

浜や粯锛歍ool Registry銆佹潈闄愬拰瀹¤锛汼ession Memory 涓庣敤鎴峰垹闄?瀵煎嚭鑳藉姏銆?
楠屾敹锛氫竴涓?Agent 鍙互鍙楁帶璇诲彇鏂囦欢鎴栧壀璐存澘锛屽苟鍦ㄦ巿鏉冭寖鍥村唴澶嶇敤浼氳瘽涓婁笅鏂囥€?

## Phase 4 鈥?Workflow and Builder

浜や粯锛氭潯浠躲€佸鎵广€佹仮澶嶃€侀绠楋紱Agent Builder 鐢熸垚鍙牎楠岃崏绋裤€?
楠屾敹锛氱敤鎴烽€氳繃鑷劧璇█鐢熸垚骞朵慨鏀逛竴涓姝ラ Agent锛屾墍鏈夐珮椋庨櫓鏉冮檺闇€纭銆?

## Phase 5 鈥?Plugin foundation

浜や粯锛氱増鏈寲鎻掍欢 Manifest銆佽繘绋嬮殧绂汇€佽兘鍔涙敞鍐屻€佺鍚?淇′换绛栫暐鍜屽吋瀹规€ф鏌ャ€?
楠屾敹锛氱涓夋柟鎻掍欢鍙坊鍔?Provider 鎴?Tool锛屼笉鑳界粫杩?Runtime 瀹夊叏杈圭晫銆?

## 鏄庣‘鏆傜紦

浜戠鍚屾銆佹彃浠跺競鍦恒€佸垎甯冨紡鎵ц銆佸绉熸埛璁¤垂銆佽嚜鍔ㄩ暱鏃堕棿鑷不寰幆銆傚彧鏈夊湪鐪熷疄浣跨敤鍦烘櫙璇佹槑闇€瑕佹椂鍐嶅崟鐙珛椤广€?

## Model Management System（Phase 3 前置阶段）

交付：ModelProfile、默认模型、Agent 模型绑定、ModelResolver、ProviderRegistry、OpenAI/OpenAI Compatible/Ollama 适配器、llama.cpp 接口占位、安全 SecretStore、连接测试和模型设置 UI。

验收：用户可以配置多个模型 Profile、设置默认模型、为 Agent 选择 Profile、测试连接；Runtime 不直接依赖具体 Provider，API Key 不出现在持久化数据或日志中。
