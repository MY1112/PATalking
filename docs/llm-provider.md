# LLM Provider Abstraction

## 鐩爣

璁?Runtime 鍙緷璧栫粺涓€鐨勬ā鍨嬭皟鐢ㄥ绾︼紝Provider SDK銆侀壌鏉冦€佽姹傛牸寮忋€佹祦寮忓崗璁拰閿欒缁嗚妭鍧囧皝瑁呭湪閫傞厤鍣ㄥ唴銆?

## 鏍稿績鎺ュ彛璇箟

```text
ProviderRegistry.resolve(providerRef, modelRef) -> ModelClient
ModelClient.describeCapabilities() -> ModelCapabilities
ModelClient.generate(request, context) -> GenerateResponse | Stream<GenerateEvent>
ModelClient.countTokens(input) -> TokenEstimate
```

`GenerateRequest` 鑷冲皯鍖呭惈娑堟伅銆佺郴缁熸寚浠ゃ€佺粨鏋勫寲杈撳嚭 Schema銆佸伐鍏峰０鏄庛€侀噰鏍峰弬鏁般€佸彇娑堜俊鍙峰拰棰勭畻銆俙GenerateResponse` 鍖呭惈鏂囨湰/缁撴瀯鍖栧唴瀹广€佷娇鐢ㄩ噺銆乫inish reason銆乸rovider request id 鍜屽畨鍏ㄧ殑鍘熷浜嬩欢鎽樿銆?

## 鑳藉姏鍗忓晢

Provider 蹇呴』澹版槑鏄惁鏀寔缁撴瀯鍖栬緭鍑恒€佸伐鍏疯皟鐢ㄣ€佹祦寮忓搷搴斻€佽瑙夎緭鍏ャ€佸彇娑堛€乼oken 浼扮畻鍜?reasoning銆俁untime 鏍规嵁 AgentDefinition 鍜岃兘鍔涘０鏄庡喅瀹氭槸鍚︽墽琛岋紱涓嶆敮鎸佺殑鑳藉姏杩斿洖鏄庣‘閿欒锛屼笉闈欓粯闄嶇骇銆?

## 璐ｄ换鍒嗙晫

- Registry锛氭敞鍐屻€佹煡鎵俱€佸仴搴风姸鎬佸拰閰嶇疆寮曠敤銆?- Adapter锛歋DK 鏄犲皠銆侀壌鏉冦€侀噸璇曘€侀檺娴併€佹祦瑙ｆ瀽鍜岄敊璇綊涓€鍖栥€?- Runtime锛氭彁绀鸿瘝涓婁笅鏂囥€侀绠椼€佹楠ら『搴忓拰缁撴灉鏍￠獙銆?- Desktop锛歅rovider 璁剧疆鐣岄潰鍜屽嚟鎹叆鍙ｏ紝涓嶅弬涓庤姹傛嫾瑁呫€?

## 瀹夊叏鍜屽彲闈犳€?

鍑嵁鏀惧湪 OS 瀹夊叏瀛樺偍鎴栫嫭绔?SecretStore锛汥efinition 鍙兘寮曠敤 secretRef銆傞噸璇曞彧閽堝鏄庣‘鐨勭灛鏃堕敊璇紝骞跺彈娆℃暟銆佹椂闂村拰骞傜瓑鎬х害鏉熴€傛墍鏈夎姹傞兘鏀寔鍙栨秷鍜岃秴鏃躲€?

## Model Profiles and Resolver

`ProviderRegistry` is keyed by provider type, while `ModelProfile` stores model name, endpoint, enabled state and a secret reference. `ModelResolver.resolve` applies explicit profile binding, legacy `providerRef/modelRef` compatibility, and finally the default profile. Runtime depends on the resolver contract, not on a concrete ProviderRegistry.

The supported adapters are OpenAI, OpenAI Compatible, Ollama, and a llama.cpp placeholder. All adapters expose connection testing and use injected HTTP transport in tests. Credentials must never be serialized into profiles or written to logs.
