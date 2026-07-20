# Overall Architecture

## 鎬讳綋鍒嗗眰

```text
Desktop Shell / UI
        鈹? typed commands, events, UI schema
Application Facade
        鈹?Agent Runtime 鈹€鈹€ Workflow Engine 鈹€鈹€ Tool Registry/Executor
        鈹?            鈹?                   鈹?        鈹溾攢鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹粹攢鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€ Memory 鈹€鈹?        鈹?LLM Provider Registry 鈹€鈹€ Provider Adapters
        鈹?Storage / OS / Network adapters
```

鏍稿績渚濊禆鏂瑰悜鏄敱涓婅嚦涓嬬殑鎺ュ彛璋冪敤锛涘叿浣撳疄鐜伴€氳繃渚濊禆娉ㄥ叆杩涘叆 Runtime銆侱omain 涓嶄緷璧?UI銆丼DK 鎴栨暟鎹簱銆?

## 鎺ㄨ崘鐩綍缁撴瀯

```text
PATalking/
鈹溾攢 AGENTS.md
鈹溾攢 docs/
鈹? 鈹溾攢 vision.md
鈹? 鈹溾攢 architecture.md
鈹? 鈹溾攢 agent-definition.md
鈹? 鈹溾攢 llm-provider.md
鈹? 鈹溾攢 tool-system.md
鈹? 鈹溾攢 memory-system.md
鈹? 鈹溾攢 workflow-system.md
鈹? 鈹溾攢 agent-builder.md
鈹? 鈹溾攢 dynamic-ui.md
鈹? 鈹溾攢 roadmap.md
鈹? 鈹斺攢 decisions/
鈹溾攢 apps/
鈹? 鈹斺攢 desktop/              # 妗岄潰澹炽€佺獥鍙ｅ拰 UI
鈹溾攢 packages/
鈹? 鈹溾攢 domain/               # 绾ā鍨嬩笌 Schema
鈹? 鈹溾攢 runtime/              # 缁熶竴鎵ц鍣?鈹? 鈹溾攢 workflow/             # 宸ヤ綔娴佺紪鎺?鈹? 鈹溾攢 providers/            # Provider 鎺ュ彛涓庨€傞厤鍣?鈹? 鈹溾攢 tools/                # Tool 娉ㄥ唽鍜屾墽琛?鈹? 鈹溾攢 memory/               # Memory 鎺ュ彛涓庡疄鐜?鈹? 鈹溾攢 builder/              # Agent Builder
鈹? 鈹溾攢 ui-schema/            # 鍔ㄦ€?UI 鎻忚堪
鈹? 鈹斺攢 storage/              # 鎸佷箙鍖栨帴鍙ｄ笌瀹炵幇
鈹溾攢 tests/
鈹? 鈹溾攢 contract/
鈹? 鈹溾攢 integration/
鈹? 鈹斺攢 fixtures/
鈹斺攢 plugins/                 # 鏈潵鎻掍欢寮€鍙戜笌绀轰緥
```

## 杩愯鏁版嵁娴?

1. Desktop 閫氳繃 Application Facade 鎻愪氦 `RunRequest`銆?2. Runtime 鍔犺浇鎸囧畾鐗堟湰鐨?AgentDefinition锛屾牎楠岃緭鍏ュ拰鑳藉姏寮曠敤銆?3. Workflow Engine 鎸夊畾涔夊垱寤烘墽琛屼笂涓嬫枃銆?4. 姣忎釜 LLM 鎴?Tool 鑺傜偣閫氳繃瀵瑰簲娉ㄥ唽琛ㄥ彇寰楄兘鍔涘疄鐜般€?5. Memory 鍦ㄧ瓥鐣ュ厑璁哥殑杈圭晫鍐呰鍙栨垨鍐欏叆涓婁笅鏂囥€?6. Runtime 鍙戝竷缁撴瀯鍖栦簨浠讹紝骞惰繑鍥?Schema 鏍￠獙杩囩殑 `RunResult`銆?7. Desktop 鍙秷璐逛簨浠跺拰 UI 鎻忚堪锛屼笉鐞嗚В Agent 鍐呴儴涓氬姟瑙勫垯銆?

## 鍏抽敭杈圭晫

Runtime 鏄钩鍙扮殑鎵ц鐪熺浉锛汚pplication Facade 鏄闈笌 Runtime 鐨勭ǔ瀹氳竟鐣岋紱Definition 鏄厤缃竟鐣岋紱Provider銆乀ool銆丮emory 鍜?Storage 鏄彲鏇挎崲鍩虹璁炬柦杈圭晫銆?

## 閿欒妯″瀷

閿欒蹇呴』甯︽湁绋冲畾鐨?`code`銆佺敤鎴峰彲璇?`message`銆佸彲閫?`retryable`銆乣runId` 鍜屽畨鍏ㄧ殑璇婃柇淇℃伅銆傚唴閮?SDK 閿欒鍦?Provider/Tool 杈圭晫杞崲锛屼笉鑳芥硠婕忓埌 UI銆傚彇娑堛€佽秴鏃躲€佹潈闄愭嫆缁濆拰 Schema 閿欒搴斿彲鍖哄垎銆?

## 鐢熷懡鍛ㄦ湡

妗岄潰鍚姩 Runtime锛屽畬鎴愯兘鍔涙敞鍐屽拰鍋ュ悍妫€鏌ワ紱姣忔杩愯鍒涘缓闅旂涓婁笅鏂囷紱杩愯缁撴潫鍚庨噴鏀句复鏃惰祫婧愩€俁untime 宕╂簝涓嶅簲鎹熷潖 Definition锛屾寔涔呭寲閲囩敤鍐欏叆鏂扮増鏈垨鍘熷瓙浜嬪姟銆?

## Model Management Boundary

Runtime resolves model configuration only through `ModelResolver`. The resolver selects an enabled `ModelProfile` from an explicit Agent binding or the configured default, then asks `ProviderRegistry` for the adapter identified by `providerType`. Provider adapters own protocol mapping and authentication. Profiles contain only serializable settings and secret references; API keys belong to `SecretStore`.
