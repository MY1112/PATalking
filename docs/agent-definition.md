# AgentDefinition

AgentDefinition 鏄弿杩颁竴涓?Agent 鐨勭増鏈寲鏁版嵁缁撴瀯銆傚畠鍙寘鍚彲搴忓垪鍖栭厤缃紝涓嶅寘鍚嚱鏁般€丼DK 瀵硅薄銆佹闈㈠紩鐢ㄦ垨绉樺瘑銆?

## 椤跺眰缁撴瀯

```json
{
  "schemaVersion": "1.0",
  "id": "builtin.translation",
  "version": 1,
  "kind": "task",
  "metadata": { "name": "涓嫳浜掕瘧", "description": "...", "tags": ["translation"] },
  "inputSchema": {
    "type": "object",
    "properties": { "text": { "type": "string" } },
    "required": ["text"]
  },
  "outputSchema": {
    "type": "object",
    "properties": { "translation": { "type": "string" } },
    "required": ["translation"]
  },
  "runtime": { "workflowId": "workflow.single-model", "entrypoint": "main" },
  "modelPolicy": { "providerRef": "default", "modelRef": "configured" },
  "tools": [],
  "memoryPolicy": { "mode": "none" },
  "ui": { "inputLayout": "form", "outputView": "structured" },
  "security": { "capabilities": [] }
}
```

## 璁捐绾︽潫

- `id + version` 鍞竴鏍囪瘑涓嶅彲鍙樼増鏈紱缂栬緫鍒涘缓鏂扮増鏈€?- `schemaVersion` 鐢ㄤ簬 Definition 鏍煎紡杩佺Щ锛屼笉鑳戒笌 Agent 涓氬姟鐗堟湰娣锋穯銆?- `inputSchema` 鍜?`outputSchema` 浣跨敤鍙楅檺 JSON Schema 瀛愰泦锛屽垵鏈熷彧鏀寔 object銆乻tring銆乶umber銆乥oolean銆乤rray銆乪num銆乨escription銆乨efault銆乺equired銆?- `runtime` 鍙紩鐢ㄥ凡娉ㄥ唽 Workflow锛屼笉鎼哄甫鎵ц浠ｇ爜銆?- `modelPolicy` 澹版槑鍋忓ソ鍜岃兘鍔涜姹傦紝涓嶄繚瀛?API Key銆?- `tools` 鍙０鏄?Tool 寮曠敤銆佸厑璁告搷浣滃拰鍙傛暟鏄犲皠銆?- `memoryPolicy` 澹版槑鑼冨洿銆佽鍐欏拰淇濈暀绛栫暐銆?- `security.capabilities` 鏄渶灏忔潈闄愬０鏄庯紝杩愯鍓嶅繀椤昏幏寰楃敤鎴锋巿鏉冦€?

## 鏍￠獙灞傜骇

瀵煎叆鏃舵牎楠屾牸寮忥紱淇濆瓨鏃舵牎楠屽紩鐢ㄥ拰 Schema锛涘彂甯冩椂鏍￠獙瀹夊叏绛栫暐锛涜繍琛屾椂鏍￠獙瀹為檯杈撳叆銆丳rovider 鑳藉姏銆乀ool 鏉冮檺鍜岃緭鍑恒€備换浣曞け璐ラ兘涓嶅簲鎵ц鍓綔鐢ㄣ€?

## 鍏煎鍜岃縼绉?

Definition 閲囩敤鏄惧紡杩佺Щ鍣ㄣ€傝鍙栨棫鐗堟湰鏃惰縼绉诲埌褰撳墠鍐呭瓨妯″瀷锛屼繚瀛樻椂鍐欏叆褰撳墠鏍煎紡锛涗笉鑷姩瑕嗙洊鐢ㄦ埛鍘熷鏂囦欢銆傚垹闄ゅ瓧娈靛簲缁忚繃鑷冲皯涓€涓純鐢ㄥ懆鏈熴€?

## Model Selection

New Definitions should use `modelPolicy.profileRef` to bind a ModelProfile. If absent, the Resolver uses the configured default. The legacy `providerRef/modelRef` pair remains readable for compatibility and is not a credential store.
