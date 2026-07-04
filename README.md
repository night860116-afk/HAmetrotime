# Yahoo Commute Card

Home Assistant 用の Lovelace custom card です。  
Yahoo 乗換案内を使った通勤時間センサーを見やすく表示します。

## できること

- 家 → 会社の通勤時間を表示
- Yahoo 乗換案内へのリンクを表示
- 毎分更新の REST sensor と組み合わせ可能
- HACS custom repository として追加可能

---

## HACS で導入する方法

この ZIP を GitHub にアップロードして、HACS の Custom Repository として追加してください。

HACS で使う場合の repository category は：

```text
Dashboard
```

HACS 追加後、Dashboard Resource は通常自動登録されます。  
手動で追加する場合は：

```text
/hacsfiles/yahoo-commute-card/yahoo-commute-card.js
```

Resource type:

```text
JavaScript Module
```

---

## 手動導入する方法

`dist/yahoo-commute-card.js` を以下に置きます。

```text
/config/www/community/yahoo-commute-card/yahoo-commute-card.js
```

Dashboard Resource に追加：

```text
/local/community/yahoo-commute-card/yahoo-commute-card.js
```

Resource type:

```text
JavaScript Module
```

---

## Home Assistant YAML 例

`configuration.yaml`

```yaml
input_text:
  home_station:
    name: 家附近車站
    initial: 蒲田

  company_station:
    name: 公司附近車站
    initial: 品川

rest:
  - resource_template: >
      https://transit.yahoo.co.jp/search/print?from={{ states('input_text.home_station') | urlencode }}&to={{ states('input_text.company_station') | urlencode }}&s=0&ws=2
    scan_interval: 60
    sensor:
      - name: Yahoo 通勤最快時間
        unique_id: yahoo_commute_fastest_time
        icon: mdi:train
        value_template: >
          {% set html = value | regex_replace(find='\n', replace=' ') %}
          {% set times = html | regex_findall('([0-9]+時間[0-9]+分|[0-9]+分)') %}
          {% if times | count > 0 %}
            {{ times[0] }}
          {% else %}
            unavailable
          {% endif %}
```

---

## Dashboard Card YAML

```yaml
type: custom:yahoo-commute-card
title: 🚃 Yahoo 通勤最快路線
home_entity: input_text.home_station
company_entity: input_text.company_station
time_entity: sensor.yahoo_通勤最快時間
```

追加情報センサーを作った場合：

```yaml
type: custom:yahoo-commute-card
title: 🚃 Yahoo 通勤最快路線
home_entity: input_text.home_station
company_entity: input_text.company_station
time_entity: sensor.yahoo_通勤最快時間
fare_entity: sensor.yahoo_通勤車資
transfer_entity: sensor.yahoo_通勤轉乘
route_entity: sensor.yahoo_通勤路線
```

---

## 注意

Yahoo 乗換案内の HTML を読み取る方式なので、Yahoo 側のページ構造が変わるとセンサーが動かなくなる可能性があります。